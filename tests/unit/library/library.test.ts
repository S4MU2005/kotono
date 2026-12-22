import { writeFileSync } from "node:fs";
import { romanize } from "es-hangul";
import { describe, expect, it } from "vitest";
import { courses } from "../../../content";
import { flatten, notTaught, rowHint, scriptGroups, SCRIPTS } from "@/modules/library/script-table";
import { answerRecall, recallRound, type RecallStatus } from "@/modules/library/recall";
import { strokePath, toPad } from "@/modules/library/strokes";
import { finalSound, FINALS, INITIALS, syllable, syllableReading, vowelPlace, VOWELS } from "@/modules/library/syllable";
import { csvRow, matchesSearch } from "@/modules/library/search";
import { findInSentence, isSentence, lessonSentences, lessonsTeaching, sentencesFor } from "@/modules/library/sentences";

const course = (lang: string) => courses.find((c) => c.language === lang)!;
const chars = (lang: string) => course(lang).items.filter((i) => i.kind === "kana" || i.kind === "jamo");

describe("tabelas de escrita", () => {
  it.each(["ja", "ko"] as const)("%s: cada caractere do conteúdo aparece exatamente uma vez, com lugar próprio", (lang) => {
    const groups = SCRIPTS[lang].flatMap((s) => scriptGroups(s, chars(lang)));
    expect(groups.map((g) => g.id)).not.toContain("other");
    const placed = groups.flatMap((g) => g.rows.flatMap((r) => r.cells.flatMap((c) => (c?.item ? [c.item.id] : []))));
    expect(placed).toHaveLength(chars(lang).length);
    expect(placed.sort()).toEqual(chars(lang).map((c) => c.id).sort());
  });

  it("や e わ têm as lacunas certas; ぢ fica na linha d", () => {
    const rows = scriptGroups("hiragana", chars("ja")).flatMap((g) => g.rows);
    const row = (id: string) => rows.find((r) => r.id === id)!.cells.map((c) => c?.char ?? "").join(",");
    expect(row("y")).toBe("や,,ゆ,,よ");
    expect(row("w")).toBe("わ,,,,を");
    expect(row("d")).toBe("だ,ぢ,づ,で,ど");
    expect(rows.every((r) => r.id.startsWith("small") || r.cells.length === 5)).toBe(true);
  });

  it("ヲ existe mas não está nas aulas: não é lacuna nem some", () => {
    expect(notTaught(scriptGroups("katakana", chars("ja")))).toEqual(["ヲ"]);
    expect(notTaught(scriptGroups("hiragana", chars("ja")))).toEqual([]);
    expect(notTaught(scriptGroups("hangul", chars("ko")))).toEqual([]);
  });

  it("caractere desconhecido vai para o grupo extra", () => {
    const groups = scriptGroups("hiragana", [{ text: "あ" }, { text: "ゑ" }, { text: "あ" }]);
    expect(flatten(groups).map((c) => c.text)).toEqual(["あ", "ゑ", "あ"]);
    expect(groups.at(-1)!.id).toBe("other");
  });

  it("leitura repetida ganha a linha como pista", () => {
    const groups = scriptGroups("hiragana", chars("ja"));
    const hint = (c: string) => rowHint(groups, chars("ja").find((x) => x.text === c)!);
    expect([hint("じ"), hint("ぢ"), hint("お"), hint("を"), hint("か")]).toEqual(["z", "d", "", "w", null]);
  });
});

