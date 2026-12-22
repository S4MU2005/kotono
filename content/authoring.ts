import type { ExerciseDefinition, Facet, Lesson, LessonBlock, LocalizedText, TextKey, Track } from "../src/modules/content/schema";

/**
 * Forma compacta de escrever aulas, já em português e inglês, na ordem em que o aluno vê.
 * Os exercícios levam um número fixo (`e1`, `e2`…): não renumere um exercício publicado,
 * porque as tentativas dos alunos apontam para o id.
 */

/** Texto nos dois idiomas das explicações: [português, inglês]. */
export type Txt = readonly [pt: string, en: string];
export const loc = ([pt, en]: Txt): LocalizedText => ({ "pt-BR": pt, en });

/** Texto na língua-alvo (string) ou nos idiomas das explicações (par). */
type Opt = string | Txt;
const opt = (o: Opt) => (typeof o === "string" ? o : loc(o));

type Lang = "ja" | "ko";
const FACET_CODES: Record<string, Facet> = {
  r: "reading", w: "writing", l: "listening", m: "meaning_recognition", c: "meaning_recall", u: "usage",
};

/** "w.mizu:rw g.o:u" → alvos de cada item (r leitura, w escrita, l escuta, m significado, c como se diz, u uso). */
function targets(lang: Lang, spec: string) {
  return spec.split(" ").flatMap((part) => {
    const [item, codes] = part.split(":");
    return Array.from(codes ?? "").map((code) => {
      if (!FACET_CODES[code]) throw new Error(`Alvo inválido: ${part}`);
      return { itemId: `${lang}.${item}`, facet: FACET_CODES[code] };
    });
  });
}

export type Def = { n: number; def: Record<string, unknown>; variants: { track: Track; def: Record<string, unknown> }[] };
type Known = Record<string, readonly [tag: string, feedback: Txt]>;
type KeyOpts = { script?: "katakana"; known?: Known; unnatural?: Record<string, Txt> };

/** Quem usa o teclado japonês do sistema pode responder com kanji; na produção, isso também está certo. */
const KANJI: [kana: string, kanji: string][] = [["おちゃ", "お茶"], ["ぎゅうにゅう", "牛乳"], ["ひとつ", "一つ|1つ"], ["ふたつ", "二つ|2つ"], ["みず", "水"], ["なんですか", "何ですか"], ["おねがいします", "お願いします"], ["ください", "下さい"], ["おいしい", "美味しい"], ["なんでしょうか", "何でしょうか"], ["たなか", "田中"], ["せんせい", "先生"], ["にほんじん", "日本人"]];
/** `{a|{b|c}}` vira `{a|b|c}`: aninhado, cada resposta seria testada várias vezes. */
const flat = (pattern: string) => pattern.replace(/([{|])\{([^{}]*)\}(?=[|}])/g, "$1$2");
const withKanji = (accepted: string[]) => accepted.map((pattern) => flat(KANJI.reduce((s, [kana, kanji]) => s.replaceAll(kana, `{${kana}|${kanji}}`), pattern)));

const letters = "abcdefghijklmnopqrstuvwxyz";

function textKey(model: string, accepted: string[], explanation: Txt, o: KeyOpts = {}): TextKey {
  return {
    accepted,
    model,
    explanation: loc(explanation),
    ...(o.script ? { script: o.script } : {}),
    ...(o.known ? { knownErrors: Object.entries(o.known).map(([pattern, [tag, f]]) => ({ pattern, tag, feedback: loc(f) })) } : {}),
    ...(o.unnatural ? { unnatural: Object.entries(o.unnatural).map(([pattern, note]) => ({ pattern, note: loc(note) })) } : {}),
  };
}

/** Opções: a primeira é a certa (a ordem é embaralhada no servidor). `why` explica as erradas, na mesma ordem. */
function choiceParts(options: Opt[], explanation: Txt, why: (Txt | null)[] = []) {
  const byOption = Object.fromEntries(why.flatMap((w, i) => (w ? [[letters[i + 1], loc(w)]] : [])));
  return {
    options: options.map((o, i) => ({ id: letters[i], text: opt(o) })),
    answerKey: { correct: "a", explanation: loc(explanation), ...(why.some(Boolean) ? { byOption } : {}) },
  };
}

export type Turn = readonly [name: string, text: string, translation: Txt] | { say: string[] };

