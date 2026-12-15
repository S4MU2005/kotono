import { z } from "zod";

/**
 * Schemas do conteúdo pedagógico (fonte: /content). Ver docs/LEARNING_ENGINE.md.
 * O gabarito (`answerKey`) faz parte da definição, mas nunca vai ao cliente:
 * use `publicExercise()` em src/modules/exercises/public.ts.
 */

export const LANGUAGES = ["ja", "ko"] as const;
export type Language = (typeof LANGUAGES)[number];

export const FACETS = [
  "meaning_recognition",
  "meaning_recall",
  "reading",
  "listening",
  "writing",
  "usage",
] as const;
export type Facet = (typeof FACETS)[number];

import { TRACKS } from "./track";
export { TRACKS, type Track } from "./track";

export const localizedText = z
  .object({ "pt-BR": z.string().min(1) })
  .catchall(z.string().min(1));
export type LocalizedText = z.infer<typeof localizedText>;

const id = z.string().regex(/^[a-z0-9][a-z0-9._-]*$/, "id deve usar minúsculas, números, ponto, _ ou -");
const lang = z.enum(LANGUAGES);
const facet = z.enum(FACETS);
const register = z.enum(["polite", "casual", "formal", "honorific"]);

export const learningItemSchema = z.object({
  id,
  language: lang,
  kind: z.enum(["kana", "jamo", "kanji", "word", "phrase", "grammar_point"]),
  text: z.string().min(1),
  /** Leitura em kana (japonês) ou pronúncia real em Hangul (coreano, ex.: 한국어 → 한구거). */
  reading: z.string().optional(),
  romanization: z.string().optional(),
  meaning: localizedText,
  register: register.optional(),
  /** Padrão de pitch accent (japonês), guardado desde já; não é cobrado no nível 1. */
  pitch: z.string().optional(),
  mnemonic: localizedText.optional(),
  example: z.object({ text: z.string(), translation: localizedText }).optional(),
  level: z.number().int().positive(),
  facets: z.array(facet).min(1),
  examTags: z.array(z.string()).default([]),
  reviewedBy: z.string().nullable(),
});
export type LearningItem = z.input<typeof learningItemSchema>;

/** Texto na língua-alvo (string) ou no idioma das explicações (localizado). `publicExercise` entrega já resolvido. */
const textOrLocalized = z.union([z.string().min(1), localizedText]);
const option = z.object({ id, text: textOrLocalized });

/** Gabarito de resposta digitada. Padrões aceitam `(opcional)` e `{a|b}`. */
export const textKeySchema = z.object({
  accepted: z.array(z.string().min(1)).min(1),
  /** Resposta modelo mostrada ao aluno. */
  model: z.string().min(1),
  explanation: localizedText,
  /** A resposta precisa estar em katakana (o campo já escreve katakana). Sem isto, hiragana e katakana valem igual. */
  script: z.literal("katakana").optional(),
  unnatural: z.array(z.object({ pattern: z.string().min(1), note: localizedText })).optional(),
  knownErrors: z
    .array(z.object({ pattern: z.string().min(1), tag: z.string().min(1), feedback: localizedText }))
    .optional(),
});
export type TextKey = z.infer<typeof textKeySchema>;

const choiceKey = z.object({
  correct: id,
  explanation: localizedText,
  byOption: z.record(z.string(), localizedText).optional(),
});

const target = z.object({ itemId: id, facet });

const base = {
  id,
  lang,
  prompt: localizedText,
  targets: z.array(target).min(1),
  /** Variante de outro exercício da mesma aula para uma trilha: mesmos alvos, contexto diferente. */
  variantOf: id.optional(),
  track: z.enum(TRACKS).optional(),
  /** Exercício extra do treino de um erro recorrente: pertence à aula, mas não aparece no percurso dela. */
  drillFor: z.string().optional(),
};

