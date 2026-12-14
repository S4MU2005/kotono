// Gera os áudios do conteúdo com a voz neural do Azure (nível gratuito F0).
// Uso: npm run audio:generate            (gera o que falta ou mudou)
//      npm run audio:generate -- --dry-run  (só conta, sem chamar o Azure e sem chave)
// Precisa de AZURE_SPEECH_KEY e AZURE_SPEECH_REGION no .env.local. Roda só na sua máquina:
// a chave nunca vai para o navegador nem para a Vercel.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { courses } from "../content/index";
import { characterCount, collectAudio } from "../src/modules/audio/collect";
import { audioCoverage, EMPTY_MANIFEST, fingerprint, monthKey, MONTHLY_CHAR_BUDGET, orphanPaths, type AudioManifest } from "../src/modules/audio/manifest";
import { buildSsml } from "../src/modules/audio/ssml";
import { writeAudioReady } from "./audio-ready";

const MANIFEST = "content/audio-manifest.json";
const dryRun = process.argv.includes("--dry-run");
const local = (p: string) => path.join("public", p);

const manifest: AudioManifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : structuredClone(EMPTY_MANIFEST);
const entries = courses.flatMap(collectAudio);
const { missing } = audioCoverage(entries, manifest, (p) => existsSync(local(p)));
const chars = characterCount(missing);
const month = monthKey(new Date());
const used = manifest.usage[month] ?? 0;

console.log(`Áudios no conteúdo: ${entries.length} (${characterCount(entries)} caracteres).`);
console.log(`Faltando ou desatualizados: ${missing.length} (${chars} caracteres). Usado neste mês: ${used} de ${MONTHLY_CHAR_BUDGET}.`);

if (dryRun) process.exit(0);
if (used + chars > MONTHLY_CHAR_BUDGET) {
  console.error("Isso passaria do teto mensal do nível gratuito. Nada foi gerado.");
  process.exit(1);
}

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const key = process.env.AZURE_SPEECH_KEY;
const region = process.env.AZURE_SPEECH_REGION;
if (missing.length > 0 && (!key || !region)) {
  console.error("Preencha AZURE_SPEECH_KEY e AZURE_SPEECH_REGION no .env.local.");
  process.exit(1);
}

async function synthesize(lang: "ja" | "ko", text: string): Promise<Buffer> {
  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key!,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
      "User-Agent": "kotono-audio-generate",
    },
    body: buildSsml(lang, text),
  });
  if (!res.ok) throw new Error(`Azure respondeu ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return Buffer.from(await res.arrayBuffer());
}

const save = () => writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");

let done = 0;
for (const entry of missing) {
  // Uma chamada por vez: o nível gratuito limita as requisições simultâneas.
  const audio = await synthesize(entry.lang, entry.text);
  mkdirSync(path.dirname(local(entry.path)), { recursive: true });
  writeFileSync(local(entry.path), audio);
  manifest.files[entry.path] = fingerprint(entry);
  manifest.usage[month] = (manifest.usage[month] ?? 0) + entry.text.length;
  done++;
  if (done % 25 === 0) {
    save();
    console.log(`  ${done}/${missing.length}`);
  }
}

for (const orphan of orphanPaths(entries, manifest)) {
  rmSync(local(orphan), { force: true });
  delete manifest.files[orphan];
}
save();
writeAudioReady(entries, manifest);
console.log(`Pronto: ${done} arquivo(s) gerado(s). Manifesto em ${MANIFEST}.`);