export function exercises(lang: Lang) {
  const make = (n: number, type: string, spec: string, prompt: Txt, payload: object, answerKey: object): Def => ({
    n, def: { type, lang, prompt: loc(prompt), targets: targets(lang, spec), payload, answerKey }, variants: [],
  });
  const language: Txt = lang === "ja" ? ["japonês", "Japanese"] : ["coreano", "Korean"];

  return {
    /** Como se lê este caractere? `options`: "ka|ki|sa", a primeira é a certa. */
    read: (n: number, spec: string, char: string, options: string, why: Txt) => {
      const c = choiceParts(options.split("|"), why);
      return make(n, "character_recognition", spec, ["Como se lê?", "How is this read?"], { char, options: c.options }, c.answerKey);
    },
    hear: (n: number, spec: string, audioText: string, options: string, why: Txt, wrong?: (Txt | null)[]) => {
      const c = choiceParts(options.split("|"), why, wrong);
      return make(n, "audio_to_text", spec, ["Ouça e escolha.", "Listen and choose."], { audioText, options: c.options }, c.answerKey);
    },
    choice: (n: number, spec: string, prompt: Txt, question: Opt, options: Opt[], why: Txt, wrong?: (Txt | null)[]) => {
      const c = choiceParts(options, why, wrong);
      return make(n, "multiple_choice", spec, prompt, { question: opt(question), questionLang: typeof question === "string" ? lang : "pt-BR", options: c.options }, c.answerKey);
    },
    gap: (n: number, spec: string, prompt: Txt, before: string, after: string, translation: Txt, options: string, why: Txt, known?: Known) => {
      const list = options.split("|");
      return make(n, "fill_blank", spec, prompt, { before, after, translation: loc(translation), options: list }, textKey(list[0], [list[0]], why, { known }));
    },
    order: (n: number, spec: string, translation: Txt, tokens: string, why: Txt, others: string[] = []) => {
      const first = tokens.split("|");
      return make(n, "word_order", spec, [`Monte a frase: "${translation[0]}"`, `Build the sentence: "${translation[1]}"`], { tokens: first, translation: loc(translation) }, { orders: [first, ...others.map((o) => o.split("|"))], explanation: loc(why) });
    },
    match: (n: number, spec: string, pairs: [string, Opt][], why: Txt) =>
      make(n, "match_pairs", spec, ["Associe.", "Match the pairs."], {
        left: pairs.map(([text], i) => ({ id: `l${i}`, text, lang })),
        right: pairs.map(([, text], i) => ({ id: `r${i}`, text: opt(text), lang: typeof text === "string" ? lang : "pt-BR" })),
      }, { pairs: Object.fromEntries(pairs.map((_, i) => [`l${i}`, `r${i}`])), explanation: loc(why) }),
    dictation: (n: number, spec: string, audioText: string, why: Txt, o: KeyOpts & { accepted?: string[] } = {}) =>
      make(n, "dictation", spec, ["Escreva o que ouvir.", "Write what you hear."], { audioText }, textKey(audioText, o.accepted ?? [audioText], why, o)),
    /** Dizer algo numa situação, a partir de uma fala no idioma das explicações. */
    translate: (n: number, spec: string, situation: Txt, source: Txt, model: string, accepted: string[], why: Txt, o?: KeyOpts) =>
      make(n, "contextual_translation", spec, [`Escreva em ${language[0]}.`, `Write it in ${language[1]}.`], { situation: loc(situation), source: loc(source) }, textKey(model, withKanji(accepted), why, o)),
    produce: (n: number, spec: string, prompt: Txt, task: Txt, hints: string[], model: string, accepted: string[], why: Txt, o?: KeyOpts) =>
      make(n, "sentence_production", spec, prompt, { task: loc(task), hints }, textKey(model, withKanji(accepted), why, o)),
    transform: (n: number, spec: string, base: string, form: Txt, model: string, accepted: string[], why: Txt, o?: KeyOpts) =>
      make(n, "conjugation", spec, ["Transforme.", "Change the form."], { base, form: loc(form) }, textKey(model, accepted, why, o)),
    spot: (n: number, spec: string, segments: string, translation: Txt, wrongIndex: number, correction: string, tag: string, why: Txt) =>
      make(n, "error_identification", spec, ["Toque no trecho com erro.", "Tap the part with the mistake."], { segments: segments.split("|"), translation: loc(translation) }, { wrongIndex, correction, tag, explanation: loc(why) }),
    register: (n: number, spec: string, who: { speaker: Txt; listener: Txt; situation: Txt }, options: string[], why: Txt, wrong: Txt[]) => {
      const c = choiceParts(options, why, wrong);
      return make(n, "register_choice", spec, ["Qual forma usar?", "Which form should you use?"], { speaker: loc(who.speaker), listener: loc(who.listener), situation: loc(who.situation), options: c.options }, c.answerKey);
    },
    /** Conversa: nos turnos do aluno, a primeira opção é a certa. `wrong`: opção errada → explicação. */
    roleplay: (n: number, spec: string, prompt: Txt, scenario: Txt, turns: Turn[], why: Txt, wrong: Record<string, Txt> = {}) => {
      let next = 0;
      const correct: Record<string, string> = {};
      const byOption: Record<string, LocalizedText> = {};
      const built = turns.map((turn, i) => {
        if (!("say" in turn)) return { speaker: "npc", name: turn[0], text: turn[1], translation: loc(turn[2]) };
        return {
          speaker: "learner",
          options: turn.say.map((text, j) => {
            const id = letters[next++];
            if (j === 0) correct[String(i)] = id;
            if (wrong[text]) byOption[id] = loc(wrong[text]);
            return { id, text };
          }),
        };
      });
      const unused = Object.keys(wrong).filter((text) => !turns.some((t) => "say" in t && t.say.includes(text)));
      if (unused.length > 0) throw new Error(`Explicação sem opção: ${unused.join(", ")}`);
      return make(n, "roleplay", spec, prompt, { scenario: loc(scenario), turns: built }, { correct, explanation: loc(why), ...(Object.keys(byOption).length ? { byOption } : {}) });
    },
  };
}

