import { AUDIO_VOICES, type AudioLang } from "./paths";

const BCP47: Record<AudioLang, string> = { ja: "ja-JP", ko: "ko-KR" };

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

/** SSML para a síntese de voz do Azure: voz neural do idioma, velocidade normal. */
export function buildSsml(lang: AudioLang, text: string): string {
  return `<speak version="1.0" xml:lang="${BCP47[lang]}"><voice name="${AUDIO_VOICES[lang]}">${escapeXml(text)}</voice></speak>`;
}