export const exerciseSchema = z.discriminatedUnion("type", [
  z.object({
    ...base,
    type: z.literal("multiple_choice"),
    /** questionLang "pt-BR" = idioma das explicações. */
    payload: z.object({ question: textOrLocalized, questionLang: z.enum(["ja", "ko", "pt-BR"]), options: z.array(option).min(2) }),
    answerKey: choiceKey,
  }),
  z.object({
    ...base,
    type: z.literal("fill_blank"),
    payload: z.object({
      before: z.string(),
      after: z.string(),
      translation: localizedText.optional(),
      options: z.array(z.string().min(1)).optional(),
    }),
    answerKey: textKeySchema,
  }),
  z.object({
    ...base,
    type: z.literal("word_order"),
    payload: z.object({ tokens: z.array(z.string().min(1)).min(2), translation: localizedText }),
    answerKey: z.object({ orders: z.array(z.array(z.string())).min(1), explanation: localizedText }),
  }),
  z.object({
    ...base,
    type: z.literal("match_pairs"),
    payload: z.object({
      left: z.array(z.object({ id, text: textOrLocalized, lang: z.enum(["ja", "ko", "pt-BR"]) })).min(2),
      right: z.array(z.object({ id, text: textOrLocalized, lang: z.enum(["ja", "ko", "pt-BR"]) })).min(2),
    }),
    answerKey: z.object({ pairs: z.record(z.string(), z.string()), explanation: localizedText }),
  }),
  z.object({
    ...base,
    type: z.literal("audio_to_text"),
    /** O texto falado vai ao cliente porque a voz é sintetizada no navegador (exceção documentada). */
    payload: z.object({ audioText: z.string().min(1), options: z.array(option).min(2) }),
    answerKey: choiceKey,
  }),
  z.object({
    ...base,
    type: z.literal("dictation"),
    payload: z.object({ audioText: z.string().min(1) }),
    answerKey: textKeySchema,
  }),
  z.object({
    ...base,
    type: z.literal("contextual_translation"),
    payload: z.object({ situation: localizedText, source: localizedText }),
    answerKey: textKeySchema,
  }),
  z.object({
    ...base,
    type: z.literal("sentence_production"),
    payload: z.object({ task: localizedText, hints: z.array(z.string()).optional() }),
    answerKey: textKeySchema,
  }),
  z.object({
    ...base,
    type: z.literal("error_identification"),
    payload: z.object({ segments: z.array(z.string().min(1)).min(2), translation: localizedText }),
    answerKey: z.object({ wrongIndex: z.number().int().nonnegative(), correction: z.string(), tag: z.string(), explanation: localizedText }),
  }),
  z.object({
    ...base,
    type: z.literal("character_recognition"),
    payload: z.object({ char: z.string().min(1), options: z.array(option).min(2) }),
    answerKey: choiceKey,
  }),
  z.object({
    ...base,
    type: z.literal("conjugation"),
    payload: z.object({ base: z.string().min(1), form: localizedText, context: localizedText.optional() }),
    answerKey: textKeySchema,
  }),
  z.object({
    ...base,
    /**
     * "Qual forma usar?": a mesma frase em 2 ou 3 registros. Quem fala, com quem e onde decide a
     * forma; as opções não trazem o rótulo do registro (seria entregar a resposta).
     */
    type: z.literal("register_choice"),
    payload: z.object({
      speaker: localizedText,
      listener: localizedText,
      situation: localizedText,
      options: z.array(option).min(2).max(3),
    }),
    answerKey: choiceKey,
  }),
  z.object({
    ...base,
    type: z.literal("roleplay"),
    payload: z.object({
      scenario: localizedText,
      turns: z
        .array(
          z.discriminatedUnion("speaker", [
            z.object({ speaker: z.literal("npc"), name: z.string(), text: z.string(), translation: localizedText }),
            z.object({ speaker: z.literal("learner"), options: z.array(option).min(2) }),
          ]),
        )
        .min(2),
    }),
    answerKey: z.object({
      /** índice do turno do aluno → id da opção correta */
      correct: z.record(z.string(), id),
      explanation: localizedText,
      byOption: z.record(z.string(), localizedText).optional(),
    }),
  }),
]);
export type ExerciseDefinition = z.input<typeof exerciseSchema>;
export type ExerciseType = ExerciseDefinition["type"];

const line = z.object({
  speaker: z.string(),
  text: z.string().min(1),
  romanization: z.string().optional(),
  translation: localizedText,
  /** Outras grafias que o reconhecimento de fala pode devolver para a mesma frase (ex.: com kanji). */
  speechAccept: z.array(z.string().min(1)).optional(),
});

export const blockSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("character_intro"), itemIds: z.array(id).min(1) }),
  z.object({ kind: z.literal("vocab_intro"), itemIds: z.array(id).min(1) }),
  z.object({ kind: z.literal("dialogue"), title: localizedText.optional(), lines: z.array(line).min(1) }),
  z.object({
    kind: z.literal("grammar"),
    title: localizedText,
    explanation: localizedText,
    structure: z.string().optional(),
    examples: z.array(z.object({ text: z.string(), translation: localizedText, register: register.optional() })).min(1),
    contrast: localizedText.optional(),
  }),
  z.object({ kind: z.literal("exercises"), exerciseIds: z.array(id).min(1) }),
  z.object({ kind: z.literal("shadowing"), lines: z.array(line).min(1) }),
  z.object({ kind: z.literal("culture"), title: localizedText, text: localizedText }),
  /** Abertura da Missão: onde você está e o que precisa conseguir. */
  z.object({ kind: z.literal("mission_brief"), scene: localizedText, goals: z.array(localizedText).min(1) }),
  z.object({ kind: z.literal("summary"), recap: localizedText, itemIds: z.array(id) }),
]);
export type LessonBlock = z.input<typeof blockSchema>;

