import { z } from "zod";
import type { ExerciseDefinition, ExerciseType, LocalizedText, TextKey } from "@/modules/content/schema";
import { compareAnswer, type Comparison } from "./answer-diff";
import { textLang } from "./text-lang";
import { matchTextAnswer, similarity } from "./text-match";
import { pickText } from "@/modules/i18n/content";
import type { InstructionLocale } from "@/modules/i18n/locales";

export type Evaluation = {
  correct: boolean;
  /** 0..1, crédito parcial em ditado e pares. */
  score: number;
  /** "Correto!" ou "Ainda não." */
  verdict: string;
  /** Sempre presente: o porquê. */
  explanation: string;
  correctAnswer?: string;
  /** Observação para resposta aceita mas melhorável (espaçamento, naturalidade). */
  note?: string;
  errorTags: string[];
  /** Produção livre não reconhecida: o aluno compara com a resposta modelo. */
  needsSelfCheck?: boolean;
  /** Resposta certa no mesmo formato da resposta do aluno, para marcar as opções depois da correção. */
  solution?: Answer;
  /** Resposta digitada e não aceita, ao lado da aceita mais próxima. */
  comparison?: Comparison;
  /** Frase completa na língua-alvo, para ouvir depois da correção. */
  say?: string;
};

const text = z.object({ text: z.string().max(500) });
const choice = z.object({ optionId: z.string().max(80) });

const answerSchemas = {
  multiple_choice: choice,
  audio_to_text: choice,
  character_recognition: choice,
  register_choice: choice,
  fill_blank: text,
  dictation: text,
  contextual_translation: text,
  sentence_production: text,
  conjugation: text,
  word_order: z.object({ order: z.array(z.string().max(80)).max(40) }),
  match_pairs: z.object({ pairs: z.record(z.string().max(80), z.string().max(80)) }),
  error_identification: z.object({ index: z.number().int().min(0).max(100) }),
  roleplay: z.object({ choices: z.record(z.string().max(10), z.string().max(80)) }),
} satisfies Record<ExerciseType, z.ZodType>;

export type Answer = z.infer<(typeof answerSchemas)[ExerciseType]>;

export function parseAnswer(type: ExerciseType, raw: unknown) {
  return answerSchemas[type].safeParse(raw);
}

const VERDICTS: Record<InstructionLocale, { right: string; notYet: string; unknown: string }> = {
  "pt-BR": { right: "Correto!", notYet: "Ainda não.", unknown: "Não reconheci essa resposta." },
  en: { right: "Correct!", notYet: "Not yet.", unknown: "I didn't recognize that answer." },
};

// Idioma das explicações da avaliação em andamento, definido no início de evaluateExercise.
// Seguro porque a avaliação é síncrona: nenhuma outra chamada roda no meio dela.
let current: InstructionLocale = "pt-BR";
const pt = (l: LocalizedText) => pickText(l, current);
const plain = (t: string | LocalizedText) => (typeof t === "string" ? t : pt(t));

function missTags(ex: ExerciseDefinition) {
  return ex.targets.map((t) => `miss:${t.itemId}:${t.facet}`);
}

function result(ex: ExerciseDefinition, correct: boolean, explanation: string, extra: Partial<Evaluation> = {}): Evaluation {
  return {
    correct,
    score: correct ? 1 : 0,
    verdict: correct ? VERDICTS[current].right : VERDICTS[current].notYet,
    explanation,
    errorTags: correct ? [] : missTags(ex),
    ...extra,
  };
}

function evaluateText(ex: ExerciseDefinition, key: TextKey, input: string): Evaluation {
  const m = matchTextAnswer(ex.lang, input, key, current);
  const explanation = pt(key.explanation);
  const comparison = () => compareAnswer(ex.lang, input, key);
  switch (m.kind) {
    case "accepted":
      return result(ex, true, explanation, { note: m.note });
    case "unnatural":
      return result(ex, true, explanation, { note: m.note, correctAnswer: key.model });
    case "known_error":
      return result(ex, false, `${m.feedback} ${explanation}`, {
        correctAnswer: key.model,
        comparison: comparison(),
        errorTags: [m.tag, ...missTags(ex)],
      });
    case "wrong_script":
      return result(ex, false, `${m.feedback} ${explanation}`, {
        correctAnswer: key.model,
        // Muda só o silabário: marcar tudo não ajudaria.
        comparison: compareAnswer(ex.lang, input, key, { mark: false }),
        errorTags: ["script.katakana", ...missTags(ex)],
      });
    case "unknown": {
      if (ex.type === "sentence_production" || ex.type === "contextual_translation") {
        return {
          ...result(ex, false, explanation, { correctAnswer: key.model, comparison: comparison() }),
          verdict: VERDICTS[current].unknown,
          needsSelfCheck: true,
          errorTags: [],
        };
      }
      if (ex.type === "dictation") {
        const score = Math.max(0, Math.min(1, similarity(ex.lang, input, key.model)));
        return result(ex, false, explanation, { correctAnswer: key.model, comparison: comparison(), score: Math.round(score * 100) / 100 });
      }
      return result(ex, false, explanation, { correctAnswer: key.model, comparison: comparison() });
    }
  }
}

