import { describe, expect, it } from "vitest";
import { courses } from "../../../content";
import type { ExerciseDefinition } from "@/modules/content/schema";
import { evaluateExercise } from "@/modules/exercises/evaluate";
import { expandPattern } from "@/modules/exercises/text-match";

const exercises = new Map<string, ExerciseDefinition>(
  courses.flatMap((c) => c.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises.map((e): [string, ExerciseDefinition] => [e.id, e])))),
);
const grade = (id: string, text: string) => evaluateExercise(exercises.get(id)!, { text });

/** Respostas certas que usam o que o exercício treina: sem observação. */
const PLAIN: [id: string, text: string][] = [
  ["ja.l1.u1.4.e7", "初めまして。田中です。よろしくお願いします。"],
  ["ja.l1.u1.4.e7.travel", "はじめまして。田中です。どうぞよろしくお願いします。"],
  ["ja.l1.u1.4.e7", "僕は田中です。"],
  ["ja.l1.u1.4.e7", "初めまして。田中です。どうぞよろしくお願いします。"],
  ["ja.l1.u1.7.e2", "はじめまして。田中です。私は学生です。"],
  ["ja.l1.u1.7.e2", "初めまして。私は田中です。学生です。"],
  ["ja.l1.u1.5.e6", "私はブラジル人です。"],
  ["ja.l1.u1.6.e3", "学生じゃありません"],
  ["ja.l1.u1.6.e5", "いいえ、先生ではないです。"],
  ["ja.l1.u1.7.e2", "はじめまして。たなかともうします。がくせいです。"],
  ["ja.l1.u1.a.e8", "たなかさん、にほんじんですか。"],
  ["ja.l1.u2.2.e7", "これ、とても美味しいですね。"],
  ["ja.l1.u2.4.e7", "お茶を下さい。"],
  ["ja.l1.u2.5.e8", "これは何でしょうか。"],
  ["ja.l1.u2.5.e8.study", "すみません、先生、これは何ですか。"],
  ["ja.l1.u2.7.e7", "これはおいくらですか。"],
  ["ko.l1.u1.6.e6", "전 학생이에요."],
  ["ko.l1.u1.7.e2", "아뇨, 저는 학생이 아니에요."],
  ["ko.l1.u1.a.e8", "저는 브라질 사람입니다."],
  ["ko.l1.u2.2.e6", "이것은 무엇인가요?"],
  ["ko.l1.u2.3.e8", "지우 씨, 혹시 시간 있나요?"],
  ["ko.l1.u2.4.e6", "저기요, 화장실이 어디 있습니까?"],
  ["ko.l1.u2.4.e9", "전 지금 역에 있습니다."],
  ["ko.l1.u2.5.e8", "역 옆이에요."],
  ["ko.l1.u2.5.e9", "핸드폰은 가방 안에 있어요."],
  ["ko.l1.u2.6.e8", "전화번호가 어떻게 되나요?"],
  // Com algarismo ou ordem, escrever junto também é norma: nada de aviso de espaçamento.
  ["ko.l1.u2.7.e8", "5층이에요."],
  ["ko.l1.u2.7.e8", "오층이에요."],
];

/** Certas na cena, mas contornam o ponto treinado ou mudam o registro: aceitas com observação. */
const NOTED: [id: string, text: string][] = [
  ["ja.l1.u1.4.e7", "はじめまして。たなかともうします。"],
  ["ja.l1.u1.4.e7", "はじめまして。私は田中と申します。"],
  ["ja.l1.u1.4.e7", "田中と申します。どうぞよろしくお願いします。"],
  ["ja.l1.u1.6.e5", "いいえ、ちがいます。"],
  ["ja.l1.u1.6.e5.study", "いいえ、違います。"],
  ["ja.l1.u1.a.e8", "たなかさんは日本の方ですか。"],
  ["ja.l1.u2.5.e8", "これ、なに？"],
  ["ko.l1.u1.6.e6", "저는 학생입니다."],
  ["ko.l1.u1.6.e6.travel", "저는학생입니다"],
  ["ko.l1.u1.7.e2", "아니요, 학생 아니에요."],
  ["ko.l1.u1.7.e2", "아니요, 학생이 아닙니다."],
  ["ko.l1.u1.7.e5", "의사세요?"],
  ["ko.l1.u1.7.e5.travel", "혹시 의사 선생님이세요?"],
  ["ko.l1.u2.4.e9", "지금 역이에요."],
  ["ko.l1.u2.5.e9", "가방 속에 있어요."],
  ["ko.l1.u2.6.e8", "핸드폰 번호가 어떻게 되세요?"],
  ["ko.l1.u2.a.e19", "번호가 뭐예요?"],
  ["ko.l1.u2.6.e8", "전화번호 좀 알려 주세요."],
];

/** Quase certas: não podem ser aceitas. */
const REJECTED: [id: string, text: string, tag?: string][] = [
  ["ja.l1.u1.4.e7", "わたしわ田中です。", "particle.wa_ha"],
  ["ja.l1.u1.6.e3", "がくせいじゃない"],
  ["ja.l1.u1.6.e5", "いいえ、せんせいです。"],
  ["ja.l1.u1.6.e5", "ちがいます。"],
  ["ja.l1.u1.6.e5", "いいえ、せんせいないです。", "negation.janai"],
  ["ja.l1.u2.5.e8", "それはなんですか。", "demo.distance"],
  ["ja.l1.u2.5.e8.travel", "これ、なに？"],
  ["ja.l1.u2.6.e7", "ケーキをください。"],
  ["ja.l1.u2.7.e5", "三百"],
  ["ko.l1.u1.6.e6", "저는 학생이예요.", "copula.ieyo_yeyo"],
  ["ko.l1.u1.7.e2", "저는 학생이 아니에요."],
  ["ko.l1.u1.7.e2", "아뇨, 학생가 아니에요.", "particle.i_ga"],
  ["ko.l1.u1.7.e2", "아니요, 학생이 아니예요.", "copula.ieyo_yeyo"],
  ["ko.l1.u2.2.e6", "이거 뭐에요?", "copula.ieyo_yeyo"],
  ["ko.l1.u2.4.e6", "저기요, 화장실이 어디에요?", "copula.ieyo_yeyo"],
  ["ko.l1.u2.4.e9", "저는 역이 있어요.", "particle.e"],
  ["ko.l1.u2.7.e8", "5층예요.", "copula.ieyo_yeyo"],
];

describe("variantes de resposta", () => {
  it.each(PLAIN)("%s aceita sem observação: %s", (id, text) => {
    expect(grade(id, text)).toMatchObject({ correct: true, note: undefined });
  });
  it.each(NOTED)("%s aceita com observação: %s", (id, text) => {
    const r = grade(id, text);
    expect(r.correct).toBe(true);
    expect(r.note).toBeTruthy();
    expect(r.correctAnswer).toBeTruthy();
  });
  it.each(REJECTED)("%s não aceita: %s", (id, text, tag) => {
    const r = grade(id, text);
    expect(r.correct).toBe(false);
    if (tag) expect(r.errorTags).toContain(tag);
  });
  // O autocheck do conteúdo cobre `accepted` e `knownErrors`, mas não `unnatural`.
  it("toda resposta com observação recebe a observação escrita para ela", () => {
    const wrong: string[] = [];
    for (const ex of exercises.values()) {
      if (ex.variantOf || !("unnatural" in ex.answerKey)) continue;
      for (const u of ex.answerKey.unnatural ?? []) {
        for (const text of expandPattern(u.pattern)) if (grade(ex.id, text).note !== u.note["pt-BR"]) wrong.push(`${ex.id}: ${text}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});
