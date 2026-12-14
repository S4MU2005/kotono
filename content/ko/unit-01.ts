/**
 * Coreano — Nível 1, Unidade 1: "Prazer!" (처음 뵙겠습니다)
 * Ver docs/KOREAN_CURRICULUM.md. STATUS: não revisado por falante nativo (reviewedBy: null).
 */
import type { Course } from "../../src/modules/content/schema";
import { L, char, grammar, phrase, word } from "../helpers";

const j = (id: string, text: string, roman: string, mnemonic?: string) => char("ko", `ko.jamo.${id}`, text, roman, mnemonic);

const items = [
  // 1.1 vogais básicas
  j("a", "ㅏ", "a", "Um poste com um galho para fora (à direita): a."),
  j("eo", "ㅓ", "eo", "O galho aponta para dentro (à esquerda): eo, um \"ó\" sem arredondar os lábios."),
  j("o", "ㅗ", "o", "Traço para cima, sobre o chão: o, com lábios arredondados."),
  j("u", "ㅜ", "u", "Traço para baixo, sob o teto: u."),
  j("eu", "ㅡ", "eu", "Uma linha reta, como a boca esticada: eu (um u sem arredondar)."),
  j("i", "ㅣ", "i", "Uma pessoa em pé: i."),
  j("ieung", "ㅇ", "mudo (ng no final)", "No início da sílaba é mudo, só segura a vogal. No final soa ng."),
  // 1.2 consoantes básicas
  j("g", "ㄱ", "g", "Uma arma (gun) vista de lado: g."),
  j("n", "ㄴ", "n", "Um nariz (nose) de perfil: n."),
  j("d", "ㄷ", "d", "Uma porta (door) aberta: d."),
  j("r", "ㄹ", "r", "Uma estrada sinuosa (road): r entre vogais, l no final."),
  j("m", "ㅁ", "m", "Uma boca (mouth) fechada: m."),
  j("b", "ㅂ", "b", "Um balde (bucket): b."),
  j("s", "ㅅ", "s", "Um telhado ou as pernas de alguém de pé: s."),
  j("j", "ㅈ", "j", "Uma jarra com tampa: j."),
  j("h", "ㅎ", "h", "Uma pessoa de chapéu (hat): h."),
  // 1.3 vogais compostas
  j("ya", "ㅑ", "ya", "ㅏ com um galho a mais: ya."),
  j("yeo", "ㅕ", "yeo", "ㅓ com um galho a mais: yeo."),
  j("yo", "ㅛ", "yo", "ㅗ com dois traços: yo."),
  j("yu", "ㅠ", "yu", "ㅜ com dois traços: yu."),
  j("ae", "ㅐ", "ae", "ㅏ + ㅣ: ae, como o é de \"pé\"."),
  j("e", "ㅔ", "e", "ㅓ + ㅣ: e. Hoje soa quase igual a ㅐ."),
  j("wa", "ㅘ", "wa", "ㅗ + ㅏ: wa."),
  j("wo", "ㅝ", "wo", "ㅜ + ㅓ: wo."),
  j("ui", "ㅢ", "ui", "ㅡ + ㅣ: ui."),
  // 1.4 aspiradas e tensas
  j("k", "ㅋ", "k", "ㄱ com um traço a mais = com um sopro de ar: k."),
  j("t", "ㅌ", "t", "ㄷ com um traço a mais = aspirado: t."),
  j("p", "ㅍ", "p", "Aspirado: p, com sopro."),
  j("ch", "ㅊ", "ch", "ㅈ com um traço em cima = aspirado: ch."),
  j("kk", "ㄲ", "kk", "ㄱ dobrado = tenso, sem ar: kk."),
  j("tt", "ㄸ", "tt", "ㄷ dobrado = tenso: tt."),
  j("pp", "ㅃ", "pp", "ㅂ dobrado = tenso: pp."),
  j("ss", "ㅆ", "ss", "ㅅ dobrado = tenso: ss."),
  j("jj", "ㅉ", "jj", "ㅈ dobrado = tenso: jj."),

  // Palavras e frases
  word("ko", "ko.w.ai", "아이", "criança", { romanization: "ai" }),
  word("ko", "ko.w.oi", "오이", "pepino", { romanization: "oi" }),
  word("ko", "ko.w.namu", "나무", "árvore", { romanization: "namu" }),
  word("ko", "ko.w.bada", "바다", "mar", { romanization: "bada" }),
  word("ko", "ko.w.moja", "모자", "chapéu, boné", { romanization: "moja" }),
  word("ko", "ko.w.hama", "하마", "hipopótamo", { romanization: "hama" }),
  word("ko", "ko.w.uyu", "우유", "leite", { romanization: "uyu" }),
  phrase("ko", "ko.p.annyeong", "안녕하세요", "olá (educado)", { romanization: "annyeonghaseyo", register: "polite" }),
  phrase("ko", "ko.p.gamsa", "감사합니다", "obrigado(a) (formal)", { romanization: "gamsahamnida", register: "formal" }),
  phrase("ko", "ko.p.ne", "네", "sim", { romanization: "ne" }),
  phrase("ko", "ko.p.aniyo", "아니요", "não", { romanization: "aniyo" }),
  phrase("ko", "ko.p.joesong", "죄송합니다", "desculpe (formal)", { romanization: "joesonghamnida", register: "formal" }),
  word("ko", "ko.w.bul", "불", "fogo", { romanization: "bul" }),
  word("ko", "ko.w.pul", "풀", "grama; cola", { romanization: "pul" }),
  word("ko", "ko.w.ppul", "뿔", "chifre", { romanization: "ppul" }),
  word("ko", "ko.w.dal", "달", "lua", { romanization: "dal" }),
  word("ko", "ko.w.ttal", "딸", "filha", { romanization: "ttal" }),
  grammar("ko", "ko.g.batchim", "받침", "consoante final da sílaba (7 sons representativos)"),
  grammar("ko", "ko.g.yeoneum", "연음", "ligação: o 받침 passa para a vogal seguinte"),
  word("ko", "ko.w.hanguk", "한국", "Coreia", { romanization: "hanguk" }),
  word("ko", "ko.w.haksaeng", "학생", "estudante", { romanization: "haksaeng" }),
  word("ko", "ko.w.chaek", "책", "livro", { romanization: "chaek" }),
  word("ko", "ko.w.hangugeo", "한국어", "língua coreana", { reading: "한구거", romanization: "hangugeo" }),
  word("ko", "ko.w.seonsaengnim", "선생님", "professor(a) (respeitoso)", { romanization: "seonsaengnim", register: "honorific" }),
  word("ko", "ko.w.jeo", "저", "eu (humilde, educado)", { romanization: "jeo", register: "polite" }),
  word("ko", "ko.w.brazil-saram", "브라질 사람", "brasileiro(a)", { romanization: "beurajil saram" }),
  word("ko", "ko.w.hoesawon", "회사원", "funcionário(a) de empresa", { romanization: "hoesawon" }),
  word("ko", "ko.w.uisa", "의사", "médico(a)", { romanization: "uisa" }),
  word("ko", "ko.w.ireum", "이름", "nome", { romanization: "ireum" }),
  grammar("ko", "ko.g.eun-neun", "은/는", "partícula de tópico (은 após 받침, 는 sem)"),
  grammar("ko", "ko.g.ieyo-yeyo", "이에요/예요", "ser (이에요 após 받침, 예요 sem)"),
  grammar("ko", "ko.g.anieyo", "이/가 아니에요", "não ser"),
  phrase("ko", "ko.p.mwoyeyo", "뭐예요?", "o que é?", { romanization: "mwoyeyo", register: "polite" }),
];

