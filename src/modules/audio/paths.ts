/**
 * Endereços dos áudios pré-gerados (public/audio). Compartilhado pelo script de geração,
 * pelo servidor e pelo navegador, então não pode depender de nada do Node.
 *
 * - Textos visíveis na tela (itens, diálogos, exemplos, shadowing, falas do roleplay) usam um
 *   hash do texto: o navegador já tem o texto e calcula o endereço sozinho.
 * - Áudios que são a pergunta (escolha por áudio e ditado) usam o id do exercício, para que o
 *   navegador receba só o endereço e não o texto falado.
 */

export type AudioLang = "ja" | "ko";

/** Vozes neurais do Azure. Trocar a voz muda o hash de todos os arquivos, e o script regera tudo. */
export const AUDIO_VOICES: Record<AudioLang, string> = { ja: "ja-JP-NanamiNeural", ko: "ko-KR-SunHiNeural" };

export function cleanAudioText(text: string): string {
  return text.normalize("NFC").trim();
}

/** FNV-1a de 32 bits com semente, para montar um hash curto e estável sem crypto. */
function fnv1a(s: string, seed: number): string {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export function textAudioPath(lang: AudioLang, text: string): string {
  const s = `${lang}\u0000${cleanAudioText(text)}`;
  return `/audio/${lang}/t-${fnv1a(s, 2166136261)}${fnv1a(s, 374761393)}.mp3`;
}

export function exerciseAudioPath(lang: AudioLang, exerciseId: string): string {
  return `/audio/${lang}/x-${exerciseId}.mp3`;
}