/** Mesma habilidade, outra cena: o exercício base serve a trilha Cultura; `others` trazem Viagem e Estudos. */
export function byTrack(base: Def, others: Partial<Record<"travel" | "study", Def>>): Def {
  return {
    ...base,
    variants: (Object.entries(others) as [Track, Def][]).map(([track, v]) => ({ track, def: v.def })),
  };
}

/** Exercício avulso (treino de erros), com o id dentro da aula que ensina o ponto. */
export const toExercise = (lessonId: string, d: Def) => ({ id: `${lessonId}.e${d.n}`, ...d.def }) as unknown as ExerciseDefinition;

type Line = readonly [speaker: string, text: string, romanization: string, translation: Txt, speechAccept?: string[]];
const line = ([speaker, text, romanization, translation, speechAccept]: Line) => ({
  speaker, text, romanization, translation: loc(translation), ...(speechAccept ? { speechAccept } : {}),
});

export type Step =
  | { chars: string[] }
  | { words: string[] }
  | { ex: Def[] }
  | { grammar: { title: Txt; text: Txt; structure?: string; examples: [string, Txt][]; contrast?: Txt } }
  | { dialogue: { title: Txt; lines: Line[] } }
  | { speak: Line[] }
  | { culture: { title: Txt; text: Txt } }
  | { mission: { scene: Txt; goals: Txt[] } }
  | { recap: Txt; items?: string[] };

export function lesson(
  lang: Lang,
  o: { id: string; position: number; title: Txt; canDo: Txt; after: string[]; isMission?: boolean; steps: Step[] },
): Lesson {
  const item = (id: string) => `${lang}.${id}`;
  const defs: ExerciseDefinition[] = [];
  const add = (d: Def) => {
    const id = `${o.id}.e${d.n}`;
    defs.push({ id, ...d.def } as unknown as ExerciseDefinition);
    for (const v of d.variants) defs.push({ id: `${id}.${v.track}`, ...v.def, variantOf: id, track: v.track } as unknown as ExerciseDefinition);
    return id;
  };
  const blocks = o.steps.map((s): LessonBlock => {
    if ("chars" in s) return { kind: "character_intro", itemIds: s.chars.map(item) };
    if ("words" in s) return { kind: "vocab_intro", itemIds: s.words.map(item) };
    if ("ex" in s) return { kind: "exercises", exerciseIds: s.ex.map(add) };
    if ("grammar" in s) {
      const g = s.grammar;
      return {
        kind: "grammar", title: loc(g.title), explanation: loc(g.text), structure: g.structure,
        examples: g.examples.map(([text, tr]) => ({ text, translation: loc(tr) })),
        ...(g.contrast ? { contrast: loc(g.contrast) } : {}),
      };
    }
    if ("dialogue" in s) return { kind: "dialogue", title: loc(s.dialogue.title), lines: s.dialogue.lines.map(line) };
    if ("speak" in s) return { kind: "shadowing", lines: s.speak.map(line) };
    if ("culture" in s) return { kind: "culture", title: loc(s.culture.title), text: loc(s.culture.text) };
    if ("mission" in s) return { kind: "mission_brief", scene: loc(s.mission.scene), goals: s.mission.goals.map(loc) };
    return { kind: "summary", recap: loc(s.recap), itemIds: (s.items ?? []).map(item) };
  });
  return {
    id: o.id, position: o.position, title: loc(o.title), canDo: loc(o.canDo), prerequisites: o.after,
    ...(o.isMission ? { isAssessment: true } : {}),
    blocks, exercises: defs,
  };
}