export const koreanUnit1: Course = {
  language: "ko",
  version: 1,
  level: { id: "ko.l1", position: 1, title: L("Primeiros passos"), canDo: L("Ler Hangul e se apresentar em situações simples.") },
  items,
  units: [
    {
      id: "ko.l1.u1",
      position: 1,
      title: L("Prazer! (처음 뵙겠습니다)"),
      canDo: L("Ler qualquer sílaba básica de Hangul, cumprimentar e se apresentar em 해요체."),
      theme: "apresentacao",
      lessons: [
        // ───────────────────────────── 1.1
        {
          id: "ko.l1.u1.1",
          position: 1,
          title: L("Vogais básicas"),
          canDo: L("Ler e pronunciar as seis vogais básicas."),
          prerequisites: [],
          blocks: [
            {
              kind: "culture",
              title: L("O Hangul foi inventado"),
              text: L("O Hangul foi criado em 1443 pelo rei Sejong para ser fácil de aprender. As letras (jamo) se juntam em blocos de sílaba. Uma sílaba nunca começa com vogal escrita sozinha: usa-se o ㅇ, que é mudo no início."),
            },
            { kind: "character_intro", itemIds: ["ko.jamo.a", "ko.jamo.eo", "ko.jamo.o", "ko.jamo.u", "ko.jamo.eu", "ko.jamo.i", "ko.jamo.ieung"] },
            {
              kind: "grammar",
              title: L("ㅓ e ㅡ: os dois sons novos"),
              explanation: L("ㅓ (eo) é um \"ó\" bem aberto, mas com os lábios relaxados, sem arredondar. ㅗ (o) é com os lábios arredondados. ㅡ (eu) é um \"u\" com os lábios esticados, como num sorriso; não existe em português."),
              examples: [
                { text: "어 / 오", translation: L("eo / o") },
                { text: "으 / 우", translation: L("eu / u") },
              ],
            },
            { kind: "vocab_intro", itemIds: ["ko.w.ai", "ko.w.oi"] },
            { kind: "exercises", exerciseIds: ["ko.l1.u1.1.e1", "ko.l1.u1.1.e2", "ko.l1.u1.1.e3", "ko.l1.u1.1.e4", "ko.l1.u1.1.e5", "ko.l1.u1.1.e6"] },
            { kind: "shadowing", lines: [{ speaker: "", text: "아 어 오 우 으 이", romanization: "a eo o u eu i", translation: L("as seis vogais") }] },
            { kind: "summary", recap: L("Seis vogais e o ㅇ mudo. Traço vertical: vogal ao lado (아, 어, 이). Traço horizontal: vogal embaixo (오, 우, 으)."), itemIds: ["ko.jamo.a", "ko.jamo.eo", "ko.jamo.o", "ko.jamo.u", "ko.jamo.eu", "ko.jamo.i"] },
          ],
          exercises: [
            {
              id: "ko.l1.u1.1.e1", type: "character_recognition", lang: "ko", prompt: L("Como se lê?"),
              targets: [{ itemId: "ko.jamo.eo", facet: "reading" }],
              payload: { char: "어", options: [{ id: "eo", text: "eo" }, { id: "a", text: "a" }, { id: "o", text: "o" }] },
              answerKey: { correct: "eo", explanation: L("어: o galho aponta para dentro (esquerda) = eo."), byOption: { a: L("아 tem o galho para fora, à direita."), o: L("오 tem o traço para cima, sobre a linha.") } },
            },
            {
              id: "ko.l1.u1.1.e2", type: "character_recognition", lang: "ko", prompt: L("Como se lê?"),
              targets: [{ itemId: "ko.jamo.eu", facet: "reading" }],
              payload: { char: "으", options: [{ id: "eu", text: "eu" }, { id: "u", text: "u" }, { id: "i", text: "i" }] },
              answerKey: { correct: "eu", explanation: L("으 é só a linha horizontal: eu, com os lábios esticados."), byOption: { u: L("우 tem o traço para baixo.") } },
            },
            {
              id: "ko.l1.u1.1.e3", type: "audio_to_text", lang: "ko", prompt: L("Ouça e escolha."),
              targets: [{ itemId: "ko.jamo.o", facet: "listening" }],
              payload: { audioText: "오", options: [{ id: "o", text: "오" }, { id: "eo", text: "어" }, { id: "u", text: "우" }] },
              answerKey: { correct: "o", explanation: L("오 (o), com os lábios arredondados."), byOption: { eo: L("어 é mais aberto e sem arredondar os lábios.") } },
            },
            {
              id: "ko.l1.u1.1.e4", type: "match_pairs", lang: "ko", prompt: L("Associe a sílaba ao som."),
              targets: ["a", "eo", "u", "i"].map((x) => ({ itemId: `ko.jamo.${x}`, facet: "reading" as const })),
              payload: {
                left: ["아", "어", "우", "이"].map((t, i) => ({ id: `l${i}`, text: t, lang: "ko" as const })),
                right: ["a", "eo", "u", "i"].map((t, i) => ({ id: `r${i}`, text: t, lang: "pt-BR" as const })),
              },
              answerKey: { pairs: { l0: "r0", l1: "r1", l2: "r2", l3: "r3" }, explanation: L("아 a · 어 eo · 우 u · 이 i.") },
            },
            {
              id: "ko.l1.u1.1.e5", type: "multiple_choice", lang: "ko", prompt: L("O que significa?"),
              targets: [{ itemId: "ko.w.ai", facet: "meaning_recognition" }],
              payload: { question: "아이", questionLang: "ko", options: [{ id: "a", text: "criança" }, { id: "b", text: "pepino" }] },
              answerKey: { correct: "a", explanation: L("아이 (ai) = criança."), byOption: { b: L("Pepino é 오이.") } },
            },
            {
              id: "ko.l1.u1.1.e6", type: "dictation", lang: "ko", prompt: L("Escreva o que ouvir."),
              targets: [{ itemId: "ko.w.oi", facet: "writing" }],
              payload: { audioText: "오이" },
              answerKey: { accepted: ["오이"], model: "오이", explanation: L("오이 (oi) = pepino. Cada sílaba começa com ㅇ mudo.") },
            },
          ],
        },
        // ───────────────────────────── 1.2
        {
          id: "ko.l1.u1.2",
          position: 2,
          title: L("Consoantes básicas"),
          canDo: L("Montar e ler sílabas consoante + vogal."),
          prerequisites: ["ko.l1.u1.1"],
          blocks: [
            { kind: "character_intro", itemIds: ["ko.jamo.g", "ko.jamo.n", "ko.jamo.d", "ko.jamo.r", "ko.jamo.m", "ko.jamo.b", "ko.jamo.s", "ko.jamo.j", "ko.jamo.h"] },
            {
              kind: "grammar",
              title: L("Montando o bloco"),
              structure: "consoante + vogal",
              explanation: L("Vogal vertical (ㅏ ㅓ ㅣ) vai à direita da consoante: 나. Vogal horizontal (ㅗ ㅜ ㅡ) vai embaixo: 노. Atenção: 디 se lê di, nunca \"dji\"."),
              examples: [
                { text: "나 / 노", translation: L("na / no") },
                { text: "바다", translation: L("mar (ba-da)") },
              ],
            },
            { kind: "vocab_intro", itemIds: ["ko.w.namu", "ko.w.bada", "ko.w.moja", "ko.w.hama"] },
            { kind: "exercises", exerciseIds: ["ko.l1.u1.2.e1", "ko.l1.u1.2.e2", "ko.l1.u1.2.e3", "ko.l1.u1.2.e4", "ko.l1.u1.2.e5", "ko.l1.u1.2.e6"] },
            { kind: "summary", recap: L("Com 9 consoantes e 6 vogais você já lê dezenas de sílabas."), itemIds: ["ko.w.namu", "ko.w.bada", "ko.w.moja", "ko.w.hama"] },
          ],
          exercises: [
            {
              id: "ko.l1.u1.2.e1", type: "character_recognition", lang: "ko", prompt: L("Como se lê?"),
              targets: [{ itemId: "ko.jamo.r", facet: "reading" }],
              payload: { char: "라", options: [{ id: "ra", text: "ra" }, { id: "da", text: "da" }, { id: "na", text: "na" }] },
              answerKey: { correct: "ra", explanation: L("ㄹ + ㅏ = 라 (ra), com o r de \"caro\".") },
            },
            {
              id: "ko.l1.u1.2.e2", type: "character_recognition", lang: "ko", prompt: L("Como se lê?"),
              targets: [{ itemId: "ko.jamo.j", facet: "reading" }],
              payload: { char: "주", options: [{ id: "ju", text: "ju" }, { id: "su", text: "su" }, { id: "jo", text: "jo" }] },
              answerKey: { correct: "ju", explanation: L("ㅈ + ㅜ = 주 (ju)."), byOption: { jo: L("조 teria o traço para cima.") } },
            },
            {
              id: "ko.l1.u1.2.e3", type: "multiple_choice", lang: "ko", prompt: L("O que significa?"),
              targets: [{ itemId: "ko.w.bada", facet: "meaning_recognition" }],
              payload: { question: "바다", questionLang: "ko", options: [{ id: "a", text: "mar" }, { id: "b", text: "árvore" }, { id: "c", text: "chapéu" }] },
              answerKey: { correct: "a", explanation: L("바다 (bada) = mar."), byOption: { b: L("Árvore é 나무."), c: L("Chapéu é 모자.") } },
            },
            {
              id: "ko.l1.u1.2.e4", type: "audio_to_text", lang: "ko", prompt: L("Ouça e escolha."),
              targets: [{ itemId: "ko.w.namu", facet: "listening" }],
              payload: { audioText: "나무", options: [{ id: "a", text: "나무" }, { id: "b", text: "너무" }, { id: "c", text: "하마" }] },
              answerKey: { correct: "a", explanation: L("나무 (namu) = árvore. 너무 (neomu) é outra palavra: \"demais\"."), byOption: { b: L("너무 tem ㅓ (eo), mais aberto.") } },
            },
            {
              id: "ko.l1.u1.2.e5", type: "dictation", lang: "ko", prompt: L("Escreva o que ouvir."),
              targets: [{ itemId: "ko.w.moja", facet: "writing" }],
              payload: { audioText: "모자" },
              answerKey: { accepted: ["모자"], model: "모자", explanation: L("모자 (moja) = chapéu.") },
            },
            {
              id: "ko.l1.u1.2.e6", type: "multiple_choice", lang: "ko", prompt: L("Como se diz \"hipopótamo\"?"),
              targets: [{ itemId: "ko.w.hama", facet: "meaning_recall" }],
              payload: { question: "hipopótamo", questionLang: "pt-BR", options: [{ id: "a", text: "하마" }, { id: "b", text: "바다" }, { id: "c", text: "나무" }] },
              answerKey: { correct: "a", explanation: L("하마 (hama) = hipopótamo.") },
            },
          ],
        },
        // ───────────────────────────── 1.3
        {
          id: "ko.l1.u1.3",
          position: 3,
          title: L("Vogais compostas e cumprimentos"),
          canDo: L("Cumprimentar, agradecer e pedir desculpas."),
          prerequisites: ["ko.l1.u1.2"],
          blocks: [
            { kind: "character_intro", itemIds: ["ko.jamo.ya", "ko.jamo.yeo", "ko.jamo.yo", "ko.jamo.yu", "ko.jamo.ae", "ko.jamo.e", "ko.jamo.wa", "ko.jamo.wo", "ko.jamo.ui"] },
            { kind: "vocab_intro", itemIds: ["ko.w.uyu", "ko.p.annyeong", "ko.p.gamsa", "ko.p.ne", "ko.p.aniyo", "ko.p.joesong"] },
            {
              kind: "grammar",
              title: L("Níveis de formalidade"),
              explanation: L("감사합니다 e 죄송합니다 terminam em -ㅂ니다, o estilo formal (합쇼체), usado com desconhecidos e em público. 안녕하세요 é o estilo educado do dia a dia (해요체). As consoantes finais dessas expressões você entende na aula 1.5; por ora, aprenda-as como blocos."),
              examples: [
                { text: "안녕하세요.", translation: L("Olá."), register: "polite" },
                { text: "감사합니다.", translation: L("Obrigado(a)."), register: "formal" },
              ],
            },
            { kind: "exercises", exerciseIds: ["ko.l1.u1.3.e1", "ko.l1.u1.3.e2", "ko.l1.u1.3.e3", "ko.l1.u1.3.e4", "ko.l1.u1.3.e5", "ko.l1.u1.3.e6"] },
            { kind: "shadowing", lines: [{ speaker: "", text: "안녕하세요. 감사합니다.", romanization: "annyeonghaseyo. gamsahamnida.", translation: L("Olá. Obrigado(a).") }] },
            { kind: "summary", recap: L("Traço a mais = som com y (ㅑ ㅕ ㅛ ㅠ). ㅐ e ㅔ hoje soam quase iguais."), itemIds: ["ko.p.annyeong", "ko.p.gamsa", "ko.p.ne", "ko.p.aniyo", "ko.p.joesong"] },
          ],
          exercises: [
            {
              id: "ko.l1.u1.3.e1", type: "character_recognition", lang: "ko", prompt: L("Como se lê?"),
              targets: [{ itemId: "ko.jamo.yu", facet: "reading" }],
              payload: { char: "유", options: [{ id: "yu", text: "yu" }, { id: "yo", text: "yo" }, { id: "u", text: "u" }] },
              answerKey: { correct: "yu", explanation: L("ㅠ: dois traços para baixo = yu."), byOption: { yo: L("요 tem os traços para cima.") } },
            },
            {
              id: "ko.l1.u1.3.e2", type: "multiple_choice", lang: "ko", prompt: L("Você esbarra em alguém na rua. O que diz?"),
              targets: [{ itemId: "ko.p.joesong", facet: "usage" }],
              payload: { question: "Desculpe!", questionLang: "pt-BR", options: [{ id: "a", text: "죄송합니다" }, { id: "b", text: "감사합니다" }, { id: "c", text: "안녕하세요" }] },
              answerKey: { correct: "a", explanation: L("죄송합니다 = desculpe, formal."), byOption: { b: L("감사합니다 é obrigado.") } },
            },
            // Variantes por trilha (mesmo alvo, outro contexto). Ver docs/STRATEGY_REVISION.md §4.1.
            {
              id: "ko.l1.u1.3.e2.travel", variantOf: "ko.l1.u1.3.e2", track: "travel", type: "multiple_choice", lang: "ko",
              prompt: L("No metrô lotado de Seul, você pisa no pé de alguém. O que diz?"),
              targets: [{ itemId: "ko.p.joesong", facet: "usage" }],
              payload: { question: "Desculpe!", questionLang: "pt-BR", options: [{ id: "a", text: "죄송합니다" }, { id: "b", text: "감사합니다" }, { id: "c", text: "안녕하세요" }] },
              answerKey: { correct: "a", explanation: L("Com desconhecidos, peça desculpas na forma formal: 죄송합니다."), byOption: { b: L("감사합니다 é obrigado."), c: L("안녕하세요 é olá.") } },
            },
            {
              id: "ko.l1.u1.3.e2.study", variantOf: "ko.l1.u1.3.e2", track: "study", type: "multiple_choice", lang: "ko",
              prompt: L("Você chega atrasado à aula e a professora para de falar. O que diz?"),
              targets: [{ itemId: "ko.p.joesong", facet: "usage" }],
              payload: { question: "Desculpe!", questionLang: "pt-BR", options: [{ id: "a", text: "죄송합니다" }, { id: "b", text: "감사합니다" }, { id: "c", text: "안녕하세요" }] },
              answerKey: { correct: "a", explanation: L("Com professores, desculpas na forma formal: 죄송합니다."), byOption: { b: L("감사합니다 é obrigado."), c: L("안녕하세요 cumprimenta, mas não pede desculpas pelo atraso.") } },
            },
            {
              id: "ko.l1.u1.3.e3", type: "audio_to_text", lang: "ko", prompt: L("Ouça e escolha."),
              targets: [{ itemId: "ko.p.gamsa", facet: "listening" }],
              payload: { audioText: "감사합니다", options: [{ id: "a", text: "감사합니다" }, { id: "b", text: "죄송합니다" }, { id: "c", text: "아니요" }] },
              answerKey: { correct: "a", explanation: L("감사합니다 = obrigado(a). Note: o ㅂ antes de ㄴ soa m: gam-sa-ham-ni-da.") },
            },
            {
              id: "ko.l1.u1.3.e4", type: "match_pairs", lang: "ko", prompt: L("Associe."),
              targets: ["annyeong", "ne", "aniyo", "gamsa"].map((x) => ({ itemId: `ko.p.${x}`, facet: "meaning_recognition" as const })),
              payload: {
                left: ["안녕하세요", "네", "아니요", "감사합니다"].map((t, i) => ({ id: `l${i}`, text: t, lang: "ko" as const })),
                right: ["olá", "sim", "não", "obrigado(a)"].map((t, i) => ({ id: `r${i}`, text: t, lang: "pt-BR" as const })),
              },
              answerKey: { pairs: { l0: "r0", l1: "r1", l2: "r2", l3: "r3" }, explanation: L("Cuidado: 네 (ne) é \"sim\", não \"não\".") },
            },
            {
              id: "ko.l1.u1.3.e5", type: "dictation", lang: "ko", prompt: L("Escreva o que ouvir."),
              targets: [{ itemId: "ko.w.uyu", facet: "writing" }],
              payload: { audioText: "우유" },
              answerKey: { accepted: ["우유"], model: "우유", explanation: L("우유 (uyu) = leite.") },
            },
            {
              id: "ko.l1.u1.3.e6", type: "multiple_choice", lang: "ko", prompt: L("Alguém pergunta se você quer café. Você quer. O que responde?"),
              targets: [{ itemId: "ko.p.ne", facet: "usage" }],
              payload: { question: "Sim!", questionLang: "pt-BR", options: [{ id: "a", text: "네" }, { id: "b", text: "아니요" }] },
              answerKey: { correct: "a", explanation: L("네 = sim. Soa como \"nê\", e por isso confunde quem fala português."), byOption: { b: L("아니요 = não.") } },
            },
          ],
        },
        // ───────────────────────────── 1.4
        {
          id: "ko.l1.u1.4",
          position: 4,
          title: L("Consoantes aspiradas e tensas"),
          canDo: L("Distinguir as três séries de consoantes."),
          prerequisites: ["ko.l1.u1.3"],
          blocks: [
            { kind: "character_intro", itemIds: ["ko.jamo.k", "ko.jamo.t", "ko.jamo.p", "ko.jamo.ch"] },
            { kind: "character_intro", itemIds: ["ko.jamo.kk", "ko.jamo.tt", "ko.jamo.pp", "ko.jamo.ss", "ko.jamo.jj"] },
            {
              kind: "grammar",
              title: L("Três séries: simples, aspirada, tensa"),
              explanation: L("Simples (ㅂ): som leve. Aspirada (ㅍ): com um sopro forte de ar, ponha a mão na frente da boca e sinta. Tensa (ㅃ): sem ar, com a garganta tensa, como um p seco. Nestas palavras de exemplo, o ㄹ final soa l; o 받침 é o tema da próxima aula."),
              examples: [
                { text: "불 / 풀 / 뿔", translation: L("fogo / grama / chifre") },
                { text: "달 / 딸", translation: L("lua / filha") },
              ],
            },
            { kind: "vocab_intro", itemIds: ["ko.w.bul", "ko.w.pul", "ko.w.ppul", "ko.w.dal", "ko.w.ttal"] },
            { kind: "exercises", exerciseIds: ["ko.l1.u1.4.e1", "ko.l1.u1.4.e2", "ko.l1.u1.4.e3", "ko.l1.u1.4.e4", "ko.l1.u1.4.e5"] },
            { kind: "shadowing", lines: [{ speaker: "", text: "불 풀 뿔", romanization: "bul pul ppul", translation: L("fogo, grama, chifre") }] },
            { kind: "summary", recap: L("Traço a mais = sopro (aspirada). Letra dobrada = tensa. Treine com a mão na frente da boca."), itemIds: ["ko.w.bul", "ko.w.pul", "ko.w.ppul", "ko.w.dal", "ko.w.ttal"] },
          ],
          exercises: [
            {
              id: "ko.l1.u1.4.e1", type: "audio_to_text", lang: "ko", prompt: L("Ouça com atenção ao sopro. Qual foi?"),
              targets: [{ itemId: "ko.w.pul", facet: "listening" }],
              payload: { audioText: "풀", options: [{ id: "a", text: "불" }, { id: "b", text: "풀" }, { id: "c", text: "뿔" }] },
              answerKey: { correct: "b", explanation: L("풀 (pul) tem o sopro forte da aspirada ㅍ.") },
            },
            {
              id: "ko.l1.u1.4.e2", type: "audio_to_text", lang: "ko", prompt: L("Qual foi?"),
              targets: [{ itemId: "ko.w.ttal", facet: "listening" }],
              payload: { audioText: "딸", options: [{ id: "a", text: "달" }, { id: "b", text: "탈" }, { id: "c", text: "딸" }] },
              answerKey: { correct: "c", explanation: L("딸 (ttal): tenso, seco, sem ar.") },
            },
            {
              id: "ko.l1.u1.4.e3", type: "multiple_choice", lang: "ko", prompt: L("O que significa?"),
              targets: [{ itemId: "ko.w.dal", facet: "meaning_recognition" }],
              payload: { question: "달", questionLang: "ko", options: [{ id: "a", text: "lua" }, { id: "b", text: "filha" }, { id: "c", text: "fogo" }] },
              answerKey: { correct: "a", explanation: L("달 (dal) = lua."), byOption: { b: L("Filha é 딸, com consoante tensa.") } },
            },
            {
              id: "ko.l1.u1.4.e4", type: "character_recognition", lang: "ko", prompt: L("Que tipo de consoante é?"),
              targets: [{ itemId: "ko.jamo.ch", facet: "reading" }],
              payload: { char: "ㅊ", options: [{ id: "asp", text: "aspirada (ch)" }, { id: "tense", text: "tensa (jj)" }, { id: "plain", text: "simples (j)" }] },
              answerKey: { correct: "asp", explanation: L("ㅊ é ㅈ com um traço a mais em cima: aspirada.") },
            },
            {
              id: "ko.l1.u1.4.e5", type: "match_pairs", lang: "ko", prompt: L("Associe."),
              targets: [{ itemId: "ko.w.bul", facet: "meaning_recognition" }, { itemId: "ko.w.pul", facet: "meaning_recognition" }, { itemId: "ko.w.ppul", facet: "meaning_recognition" }],
              payload: {
                left: ["불", "풀", "뿔"].map((t, i) => ({ id: `l${i}`, text: t, lang: "ko" as const })),
                right: ["fogo", "grama", "chifre"].map((t, i) => ({ id: `r${i}`, text: t, lang: "pt-BR" as const })),
              },
              answerKey: { pairs: { l0: "r0", l1: "r1", l2: "r2" }, explanation: L("Só a consoante inicial muda o sentido.") },
            },
          ],
        },
        // ───────────────────────────── 1.5
        {
          id: "ko.l1.u1.5",
          position: 5,
          title: L("받침 e ligação (연음)"),
          canDo: L("Ler palavras com consoante final, sem acrescentar vogal."),
          prerequisites: ["ko.l1.u1.4"],
          blocks: [
            {
              kind: "grammar",
              title: L("받침: a consoante de baixo"),
              structure: "consoante + vogal + 받침",
              explanation: L("Uma consoante embaixo do bloco é o 받침. No final da sílaba só existem 7 sons: k, n, t, l, m, p, ng. O som não se solta: 책 é \"tchék\", nunca \"tchéki\". No fim da sílaba, ㅇ soa ng."),
              examples: [
                { text: "책", translation: L("livro (chaek)") },
                { text: "학생", translation: L("estudante (hak-saeng)") },
              ],
              contrast: L("Erro típico de quem fala português: acrescentar uma vogal depois do 받침."),
            },
            {
              kind: "grammar",
              title: L("연음: ligação"),
              explanation: L("Quando o 받침 vem antes de uma sílaba que começa com ㅇ, ele \"escorrega\" para ela: 한국어 se escreve han-guk-eo, mas se pronuncia 한구거 (han-gu-geo)."),
              examples: [{ text: "한국어 → [한구거]", translation: L("língua coreana") }],
            },
            { kind: "vocab_intro", itemIds: ["ko.w.hanguk", "ko.w.haksaeng", "ko.w.chaek", "ko.w.hangugeo", "ko.w.seonsaengnim"] },
            { kind: "exercises", exerciseIds: ["ko.l1.u1.5.e1", "ko.l1.u1.5.e2", "ko.l1.u1.5.e3", "ko.l1.u1.5.e4", "ko.l1.u1.5.e5", "ko.l1.u1.5.e6"] },
            { kind: "shadowing", lines: [{ speaker: "", text: "한국어 선생님", romanization: "hangugeo seonsaengnim", translation: L("professor(a) de coreano") }] },
            { kind: "summary", recap: L("받침 não ganha vogal. Antes de ㅇ, ele se liga à sílaba seguinte."), itemIds: ["ko.g.batchim", "ko.g.yeoneum", "ko.w.haksaeng", "ko.w.hangugeo"] },
          ],
          exercises: [
            {
              id: "ko.l1.u1.5.e1", type: "multiple_choice", lang: "ko", prompt: L("Como se pronuncia?"),
              targets: [{ itemId: "ko.g.yeoneum", facet: "meaning_recognition" }, { itemId: "ko.w.hangugeo", facet: "reading" }],
              payload: { question: "한국어", questionLang: "ko", options: [{ id: "a", text: "[한구거] han-gu-geo" }, { id: "b", text: "[한국어] han-guk-eo" }, { id: "c", text: "[한구고] han-gu-go" }] },
              answerKey: { correct: "a", explanation: L("O ㄱ final de 국 passa para o 어: 한구거."), byOption: { b: L("Assim se escreve, mas o 받침 se liga ao ㅇ seguinte.") } },
            },
            {
              id: "ko.l1.u1.5.e2", type: "audio_to_text", lang: "ko", prompt: L("Ouça e escolha."),
              targets: [{ itemId: "ko.w.chaek", facet: "listening" }],
              payload: { audioText: "책", options: [{ id: "a", text: "책" }, { id: "b", text: "채" }, { id: "c", text: "착" }] },
              answerKey: { correct: "a", explanation: L("책 (chaek): o k final não se solta."), byOption: { b: L("채 não tem o 받침 ㄱ.") } },
            },
            {
              id: "ko.l1.u1.5.e3", type: "dictation", lang: "ko", prompt: L("Escreva o que ouvir."),
              targets: [{ itemId: "ko.w.haksaeng", facet: "writing" }],
              payload: { audioText: "학생" },
              answerKey: {
                accepted: ["학생"], model: "학생", explanation: L("학생 (haksaeng) = estudante: 학 tem 받침 ㄱ, 생 tem 받침 ㅇ."),
                knownErrors: [{ pattern: "하생", tag: "batchim.missing", feedback: L("Faltou o 받침 ㄱ em 학.") }],
              },
            },
            {
              id: "ko.l1.u1.5.e4", type: "multiple_choice", lang: "ko", prompt: L("O que significa?"),
              targets: [{ itemId: "ko.w.seonsaengnim", facet: "meaning_recognition" }],
              payload: { question: "선생님", questionLang: "ko", options: [{ id: "a", text: "professor(a)" }, { id: "b", text: "estudante" }, { id: "c", text: "Coreia" }] },
              answerKey: { correct: "a", explanation: L("선생님 = professor(a); -님 mostra respeito."), byOption: { b: L("Estudante é 학생.") } },
            },
            {
              id: "ko.l1.u1.5.e5", type: "multiple_choice", lang: "ko", prompt: L("Como se diz \"livro\"?"),
              targets: [{ itemId: "ko.w.chaek", facet: "meaning_recall" }],
              payload: { question: "livro", questionLang: "pt-BR", options: [{ id: "a", text: "책" }, { id: "b", text: "한국" }, { id: "c", text: "학생" }] },
              answerKey: { correct: "a", explanation: L("책 = livro.") },
            },
            {
              id: "ko.l1.u1.5.e6", type: "dictation", lang: "ko", prompt: L("Escreva o que ouvir."),
              targets: [{ itemId: "ko.w.hanguk", facet: "writing" }],
              payload: { audioText: "한국" },
              answerKey: { accepted: ["한국"], model: "한국", explanation: L("한국 (hanguk) = Coreia.") },
            },
          ],
        },
        // ───────────────────────────── 1.6
        {
          id: "ko.l1.u1.6",
          position: 6,
          title: L("Apresentar-se: 저는 ...이에요/예요"),
          canDo: L("Dizer nome, nacionalidade e profissão."),
          prerequisites: ["ko.l1.u1.5"],
          blocks: [
            { kind: "vocab_intro", itemIds: ["ko.w.jeo", "ko.w.brazil-saram", "ko.w.hoesawon", "ko.w.uisa", "ko.w.ireum"] },
            {
              kind: "dialogue",
              title: L("Num evento de intercâmbio"),
              lines: [
                { speaker: "민준", text: "안녕하세요. 저는 민준이에요.", romanization: "annyeonghaseyo. jeoneun minjunieyo.", translation: L("Olá. Eu sou Minjun.") },
                { speaker: "마리아", text: "안녕하세요. 저는 마리아예요. 브라질 사람이에요.", romanization: "annyeonghaseyo. jeoneun mariayeyo. beurajil saramieyo.", translation: L("Olá. Eu sou Maria. Sou brasileira.") },
                { speaker: "민준", text: "저는 학생이에요.", romanization: "jeoneun haksaengieyo.", translation: L("Eu sou estudante.") },
              ],
            },
            {
              kind: "grammar",
              title: L("이에요 ou 예요?"),
              structure: "N + 이에요 / 예요",
              explanation: L("Depende de a palavra terminar com 받침: com 받침 → 이에요 (학생이에요); sem 받침 → 예요 (의사예요). O sentido é o mesmo: \"é / sou\", no estilo educado 해요체."),
              examples: [
                { text: "학생이에요.", translation: L("Sou estudante."), register: "polite" },
                { text: "의사예요.", translation: L("Sou médico(a)."), register: "polite" },
              ],
              contrast: L("Erro comum: 학생예요. Como 생 tem 받침 ㅇ, o certo é 학생이에요."),
            },
            {
              kind: "grammar",
              title: L("Tópico: 은/는"),
              structure: "N은/는",
              explanation: L("는 depois de vogal (저는), 은 depois de 받침 (선생님은). Marca o tópico, como は em japonês. 저 é o \"eu\" educado."),
              examples: [{ text: "저는 회사원이에요.", translation: L("Eu sou funcionário(a) de empresa."), register: "polite" }],
            },
            { kind: "exercises", exerciseIds: ["ko.l1.u1.6.e1", "ko.l1.u1.6.e2", "ko.l1.u1.6.e3", "ko.l1.u1.6.e4", "ko.l1.u1.6.e5", "ko.l1.u1.6.e6", "ko.l1.u1.6.e7", "ko.l1.u1.6.e8"] },
            { kind: "summary", recap: L("저는 + nome/profissão + 이에요/예요. Com 받침: 이에요; sem: 예요."), itemIds: ["ko.g.eun-neun", "ko.g.ieyo-yeyo", "ko.w.jeo", "ko.w.hoesawon", "ko.w.uisa"] },
          ],
          exercises: [
            {
              id: "ko.l1.u1.6.e1", type: "fill_blank", lang: "ko", prompt: L("이에요 ou 예요?"),
              targets: [{ itemId: "ko.g.ieyo-yeyo", facet: "usage" }],
              payload: { before: "저는 학생", after: ".", translation: L("Eu sou estudante."), options: ["이에요", "예요"] },
              answerKey: {
                accepted: ["이에요"], model: "이에요", explanation: L("생 termina em 받침 ㅇ, então 이에요."),
                knownErrors: [{ pattern: "예요", tag: "copula.ieyo_yeyo", feedback: L("예요 é para palavras sem 받침.") }],
              },
            },
            {
              id: "ko.l1.u1.6.e2", type: "fill_blank", lang: "ko", prompt: L("이에요 ou 예요?"),
              targets: [{ itemId: "ko.g.ieyo-yeyo", facet: "usage" }],
              payload: { before: "저는 의사", after: ".", translation: L("Eu sou médico(a)."), options: ["이에요", "예요"] },
              answerKey: {
                accepted: ["예요"], model: "예요", explanation: L("사 termina em vogal, então 예요."),
                knownErrors: [{ pattern: "이에요", tag: "copula.ieyo_yeyo", feedback: L("이에요 é para palavras com 받침.") }],
              },
            },
            {
              id: "ko.l1.u1.6.e3", type: "fill_blank", lang: "ko", prompt: L("은 ou 는?"),
              targets: [{ itemId: "ko.g.eun-neun", facet: "usage" }],
              payload: { before: "선생님", after: " 한국 사람이에요.", translation: L("O(a) professor(a) é coreano(a)."), options: ["은", "는"] },
              answerKey: {
                accepted: ["은"], model: "은", explanation: L("님 termina em 받침 ㅁ, então 은."),
                knownErrors: [{ pattern: "는", tag: "particle.eun_neun", feedback: L("는 vem depois de vogal.") }],
              },
            },
            {
              id: "ko.l1.u1.6.e4", type: "word_order", lang: "ko", prompt: L("Monte: \"Eu sou brasileiro(a).\""),
              targets: [{ itemId: "ko.w.brazil-saram", facet: "meaning_recall" }, { itemId: "ko.g.eun-neun", facet: "usage" }],
              payload: { tokens: ["저는", "브라질", "사람이에요"], translation: L("Eu sou brasileiro(a).") },
              answerKey: { orders: [["저는", "브라질", "사람이에요"]], explanation: L("Tópico (저는) + o que você é + 이에요.") },
            },
            {
              id: "ko.l1.u1.6.e5", type: "error_identification", lang: "ko", prompt: L("Toque no trecho com erro."),
              targets: [{ itemId: "ko.g.ieyo-yeyo", facet: "usage" }],
              payload: { segments: ["저는", "회사원예요."], translation: L("Eu sou funcionário(a) de empresa.") },
              answerKey: { wrongIndex: 1, correction: "회사원이에요.", tag: "copula.ieyo_yeyo", explanation: L("원 tem 받침 ㄴ: 회사원이에요.") },
            },
            {
              id: "ko.l1.u1.6.e6", type: "sentence_production", lang: "ko", prompt: L("Diga que você é estudante."),
              targets: [{ itemId: "ko.w.haksaeng", facet: "meaning_recall" }, { itemId: "ko.g.ieyo-yeyo", facet: "usage" }],
              payload: { task: L("\"Eu sou estudante.\" Use o teclado de Hangul."), hints: ["저는", "학생"] },
              answerKey: {
                accepted: ["(저는) 학생이에요"],
                model: "저는 학생이에요.",
                explanation: L("저는 + 학생 + 이에요 (학생 tem 받침)."),
                unnatural: [{ pattern: "나는 학생이에요", note: L("나는 é o \"eu\" casual; com desconhecidos, use 저는.") }],
                knownErrors: [{ pattern: "(저는) 학생예요", tag: "copula.ieyo_yeyo", feedback: L("학생 tem 받침: use 이에요.") }],
              },
            },
            {
              id: "ko.l1.u1.6.e7", type: "audio_to_text", lang: "ko", prompt: L("Ouça e escolha."),
              targets: [{ itemId: "ko.w.hoesawon", facet: "listening" }],
              payload: { audioText: "회사원이에요", options: [{ id: "a", text: "회사원이에요" }, { id: "b", text: "의사예요" }, { id: "c", text: "학생이에요" }] },
              answerKey: { correct: "a", explanation: L("회사원이에요 = sou funcionário(a) de empresa. Ouça a ligação: 회사워니에요.") },
            },
            {
              id: "ko.l1.u1.6.e8", type: "register_choice", lang: "ko", prompt: L("Qual forma usar?"),
              targets: [{ itemId: "ko.g.ieyo-yeyo", facet: "usage" }, { itemId: "ko.p.annyeong", facet: "usage" }],
              payload: {
                speaker: L("Você (Maria)"),
                listener: L("Uma professora coreana que você acabou de conhecer"),
                situation: L("Primeiro dia de um curso de coreano"),
                options: [
                  { id: "a", text: "안녕하세요. 저는 마리아예요." },
                  { id: "b", text: "안녕. 나는 마리아야." },
                  { id: "c", text: "안녕하세요. 나는 마리아예요." },
                ],
              },
              answerKey: {
                correct: "a",
                explanation: L("Com quem você acabou de conhecer, use o 해요체 (예요) e o \"eu\" humilde 저."),
                byOption: {
                  b: L("안녕, 나 e 야 são 반말, a fala casual entre amigos próximos ou com quem é mais novo. Com uma professora, soa desrespeitoso."),
                  c: L("A terminação 예요 está educada, mas 나 é o \"eu\" casual. Com uma professora, use 저."),
                },
              },
            },
          ],
        },
        // ───────────────────────────── 1.7
        {
          id: "ko.l1.u1.7",
          position: 7,
          title: L("Perguntar e negar"),
          canDo: L("Perguntar o nome e a profissão de alguém e negar."),
          prerequisites: ["ko.l1.u1.6"],
          blocks: [
            { kind: "vocab_intro", itemIds: ["ko.p.mwoyeyo", "ko.w.ireum"] },
            {
              kind: "dialogue",
              lines: [
                { speaker: "민준", text: "이름이 뭐예요?", romanization: "ireumi mwoyeyo?", translation: L("Qual é o seu nome?") },
                { speaker: "마리아", text: "마리아예요.", romanization: "mariayeyo.", translation: L("É Maria.") },
                { speaker: "민준", text: "학생이에요?", romanization: "haksaengieyo?", translation: L("Você é estudante?") },
                { speaker: "마리아", text: "아니요, 학생이 아니에요. 회사원이에요.", romanization: "aniyo, haksaengi anieyo. hoesawonieyo.", translation: L("Não, não sou estudante. Sou funcionária de empresa.") },
              ],
            },
            {
              kind: "grammar",
              title: L("Pergunta pela entonação"),
              explanation: L("Em 해요체, a pergunta tem a mesma forma da afirmação: só a entonação sobe no fim. 학생이에요. (afirmação) / 학생이에요? (pergunta)."),
              examples: [{ text: "학생이에요?", translation: L("Você é estudante?"), register: "polite" }],
            },
            {
              kind: "grammar",
              title: L("Negar: 이/가 아니에요"),
              structure: "N이/가 아니에요",
              explanation: L("Com 받침, 이 아니에요 (학생이 아니에요); sem 받침, 가 아니에요 (의사가 아니에요)."),
              examples: [
                { text: "학생이 아니에요.", translation: L("Não sou estudante."), register: "polite" },
                { text: "의사가 아니에요.", translation: L("Não sou médico(a)."), register: "polite" },
              ],
            },
            {
              kind: "culture",
              title: L("Nomes e títulos"),
              text: L("Com desconhecidos, não se usa 너 (você casual). Prefira o nome + 씨, ou o título: 선생님. Idade e hierarquia influenciam o tratamento; você vai ver isso aos poucos."),
            },
            { kind: "exercises", exerciseIds: ["ko.l1.u1.7.e1", "ko.l1.u1.7.e2", "ko.l1.u1.7.e3", "ko.l1.u1.7.e4", "ko.l1.u1.7.e5", "ko.l1.u1.7.e6", "ko.l1.u1.7.e7"] },
            { kind: "summary", recap: L("Você pergunta o nome (이름이 뭐예요?), pergunta pela entonação e nega com 이/가 아니에요."), itemIds: ["ko.g.anieyo", "ko.p.mwoyeyo", "ko.w.ireum"] },
          ],
          exercises: [
            {
              id: "ko.l1.u1.7.e1", type: "fill_blank", lang: "ko", prompt: L("이 ou 가?"),
              targets: [{ itemId: "ko.g.anieyo", facet: "usage" }],
              payload: { before: "의사", after: " 아니에요.", translation: L("Não sou médico(a)."), options: ["이", "가"] },
              answerKey: {
                accepted: ["가"], model: "가", explanation: L("의사 termina em vogal: 가 아니에요."),
                knownErrors: [{ pattern: "이", tag: "particle.i_ga", feedback: L("이 vem depois de 받침.") }],
              },
            },
            {
              id: "ko.l1.u1.7.e2", type: "contextual_translation", lang: "ko", prompt: L("Responda em coreano."),
              targets: [{ itemId: "ko.g.anieyo", facet: "usage" }, { itemId: "ko.p.aniyo", facet: "meaning_recall" }],
              payload: { situation: L("Perguntam se você é estudante. Você não é."), source: L("Não, não sou estudante.") },
              answerKey: {
                accepted: ["아니요 (저는) 학생이 아니에요"],
                model: "아니요, 학생이 아니에요.",
                explanation: L("아니요 + 학생이 아니에요."),
                knownErrors: [{ pattern: "아니요 (저는) 학생가 아니에요", tag: "particle.i_ga", feedback: L("학생 tem 받침: 이 아니에요.") }],
              },
            },
            {
              id: "ko.l1.u1.7.e3", type: "multiple_choice", lang: "ko", prompt: L("Você quer saber o nome de alguém. O que pergunta?"),
              targets: [{ itemId: "ko.p.mwoyeyo", facet: "usage" }],
              payload: { question: "Qual é o seu nome?", questionLang: "pt-BR", options: [{ id: "a", text: "이름이 뭐예요?" }, { id: "b", text: "학생이에요?" }, { id: "c", text: "감사합니다." }] },
              answerKey: { correct: "a", explanation: L("이름 (nome) + 이 + 뭐예요 (o que é?)."), byOption: { b: L("Isso pergunta se a pessoa é estudante.") } },
            },
            {
              id: "ko.l1.u1.7.e4", type: "roleplay", lang: "ko", prompt: L("Converse com Minjun."),
              targets: [{ itemId: "ko.g.ieyo-yeyo", facet: "usage" }, { itemId: "ko.g.anieyo", facet: "usage" }, { itemId: "ko.p.annyeong", facet: "usage" }],
              payload: {
                scenario: L("Num evento de intercâmbio, Minjun vem falar com você. Você é Maria, funcionária de empresa."),
                turns: [
                  { speaker: "npc", name: "민준", text: "안녕하세요. 이름이 뭐예요?", translation: L("Olá. Qual é o seu nome?") },
                  { speaker: "learner", options: [{ id: "a", text: "안녕하세요. 마리아예요." }, { id: "b", text: "감사합니다. 마리아이에요." }] },
                  { speaker: "npc", name: "민준", text: "학생이에요?", translation: L("Você é estudante?") },
                  { speaker: "learner", options: [{ id: "c", text: "네, 학생이 아니에요." }, { id: "d", text: "아니요, 회사원이에요." }] },
                ],
              },
              answerKey: {
                correct: { "1": "a", "3": "d" },
                explanation: L("마리아 termina em vogal: 마리아예요. Para negar e corrigir: 아니요, 회사원이에요."),
                byOption: { b: L("감사합니다 é obrigado; e com nome sem 받침 o certo é 예요."), c: L("네 (sim) + 아니에요 (não sou) se contradizem.") },
              },
            },
            {
              id: "ko.l1.u1.7.e5", type: "sentence_production", lang: "ko", prompt: L("Pergunte se a pessoa é médica."),
              targets: [{ itemId: "ko.w.uisa", facet: "meaning_recall" }, { itemId: "ko.g.ieyo-yeyo", facet: "usage" }],
              payload: { task: L("\"Você é médico(a)?\" (só a entonação muda)"), hints: ["의사"] },
              answerKey: {
                accepted: ["의사예요"],
                model: "의사예요?",
                explanation: L("의사 + 예요, com a entonação subindo."),
                knownErrors: [{ pattern: "의사이에요", tag: "copula.ieyo_yeyo", feedback: L("의사 não tem 받침: 예요.") }],
              },
            },
            {
              id: "ko.l1.u1.7.e6", type: "dictation", lang: "ko", prompt: L("Escreva o que ouvir."),
              targets: [{ itemId: "ko.w.ireum", facet: "writing" }],
              payload: { audioText: "이름" },
              answerKey: { accepted: ["이름"], model: "이름", explanation: L("이름 (ireum) = nome. 름 tem 받침 ㅁ.") },
            },
            {
              id: "ko.l1.u1.7.e7", type: "register_choice", lang: "ko", prompt: L("Qual forma usar?"),
              targets: [{ itemId: "ko.p.mwoyeyo", facet: "usage" }],
              payload: {
                speaker: L("Você"),
                listener: L("Alguém da sua idade que você acabou de conhecer"),
                situation: L("Num evento de intercâmbio, você quer saber o nome da pessoa"),
                options: [
                  { id: "a", text: "이름이 뭐예요?" },
                  { id: "b", text: "이름이 뭐야?" },
                  { id: "c", text: "너 이름이 뭐예요?" },
                ],
              },
              answerKey: {
                correct: "a",
                explanation: L("Mesmo com alguém da sua idade, no primeiro encontro se usa o 해요체: 이름이 뭐예요?"),
                byOption: {
                  b: L("뭐야 é 반말 (casual). Só depois de ficarem próximos, e se os dois combinarem, é que se passa para 반말."),
                  c: L("너 é o \"você\" casual e não se usa com desconhecidos. Em coreano, em geral se omite o \"você\"."),
                },
              },
            },
          ],
        },
        // ───────────────────────────── Avaliação
        {
          id: "ko.l1.u1.a",
          position: 8,
          title: L("Avaliação da unidade 1"),
          canDo: L("Mostrar o que você aprendeu em leitura, escuta, vocabulário e gramática."),
          prerequisites: ["ko.l1.u1.7"],
          isAssessment: true,
          blocks: [
            { kind: "exercises", exerciseIds: ["ko.l1.u1.a.e1", "ko.l1.u1.a.e2", "ko.l1.u1.a.e3", "ko.l1.u1.a.e4", "ko.l1.u1.a.e5", "ko.l1.u1.a.e6", "ko.l1.u1.a.e7", "ko.l1.u1.a.e8"] },
            { kind: "summary", recap: L("Os itens que você errou entraram nas suas revisões."), itemIds: [] },
          ],
          exercises: [
            {
              id: "ko.l1.u1.a.e1", type: "character_recognition", lang: "ko", prompt: L("Como se lê?"),
              targets: [{ itemId: "ko.jamo.yeo", facet: "reading" }],
              payload: { char: "여", options: [{ id: "yeo", text: "yeo" }, { id: "ya", text: "ya" }, { id: "yo", text: "yo" }] },
              answerKey: { correct: "yeo", explanation: L("ㅕ: dois galhos para dentro = yeo.") },
            },
            {
              id: "ko.l1.u1.a.e2", type: "audio_to_text", lang: "ko", prompt: L("Qual foi?"),
              targets: [{ itemId: "ko.w.ppul", facet: "listening" }],
              payload: { audioText: "뿔", options: [{ id: "a", text: "불" }, { id: "b", text: "풀" }, { id: "c", text: "뿔" }] },
              answerKey: { correct: "c", explanation: L("뿔 (ppul): tenso, sem sopro.") },
            },
            {
              id: "ko.l1.u1.a.e3", type: "fill_blank", lang: "ko", prompt: L("이에요 ou 예요?"),
              targets: [{ itemId: "ko.g.ieyo-yeyo", facet: "usage" }],
              payload: { before: "저는 선생님", after: ".", translation: L("Eu sou professor(a)."), options: ["이에요", "예요"] },
              answerKey: { accepted: ["이에요"], model: "이에요", explanation: L("님 tem 받침: 이에요."), knownErrors: [{ pattern: "예요", tag: "copula.ieyo_yeyo", feedback: L("예요 é para palavras sem 받침.") }] },
            },
            {
              id: "ko.l1.u1.a.e4", type: "multiple_choice", lang: "ko", prompt: L("Como se diz \"leite\"?"),
              targets: [{ itemId: "ko.w.uyu", facet: "meaning_recall" }],
              payload: { question: "leite", questionLang: "pt-BR", options: [{ id: "a", text: "우유" }, { id: "b", text: "오이" }, { id: "c", text: "아이" }] },
              answerKey: { correct: "a", explanation: L("우유 = leite.") },
            },
            {
              id: "ko.l1.u1.a.e5", type: "dictation", lang: "ko", prompt: L("Escreva o que ouvir."),
              targets: [{ itemId: "ko.w.chaek", facet: "writing" }],
              payload: { audioText: "책" },
              answerKey: { accepted: ["책"], model: "책", explanation: L("책 = livro.") },
            },
            {
              id: "ko.l1.u1.a.e6", type: "match_pairs", lang: "ko", prompt: L("Associe."),
              targets: [{ itemId: "ko.w.namu", facet: "meaning_recognition" }, { itemId: "ko.w.bada", facet: "meaning_recognition" }, { itemId: "ko.w.hanguk", facet: "meaning_recognition" }],
              payload: {
                left: ["나무", "바다", "한국"].map((t, i) => ({ id: `l${i}`, text: t, lang: "ko" as const })),
                right: ["árvore", "mar", "Coreia"].map((t, i) => ({ id: `r${i}`, text: t, lang: "pt-BR" as const })),
              },
              answerKey: { pairs: { l0: "r0", l1: "r1", l2: "r2" }, explanation: L("나무 árvore · 바다 mar · 한국 Coreia.") },
            },
            {
              id: "ko.l1.u1.a.e7", type: "error_identification", lang: "ko", prompt: L("Toque no trecho com erro."),
              targets: [{ itemId: "ko.g.anieyo", facet: "usage" }],
              payload: { segments: ["아니요,", "의사이", "아니에요."], translation: L("Não, não sou médico(a).") },
              answerKey: { wrongIndex: 1, correction: "의사가", tag: "particle.i_ga", explanation: L("의사 termina em vogal: 가 아니에요.") },
            },
            {
              id: "ko.l1.u1.a.e8", type: "contextual_translation", lang: "ko", prompt: L("Apresente-se em coreano."),
              targets: [{ itemId: "ko.w.brazil-saram", facet: "meaning_recall" }, { itemId: "ko.g.eun-neun", facet: "usage" }],
              payload: { situation: L("Alguém quer saber de onde você é."), source: L("Eu sou brasileiro(a).") },
              answerKey: {
                accepted: ["(저는) 브라질 사람이에요"],
                model: "저는 브라질 사람이에요.",
                explanation: L("저는 + 브라질 사람 + 이에요."),
                unnatural: [{ pattern: "나는 브라질 사람이에요", note: L("나는 é casual; com desconhecidos use 저는.") }],
              },
            },
          ],
        },
      ],
    },
  ],
};