describe("lembrar caracteres", () => {
  const c = (id: string, status: RecallStatus, opened = true) => ({ id, status, opened });
  const all = [c("n1", "new"), c("k", "known"), c("l1", "learning"), c("locked", "new", false), c("l2", "learning"), c("n2", "new")];

  it("aprendendo primeiro, depois novos de aula aberta; nunca dominados nem de aula fechada", () => {
    const ids = recallRound(all, "x").map((x) => x.id);
    expect(ids.slice(0, 2).sort()).toEqual(["l1", "l2"]);
    expect(ids.slice(2).sort()).toEqual(["n1", "n2"]);
    expect(recallRound(all, "x", 3)).toHaveLength(3);
  });

  it("'ainda não' volta para o fim da fila", () => {
    let s = { queue: ["a", "b"], done: 0, repeated: 0 };
    s = answerRecall(s, false);
    expect(s.queue).toEqual(["b", "a"]);
    s = answerRecall(answerRecall(s, true), true);
    expect(s).toEqual({ queue: [], done: 2, repeated: 1 });
    expect(answerRecall(s, true)).toBe(s);
  });
});

describe("traçado", () => {
  it("converte e limita à área", () => {
    const box = { left: 10, top: 20, width: 200, height: 200 };
    expect(toPad(110, 120, box)).toEqual([50, 50]);
    expect(toPad(-5, 900, box)).toEqual([0, 100]);
    expect(toPad(5, 5, { ...box, width: 0, height: 0 })).toEqual([0, 0]);
  });
  it("toque vira ponto; traço começa e termina onde a mão começou e terminou", () => {
    expect(strokePath([])).toBe("");
    expect(strokePath([[3, 4]])).toBe("M3 4l0.01 0");
    expect(strokePath([[0, 0], [10, 10], [20, 0]])).toBe("M0 0Q10 10 15 5L20 0");
  });
});

describe("montar sílabas", () => {
  it("toda combinação oferecida é um bloco real e diferente", () => {
    const blocks = INITIALS.flatMap((i) => VOWELS.flatMap((v) => ["", ...FINALS].map((f) => syllable(i, v, f))));
    expect(blocks.every((b) => /^[가-힣]$/.test(b))).toBe(true);
    expect(new Set(blocks).size).toBe(INITIALS.length * VOWELS.length * (FINALS.length + 1));
  });
  it("blocos conhecidos", () => {
    expect([syllable("ㅎ", "ㅏ", "ㄴ"), syllable("ㅎ", "ㅘ"), syllable("ㅇ", "ㅢ"), syllable("ㅇ", "ㅝ", "ㄹ")]).toEqual(["한", "화", "의", "월"]);
  });
  it("oferece todas as letras do curso", () => {
    expect([...INITIALS, ...VOWELS].sort()).toEqual(chars("ko").map((c) => c.text).sort());
  });
  it("lugar da vogal e som final batem com a romanização", () => {
    expect(["ㅏ", "ㅗ", "ㅢ"].map(vowelPlace)).toEqual(["right", "below", "around"]);
    for (const f of FINALS.filter((x) => x !== "ㅎ")) expect(syllableReading("ㅎ", "ㅘ", f), f).toBe(romanize(syllable("ㅎ", "ㅘ", f)));
    expect(syllableReading("ㅇ", "ㅏ", "ㅎ")).toBe("at");
    expect([syllableReading("ㅇ", "ㅏ"), finalSound("")]).toEqual(["a", null]);
  });
});

describe("busca e CSV", () => {
  it("ignora acentos latinos, mas não o dakuten", () => {
    expect(matchesSearch("ohayo", ["ohayō gozaimasu"])).toBe(true);
    expect(matchesSearch("OLA", ["olá"])).toBe(true);
    expect(matchesSearch("か", ["が"])).toBe(false);
    expect(matchesSearch("하", ["학생"])).toBe(false);
    expect(matchesSearch(" ", [undefined])).toBe(true);
  });
  it("escapa aspas e fórmulas", () => {
    expect(csvRow(['a"b', "=1+1", "すし"])).toBe('"a""b","\'=1+1","すし"');
  });
});

