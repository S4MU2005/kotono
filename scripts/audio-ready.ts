import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { AudioEntry } from "../src/modules/audio/collect";
import { audioCoverage, type AudioManifest } from "../src/modules/audio/manifest";

export const READY_FILE = "src/modules/audio/ready.ts";

/** Quais idiomas têm 100% do áudio gerado, olhando o manifesto e os arquivos em public/. */
export function readyByLanguage(entries: AudioEntry[], manifest: AudioManifest) {
  const exists = (p: string) => existsSync(path.join("public", p));
  const ready = (lang: "ja" | "ko") => {
    const own = entries.filter((e) => e.lang === lang);
    const c = audioCoverage(own, manifest, exists);
    return own.length > 0 && c.ready === c.total;
  };
  return { ja: ready("ja"), ko: ready("ko"), coverage: audioCoverage(entries, manifest, exists) };
}

/** Grava src/modules/audio/ready.ts, lido pelo navegador e pelo servidor. */
export function writeAudioReady(entries: AudioEntry[], manifest: AudioManifest) {
  const { ja, ko } = readyByLanguage(entries, manifest);
  writeFileSync(
    READY_FILE,
    `// Gerado por npm run audio:generate. Não edite à mão.
/** Idiomas com todo o áudio do conteúdo pré-gerado em public/audio. */
export const AUDIO_READY = { ja: ${ja}, ko: ${ko} } as const;
`,
  );
}
