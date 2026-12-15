import { describe, expect, it } from "vitest";
import { courses } from "../../../content/index";
import { characterCount, collectAudio } from "@/modules/audio/collect";
import { audioCoverage, fingerprint, orphanPaths, type AudioManifest } from "@/modules/audio/manifest";
import { exerciseAudioPath, textAudioPath } from "@/modules/audio/paths";
import { buildSsml } from "@/modules/audio/ssml";
import { publicExercise } from "@/modules/exercises/public";
import type { ExerciseDefinition } from "@/modules/content/schema";

const L = (s: string) => ({ "pt-BR": s });

describe("endereços dos áudios", () => {
  it("o mesmo texto dá o mesmo arquivo, ignorando espaços nas pontas e a forma Unicode", () => {
    expect(textAudioPath("ja", " おはよう ")).toBe(textAudioPath("ja", "おはよう"));
    expect(textAudioPath("ko", "가")).toBe(textAudioPath("ko", "가")); // jamo decomposto → NFC
  });
  it("idioma e texto diferentes dão arquivos diferentes", () => {
    expect(textAudioPath("ja", "あ")).not.toBe(textAudioPath("ja", "い"));
    expect(textAudioPath("ja", "あ")).not.toBe(textAudioPath("ko", "あ"));
  });
  it("o endereço do áudio-pergunta não contém o texto falado", () => {
    expect(exerciseAudioPath("ja", "ja.l1.u1.1.e3")).toBe("/audio/ja/x-ja.l1.u1.1.e3.mp3");
  });
});

describe("coleta do conteúdo", () => {
  const all = courses.flatMap(collectAudio);
  it("inclui itens, falas e os áudios-pergunta, sem repetir arquivo", () => {
    expect(all.length).toBeGreaterThan(100);
    expect(new Set(all.map((e) => e.path)).size).toBe(all.length);
    expect(all.some((e) => e.path === textAudioPath("ja", "おはようございます"))).toBe(true);
    expect(all.some((e) => e.path.includes("/x-"))).toBe(true);
  });
  it("cabe com folga no nível gratuito (500 mil caracteres por mês)", () => {
    expect(characterCount(all)).toBeLessThan(50_000);
  });
});

describe("manifesto", () => {
  const entry = { lang: "ja" as const, path: textAudioPath("ja", "あ"), text: "あ", source: "x" };
  const manifest: AudioManifest = { files: { [entry.path]: fingerprint(entry), "/audio/ja/t-velho.mp3": "x" }, usage: {} };
  it("pronto só quando o arquivo existe e a impressão bate", () => {
    expect(audioCoverage([entry], manifest, () => true).ready).toBe(1);
    expect(audioCoverage([entry], manifest, () => false).ready).toBe(0);
    expect(audioCoverage([{ ...entry, text: "あ。" }], manifest, () => true).ready).toBe(0);
  });
  it("aponta arquivos que o conteúdo não usa mais", () => {
    expect(orphanPaths([entry], manifest)).toEqual(["/audio/ja/t-velho.mp3"]);
  });
});

describe("SSML", () => {
  it("escapa o texto e usa a voz do idioma", () => {
    const ssml = buildSsml("ko", "A & <B>");
    expect(ssml).toContain("ko-KR-SunHiNeural");
    expect(ssml).toContain("A &amp; &lt;B&gt;");
  });
});

describe("áudio-pergunta no navegador", () => {
  const dictation: ExerciseDefinition = {
    id: "ja.x.e1", type: "dictation", lang: "ja", prompt: L("Escreva o que ouvir."), targets: [],
    payload: { audioText: "すし" },
    answerKey: { model: "すし", accepted: [], explanation: L("すし.") },
  };
  it("com o áudio pronto, manda só o endereço, sem o texto falado", () => {
    const pub = publicExercise(dictation, { audioReady: { ja: true, ko: false } });
    expect(JSON.stringify(pub)).not.toContain("すし");
    expect(pub.type === "dictation" && pub.payload.audioSrc).toBe("/audio/ja/x-ja.x.e1.mp3");
  });
  it("sem o áudio, manda o texto para a voz do navegador", () => {
    const pub = publicExercise(dictation, { audioReady: { ja: false, ko: false } });
    expect(pub.type === "dictation" && pub.payload.audioText).toBe("すし");
  });
});