export const lessonSchema = z.object({
  id,
  position: z.number().int().positive(),
  title: localizedText,
  canDo: localizedText,
  prerequisites: z.array(id),
  /** Missão da unidade: cena com objetivo, nota por competência (src/modules/learning/mission.ts). */
  isAssessment: z.boolean().optional(),
  blocks: z.array(blockSchema).min(1),
  exercises: z.array(exerciseSchema),
});
export type Lesson = z.input<typeof lessonSchema>;

export const unitSchema = z.object({
  id,
  position: z.number().int().positive(),
  title: localizedText,
  canDo: localizedText,
  theme: z.string(),
  lessons: z.array(lessonSchema).min(1),
});
export type Unit = z.input<typeof unitSchema>;

export const courseSchema = z.object({
  language: lang,
  version: z.number().int().positive(),
  level: z.object({ id, position: z.number().int().positive(), title: localizedText, canDo: localizedText }),
  items: z.array(learningItemSchema),
  units: z.array(unitSchema).min(1),
});
export type Course = z.input<typeof courseSchema>;

export type ValidationIssue = { code: string; path: string; message: string };

/** Checagens de integridade que o schema sozinho não cobre. */
export function validateCourse(course: Course): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const parsed = courseSchema.safeParse(course);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      issues.push({ code: "schema", path: issue.path.join("."), message: issue.message });
    }
    return issues;
  }

  const seen = new Set<string>();
  const addId = (value: string, path: string) => {
    if (seen.has(value)) issues.push({ code: "duplicate_id", path, message: `id repetido: ${value}` });
    seen.add(value);
  };

  const items = new Map(course.items.map((item) => [item.id, item]));
  course.items.forEach((item, i) => {
    addId(item.id, `items.${i}`);
    if (item.language !== course.language) {
      issues.push({ code: "wrong_language", path: `items.${i}`, message: `${item.id} não é ${course.language}` });
    }
  });

  const lessonIds = new Set(course.units.flatMap((u) => u.lessons.map((l) => l.id)));

  course.units.forEach((unit, u) => {
    addId(unit.id, `units.${u}`);
    unit.lessons.forEach((lesson, l) => {
      const path = `units.${u}.lessons.${l}`;
      addId(lesson.id, path);
      for (const pre of lesson.prerequisites) {
        if (!lessonIds.has(pre)) issues.push({ code: "unknown_lesson", path, message: `pré-requisito inexistente: ${pre}` });
      }

      const exerciseIds = new Set<string>();
      lesson.exercises.forEach((ex, e) => {
        addId(ex.id, `${path}.exercises.${e}`);
        exerciseIds.add(ex.id);
        for (const t of ex.targets) {
          const item = items.get(t.itemId);
          if (!item) {
            issues.push({ code: "unknown_item", path: `${path}.exercises.${e}`, message: `item inexistente: ${t.itemId}` });
          } else if (!item.facets.includes(t.facet)) {
            issues.push({ code: "unknown_facet", path: `${path}.exercises.${e}`, message: `${t.itemId} não tem a faceta ${t.facet}` });
          }
        }
        for (const problem of answerKeyProblems(ex)) {
          issues.push({ code: "bad_answer_key", path: `${path}.exercises.${e}`, message: problem });
        }
      });

      const used = new Set<string>();
      lesson.blocks.forEach((block, b) => {
        const bpath = `${path}.blocks.${b}`;
        if (block.kind === "exercises") {
          for (const exId of block.exerciseIds) {
            if (!exerciseIds.has(exId)) issues.push({ code: "unknown_exercise", path: bpath, message: `exercício inexistente: ${exId}` });
            used.add(exId);
          }
        }
        if (block.kind === "character_intro" || block.kind === "vocab_intro" || block.kind === "summary") {
          for (const itemId of block.itemIds) {
            if (!items.has(itemId)) issues.push({ code: "unknown_item", path: bpath, message: `item inexistente: ${itemId}` });
          }
        }
      });
      const variants = new Set<string>();
      const byId = new Map(lesson.exercises.map((ex) => [ex.id, ex]));
      const targetKey = (ex: ExerciseDefinition) => ex.targets.map((t) => `${t.itemId}|${t.facet}`).sort().join(",");
      const seenVariant = new Set<string>();
      lesson.exercises.forEach((ex, e) => {
        const epath = `${path}.exercises.${e}`;
        if (!ex.variantOf) {
          if (ex.track) issues.push({ code: "bad_variant", path: epath, message: `${ex.id} tem trilha mas não é variante` });
          return;
        }
        variants.add(ex.id);
        const baseEx = byId.get(ex.variantOf);
        if (!ex.track) issues.push({ code: "bad_variant", path: epath, message: `variante ${ex.id} sem trilha` });
        if (!baseEx) {
          issues.push({ code: "bad_variant", path: epath, message: `variante de exercício inexistente: ${ex.variantOf}` });
          return;
        }
        if (baseEx.variantOf) issues.push({ code: "bad_variant", path: epath, message: `${ex.id} é variante de outra variante` });
        if (targetKey(baseEx) !== targetKey(ex)) issues.push({ code: "bad_variant", path: epath, message: `${ex.id} treina alvos diferentes de ${baseEx.id}` });
        const key = `${ex.variantOf}|${ex.track}`;
        if (seenVariant.has(key)) issues.push({ code: "bad_variant", path: epath, message: `duas variantes ${ex.track} para ${ex.variantOf}` });
        seenVariant.add(key);
      });
      for (const exId of exerciseIds) {
        if (!used.has(exId) && !variants.has(exId) && !byId.get(exId)?.drillFor) issues.push({ code: "unused_exercise", path, message: `exercício sem bloco: ${exId}` });
        if (used.has(exId) && variants.has(exId)) issues.push({ code: "bad_variant", path, message: `variante usada direto num bloco: ${exId}` });
      }
    });
  });

  return issues;
}

