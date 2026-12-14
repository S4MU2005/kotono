import type { Course } from "@/modules/content/schema";
import { cleanAudioText, exerciseAudioPath, textAudioPath, type AudioLang } from "./paths";

/** Um áudio que o conteúdo precisa: o arquivo (endereço público) e o texto a sintetizar. */
export type AudioEntry = { lang: AudioLang; path: string; text: string; source: string };

/**
 * Todos os áudios de um curso: os mesmos textos que os botões de ouvir tocam na interface
 * (itens e leituras, diálogos, shadowing, exemplos de gramática, falas do roleplay) e os
 * áudios-pergunta dos exercícios de escolha por áudio e de ditado.
 */
export function collectAudio(course: Course): AudioEntry[] {
  const lang = course.language as AudioLang;
  const out = new Map<string, AudioEntry>();
  const addText = (text: string | undefined, source: string) => {
    if (!text || !cleanAudioText(text)) return;
    const path = textAudioPath(lang, text);
    if (!out.has(path)) out.set(path, { lang, path, text: cleanAudioText(text), source });
  };

  for (const item of course.items) {
    addText(item.text, item.id);
    addText(item.reading, item.id);
  }
  for (const unit of course.units) {
    for (const lesson of unit.lessons) {
      for (const block of lesson.blocks) {
        if (block.kind === "dialogue" || block.kind === "shadowing") block.lines.forEach((l) => addText(l.text, lesson.id));
        if (block.kind === "grammar") block.examples.forEach((e) => addText(e.text, lesson.id));
      }
      for (const ex of lesson.exercises) {
        if (ex.type === "roleplay") {
          ex.payload.turns.forEach((turn) => (turn.speaker === "npc" ? addText(turn.text, ex.id) : undefined));
        }
        if (ex.type === "audio_to_text" || ex.type === "dictation") {
          const path = exerciseAudioPath(lang, ex.id);
          out.set(path, { lang, path, text: cleanAudioText(ex.payload.audioText), source: ex.id });
        }
      }
    }
  }
  return [...out.values()];
}

export function characterCount(entries: AudioEntry[]): number {
  return entries.reduce((n, e) => n + e.text.length, 0);
}
