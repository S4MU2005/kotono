import { describe, expect, it } from "vitest";
import { compareSpeech } from "@/modules/speech/compare";
import { pt } from "@/modules/i18n/messages/pt";
import { en } from "@/modules/i18n/messages/en";

describe("compareSpeech", () => {
  it("aceita a frase igual, ignorando pontuação e espaços do reconhecimento", () => {
    expect(compareSpeech("ja", ["おはようございます。"], ["おはようございます"])).toEqual({ kind: "match", heard: "おはようございます" });
    expect(compareSpeech("ko", ["안녕하세요. 감사합니다."], ["안녕하세요 감사합니다"]).kind).toBe("match");
    expect(compareSpeech("ko", ["한국어 선생님"], ["한국어선생님"]).kind).toBe("match");
  });

  it("aceita grafias alternativas (kanji) e procura em todas as alternativas do reconhecimento", () => {
    const expected = ["はじめまして。よろしくおねがいします。", "はじめまして。よろしくお願いします。"];
    expect(compareSpeech("ja", expected, ["初めまして 宜しく", "はじめまして よろしくお願いします"])).toEqual({
      kind: "match",
      heard: "はじめまして よろしくお願いします",
    });
  });

  it("katakana do reconhecimento conta como a mesma frase em hiragana", () => {
    expect(compareSpeech("ja", ["ありがとうございます。"], ["アリガトウゴザイマス"]).kind).toBe("match");
  });

  it("frase parecida é 'perto', e frase diferente mostra o que foi ouvido", () => {
    expect(compareSpeech("ja", ["ありがとうございます。"], ["ありがとうございました"])).toEqual({ kind: "close", heard: "ありがとうございました" });
    expect(compareSpeech("ko", ["감사합니다"], ["안녕하세요"])).toEqual({ kind: "different", heard: "안녕하세요" });
  });

  it("nada transcrito é 'vazio', nunca erro", () => {
    expect(compareSpeech("ja", ["あ"], [])).toEqual({ kind: "empty" });
    expect(compareSpeech("ja", ["あ"], ["  "])).toEqual({ kind: "empty" });
  });
});

describe("mensagens do passo Speak", () => {
  it("nunca afirmam erro de pronúncia", () => {
    for (const messages of [pt, en]) {
      const all = Object.values(messages.lesson.speak).join(" ").toLowerCase();
      expect(all).not.toMatch(/pronunciou errado|pronúncia errada|pronúncia incorreta|mispronounc|wrong pronunciation|incorrect pronunciation/);
    }
  });

  it("mostram o que o reconhecimento entendeu quando não bate", () => {
    for (const messages of [pt, en]) {
      expect(messages.lesson.speak.close).toContain("{heard}");
      expect(messages.lesson.speak.different).toContain("{heard}");
    }
  });
});