describe("frases com a palavra", () => {
  const hit = (id: string, sentence: string) => {
    const lang = id.slice(0, 2);
    const item = course(lang).items.find((i) => i.id === id)!;
    const at = findInSentence(item, sentence, new Set(course(lang).items.map((i) => i.text)));
    return at && sentence.slice(at.start, at.end);
  };

  it("coreano: palavra inteira com partícula, na forma certa", () => {
    expect(hit("ko.w.chaek", "책이 책상 위에 있어요.")).toBe("책");
    expect(hit("ko.w.chaeksang", "책이 책상 위에 있어요.")).toBe("책상");
    expect(hit("ko.w.brazil-saram", "저는 브라질 사람이에요.")).toBe("브라질 사람");
    expect(hit("ko.w.3", "삼 층에 있어요.")).toBe("삼");
    expect(hit("ko.w.an", "가방 안에 있어요.")).toBe("안");
  });

  it("coreano: não confunde pedaços", () => {
    expect(hit("ko.w.chaek", "책상이 있어요.")).toBeNull();
    expect(hit("ko.w.hanguk", "한국어 선생님이에요.")).toBeNull();
    expect(hit("ko.w.jeogi", "저기요, 교실이 어디예요?")).toBeNull();
    expect(hit("ko.w.jeo", "저기에 있어요.")).toBeNull();
    expect(hit("ko.w.hoesa", "회사원이에요.")).toBeNull();
    expect(hit("ko.w.5", "오이가 있어요.")).toBeNull();
    expect(hit("ko.w.2", "이 책이에요.")).toBeNull();
    expect(hit("ko.w.10", "십이 층이에요.")).toBeNull();
    expect(hit("ko.w.an", "안 가요.")).toBeNull();
    expect(hit("ko.w.wi", "가위가 있어요.")).toBeNull();
  });

  it("japonês: bloco inteiro, com partícula ou です", () => {
    expect(hit("ja.w.gakusei", "がくせいじゃないです。")).toBe("がくせい");
    expect(hit("ja.w.mizu", "ラーメンと みずを おねがいします。")).toBe("みず");
    expect(hit("ja.w.jin", "ブラジルじんです。")).toBe("じん");
    expect(hit("ja.w.en", "さんびゃくえんです。")).toBe("えん");
    expect(hit("ja.p.onegaishimasu", "ホットを おねがいします。")).toBe("を おねがいします");
  });

  it("japonês: não confunde pedaços", () => {
    expect(hit("ja.w.2", "こんにちは。")).toBeNull();
    expect(hit("ja.w.3", "マリアさんは がくせいですか。")).toBeNull();
    expect(hit("ja.w.3", "さんびゃくえんです。")).toBeNull();
    expect(hit("ja.w.10", "じゅうに です。")).toBeNull();
    expect(hit("ja.w.nihon", "にほんごの せんせいです。")).toBeNull();
    expect(hit("ja.w.en", "こうえんです。")).toBeNull();
    expect(hit("ja.w.jin", "しゅじんです。")).toBeNull();
    expect(hit("ja.p.onegaishimasu", "よろしくおねがいします。")).toBeNull();
    expect(hit("ja.p.hai", "はいしゃです。")).toBeNull();
  });

  it("listas e comparações não são frases", () => {
    for (const s of ["불 / 풀 / 뿔", "한국어 → [한구거]", "が・じ・ば・ぱ", "ケーキ"]) expect(isSentence(s), s).toBe(false);
  });

  it("mapa completo de itens e frases (revisado à mão)", () => {
    const lines: string[] = [];
    for (const c of courses) {
      const lessons = c.units.flatMap((u) => u.lessons);
      const pool = lessons.flatMap(lessonSentences);
      const words = new Set(c.items.map((i) => i.text));
      for (const item of c.items) {
        const found = sentencesFor(item, pool, words);
        for (const s of found) lines.push(`${item.id} ${item.text} :: ${s.text.slice(0, s.start)}{${s.text.slice(s.start, s.end)}}${s.text.slice(s.end)}`);
        expect(lessonsTeaching(item.id, lessons), item.id).toHaveLength(1);
      }
    }
    if (process.env.SENTENCE_MAP) writeFileSync(process.env.SENTENCE_MAP, lines.join("\n"));
    expect(lines).toMatchSnapshot();
  });
});
