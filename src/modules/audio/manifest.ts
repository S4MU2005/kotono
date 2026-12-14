import { AUDIO_VOICES } from "./paths";
import type { AudioEntry } from "./collect";

/**
 * Manifesto dos áudios gerados (content/audio-manifest.json, versionado no git).
 * Guarda, por arquivo, a impressão digital de (voz + texto), sem o texto. Quando o texto
 * ou a voz mudam, a impressão não bate e o script gera aquele arquivo de novo.
 * `usage` soma os caracteres enviados ao Azure por mês, para respeitar o nível gratuito.
 */
export type AudioManifest = { files: Record<string, string>; usage: Record<string, number> };

export const EMPTY_MANIFEST: AudioManifest = { files: {}, usage: {} };

/** Teto mensal do script, abaixo dos 500 mil caracteres neurais do nível gratuito F0. */
export const MONTHLY_CHAR_BUDGET = 400_000;

function fnv(s: string, seed: number) {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h.toString(16).padStart(8, "0");
}

export function fingerprint(entry: AudioEntry): string {
  const s = `${AUDIO_VOICES[entry.lang]}\u0000${entry.text}`;
  return fnv(s, 2166136261) + fnv(s, 1597334677);
}

/** Pronto = o arquivo existe e foi gerado a partir deste texto com esta voz. */
export function isReady(entry: AudioEntry, manifest: AudioManifest, fileExists: (path: string) => boolean): boolean {
  return manifest.files[entry.path] === fingerprint(entry) && fileExists(entry.path);
}

export function audioCoverage(entries: AudioEntry[], manifest: AudioManifest, fileExists: (path: string) => boolean) {
  const missing = entries.filter((e) => !isReady(e, manifest, fileExists));
  return { total: entries.length, ready: entries.length - missing.length, missing };
}

/** Arquivos do manifesto que nenhum conteúdo usa mais (texto apagado ou trocado). */
export function orphanPaths(entries: AudioEntry[], manifest: AudioManifest): string[] {
  const used = new Set(entries.map((e) => e.path));
  return Object.keys(manifest.files).filter((p) => !used.has(p));
}

export function monthKey(date: Date): string {
  return date.toISOString().slice(0, 7);
}