/** Com `script: "katakana"` o campo só escreve katakana: uma resposta com hiragana seria impossível de digitar. */
const KATAKANA_ONLY = /^[\u30a1-\u30fa\u30fc\s、。・！？!?.,(){}|]+$/;

function answerKeyProblems(ex: ExerciseDefinition): string[] {
  const problems: string[] = [];
  if ("script" in ex.answerKey && ex.answerKey.script === "katakana") {
    for (const text of [ex.answerKey.model, ...ex.answerKey.accepted]) {
      if (!KATAKANA_ONLY.test(text)) problems.push(`${ex.id}: "${text}" não é só katakana, mas o campo só escreve katakana`);
    }
  }
  switch (ex.type) {
    case "multiple_choice":
    case "audio_to_text":
    case "character_recognition":
    case "register_choice": {
      const ids = ex.payload.options.map((o) => o.id);
      if (!ids.includes(ex.answerKey.correct)) problems.push(`opção correta inexistente: ${ex.answerKey.correct}`);
      for (const key of Object.keys(ex.answerKey.byOption ?? {})) {
        if (!ids.includes(key)) problems.push(`feedback para opção inexistente: ${key}`);
      }
      break;
    }
    case "match_pairs": {
      const left = new Set(ex.payload.left.map((x) => x.id));
      const right = new Set(ex.payload.right.map((x) => x.id));
      for (const [l, r] of Object.entries(ex.answerKey.pairs)) {
        if (!left.has(l) || !right.has(r)) problems.push(`par inválido: ${l} → ${r}`);
      }
      if (Object.keys(ex.answerKey.pairs).length !== left.size) problems.push("nem todo item da esquerda tem par");
      break;
    }
    case "word_order": {
      const sorted = [...ex.payload.tokens].sort().join("\u0000");
      for (const order of ex.answerKey.orders) {
        if ([...order].sort().join("\u0000") !== sorted) problems.push(`ordem aceita não usa exatamente os tokens: ${order.join(" ")}`);
      }
      break;
    }
    case "error_identification":
      if (ex.answerKey.wrongIndex >= ex.payload.segments.length) problems.push("wrongIndex fora dos segmentos");
      break;
    case "roleplay": {
      ex.payload.turns.forEach((turn, i) => {
        if (turn.speaker !== "learner") return;
        const correct = ex.answerKey.correct[String(i)];
        if (!correct) problems.push(`turno ${i} do aluno sem resposta correta`);
        else if (!turn.options.some((o) => o.id === correct)) problems.push(`turno ${i}: opção correta inexistente`);
      });
      break;
    }
    default:
      break;
  }
  return problems;
}
