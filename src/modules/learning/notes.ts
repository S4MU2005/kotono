import type { LearningItem, Lesson, LessonBlock, LocalizedText } from "@/modules/content/schema";

export type GrammarBlock = Extract<LessonBlock, { kind: "grammar" }>;
export type NoteItem = Pick<LearningItem, "id" | "text" | "reading" | "romanization" | "meaning" | "register" | "mnemonic">;
export type NoteDialogue = { title?: LocalizedText; lines: { speaker: string; text: string; romanization?: string; translation: LocalizedText }[] };

/** O que o caderno guarda de uma aula. Só material de consulta: nenhum exercício, nenhum gabarito. */
export type LessonNotes = {
  id: string;
  /** "1.3" */
  number: string;
  title: LocalizedText;
  unitTitle: LocalizedText;
  characters: NoteItem[];
  words: NoteItem[];
  grammar: GrammarBlock[];
  dialogues: NoteDialogue[];
  culture: { title: LocalizedText; text: LocalizedText }[];
};

function noteItem(i: LearningItem): NoteItem {
  return { id: i.id, text: i.text, reading: i.reading, romanization: i.romanization, meaning: i.meaning, register: i.register, mnemonic: i.mnemonic };
}

/** Notas de uma aula, ou null quando não há nada para consultar (Missões). */
export function lessonNotes(lesson: Lesson, unit: { position: number; title: LocalizedText }, item: (id: string) => LearningItem | null): LessonNotes | null {
  const notes: LessonNotes = { id: lesson.id, number: `${unit.position}.${lesson.position}`, title: lesson.title, unitTitle: unit.title, characters: [], words: [], grammar: [], dialogues: [], culture: [] };
  for (const b of lesson.blocks) {
    if (b.kind === "character_intro") notes.characters.push(...b.itemIds.flatMap((id) => item(id) ?? []).map(noteItem));
    else if (b.kind === "vocab_intro") notes.words.push(...b.itemIds.flatMap((id) => item(id) ?? []).map(noteItem));
    else if (b.kind === "grammar") notes.grammar.push(b);
    else if (b.kind === "dialogue")
      notes.dialogues.push({ title: b.title, lines: b.lines.map((l) => ({ speaker: l.speaker, text: l.text, romanization: l.romanization, translation: l.translation })) });
    else if (b.kind === "culture") notes.culture.push({ title: b.title, text: b.text });
  }
  const size = notes.characters.length + notes.words.length + notes.grammar.length + notes.dialogues.length + notes.culture.length;
  return size > 0 ? notes : null;
}

/** Sem acentos latinos e sem maiúsculas. Dakuten e Hangul ficam: か e が são letras diferentes. */
export function normalizeSearch(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").trim();
}

/** Só o que combina com a busca, aula por aula. Título que combina traz a aula inteira. */
export function searchNotes(lessons: LessonNotes[], query: string, pick: (text: LocalizedText) => string): LessonNotes[] {
  const q = normalizeSearch(query);
  if (!q) return lessons;
  const hit = (...fields: (string | undefined)[]) => fields.some((f) => f && normalizeSearch(f).includes(q));
  const item = (i: NoteItem) => hit(i.text, i.reading, i.romanization, pick(i.meaning));
  return lessons.flatMap((l) => {
    if (hit(pick(l.title), l.number)) return [l];
    const found: LessonNotes = {
      ...l,
      characters: l.characters.filter(item),
      words: l.words.filter(item),
      grammar: l.grammar.filter((g) =>
        hit(pick(g.title), pick(g.explanation), g.structure, g.contrast && pick(g.contrast), ...g.examples.flatMap((e) => [e.text, pick(e.translation)])),
      ),
      dialogues: l.dialogues.filter((d) => hit(d.title && pick(d.title), ...d.lines.flatMap((x) => [x.text, x.romanization, pick(x.translation)]))),
      culture: l.culture.filter((c) => hit(pick(c.title), pick(c.text))),
    };
    return found.characters.length + found.words.length + found.grammar.length + found.dialogues.length + found.culture.length > 0 ? [found] : [];
  });
}