/** Frase completa na língua-alvo que o exercício ensina, ou nada quando a resposta não é uma fala. */
function sayText(ex: ExerciseDefinition): string | undefined {
  const target = (s: string) => (textLang(s, ex.lang) ? s : undefined);
  switch (ex.type) {
    case "character_recognition":
      return target(ex.payload.char);
    case "audio_to_text":
    case "dictation":
      return target(ex.payload.audioText);
    case "multiple_choice":
    case "register_choice": {
      const right = ex.payload.options.find((o) => o.id === ex.answerKey.correct)?.text;
      const spoken = right === undefined ? undefined : target(plain(right));
      return spoken ?? (ex.type === "multiple_choice" ? target(plain(ex.payload.question)) : undefined);
    }
    case "fill_blank":
      return target(`${ex.payload.before}${ex.answerKey.model}${ex.payload.after}`);
    case "contextual_translation":
    case "sentence_production":
    case "conjugation":
      return target(ex.answerKey.model);
    case "word_order":
      return target(ex.answerKey.orders[0].join(ex.lang === "ja" ? "" : " "));
    case "error_identification":
      return target(ex.answerKey.correction);
    case "match_pairs":
    case "roleplay":
      return undefined;
  }
}

/** Ordem aceita com mais palavras já no lugar em que o aluno pôs. */
function closestOrder(orders: string[][], given: string[]): string[] {
  const hits = (o: string[]) => o.filter((tok, i) => tok === given[i]).length;
  return orders.reduce((best, o) => (hits(o) > hits(best) ? o : best));
}

/** Avalia a resposta. Função pura: roda no servidor, onde está o gabarito. */
export function evaluateExercise(ex: ExerciseDefinition, answer: unknown, locale: InstructionLocale = "pt-BR"): Evaluation {
  const evaluation = grade(ex, answer, locale);
  const say = sayText(ex);
  return say ? { ...evaluation, say } : evaluation;
}

function grade(ex: ExerciseDefinition, answer: unknown, locale: InstructionLocale): Evaluation {
  current = locale;
  const parsed = parseAnswer(ex.type, answer);
  if (!parsed.success) throw new Error(`Resposta em formato inválido para ${ex.type}`);
  const a = parsed.data as Record<string, unknown>;

  switch (ex.type) {
    case "multiple_choice":
    case "audio_to_text":
    case "character_recognition":
    case "register_choice": {
      const optionId = a.optionId as string;
      const correct = optionId === ex.answerKey.correct;
      const specific = ex.answerKey.byOption?.[optionId];
      const explanation = correct || !specific ? pt(ex.answerKey.explanation) : `${pt(specific)} ${pt(ex.answerKey.explanation)}`;
      const rightText = ex.payload.options.find((o) => o.id === ex.answerKey.correct)?.text;
      const right = rightText === undefined ? undefined : plain(rightText);
      return result(ex, correct, explanation, {
        solution: { optionId: ex.answerKey.correct },
        ...(correct ? {} : { correctAnswer: right }),
      });
    }
    case "fill_blank":
    case "dictation":
    case "contextual_translation":
    case "sentence_production":
    case "conjugation":
      return evaluateText(ex, ex.answerKey, a.text as string);
    case "word_order": {
      const order = a.order as string[];
      const correct = ex.answerKey.orders.some((o) => o.length === order.length && o.every((tok, i) => tok === order[i]));
      const right = closestOrder(ex.answerKey.orders, order);
      return result(ex, correct, pt(ex.answerKey.explanation), {
        solution: { order: right },
        ...(correct ? {} : { correctAnswer: right.join(ex.lang === "ja" ? "" : " ") }),
      });
    }
    case "match_pairs": {
      const given = a.pairs as Record<string, string>;
      const expected = Object.entries(ex.answerKey.pairs);
      const hits = expected.filter(([l, r]) => given[l] === r).length;
      const score = hits / expected.length;
      return { ...result(ex, score === 1, pt(ex.answerKey.explanation), { solution: { pairs: ex.answerKey.pairs } }), score };
    }
    case "error_identification": {
      const correct = a.index === ex.answerKey.wrongIndex;
      return result(ex, correct, pt(ex.answerKey.explanation), {
        correctAnswer: ex.answerKey.correction,
        solution: { index: ex.answerKey.wrongIndex },
        errorTags: correct ? [] : [ex.answerKey.tag, ...missTags(ex)],
      });
    }
    case "roleplay": {
      const choices = a.choices as Record<string, string>;
      const expected = Object.entries(ex.answerKey.correct);
      const wrong = expected.filter(([turn, opt]) => choices[turn] !== opt);
      const score = (expected.length - wrong.length) / expected.length;
      const specifics = wrong
        .map(([turn]) => ex.answerKey.byOption?.[choices[turn]])
        .filter((x): x is LocalizedText => Boolean(x))
        .map(pt);
      const explanation = [...specifics, pt(ex.answerKey.explanation)].join(" ");
      return { ...result(ex, wrong.length === 0, explanation, { solution: { choices: ex.answerKey.correct } }), score };
    }
  }
}
