/**
 * Japonês — Nível 1, Unidade 1: "Prazer, eu sou..." (はじめまして)
 * Ver docs/JAPANESE_CURRICULUM.md. STATUS: não revisado por falante nativo (reviewedBy: null).
 */
import type { Course } from "../../src/modules/content/schema";
import { L, char, grammar, phrase, word } from "../helpers";

const k = (id: string, text: string, roman: string, mnemonic?: string) => char("ja", `ja.kana.${id}`, text, roman, mnemonic);

const items = [
  // 1.1 vogais
  k("a", "あ", "a", "Uma pessoa de braços abertos dizendo \"Ah!\"."),
  k("i", "い", "i", "Duas enguias (eels) lado a lado: i."),
  k("u", "う", "u", "Alguém com dor de barriga: \"Uuu\"."),
  k("e", "え", "e", "Um pássaro exótico com a cabeça inclinada: e."),
  k("o", "お", "o", "Um jogador de golfe com a bola ao lado: o!"),
  // 1.2 か, さ
  k("ka", "か", "ka", "Uma pessoa dando um golpe de caratê: ka!"),
  k("ki", "き", "ki", "Uma chave (key) com dois dentes."),
  k("ku", "く", "ku", "O bico de um pássaro cuco: ku."),
  k("ke", "け", "ke", "Um barril (keg) com uma alça."),
  k("ko", "こ", "ko", "Duas minhocas lado a lado: ko."),
  k("sa", "さ", "sa", "Uma pessoa saltando: sa! Cuidado: ち é o espelho dele."),
  k("shi", "し", "shi", "Um anzol: shi."),
  k("su", "す", "su", "Uma balança com um laço: su."),
  k("se", "せ", "se", "Uma boca aberta com um dente de ouro: se."),
  k("so", "そ", "so", "Um zíguezague costurando: so."),
  // 1.3 た, な
  k("ta", "た", "ta", "As letras t e a juntas."),
  k("chi", "ち", "chi", "Uma líder de torcida (cheerleader) virada: chi. É o espelho de さ."),
  k("tsu", "つ", "tsu", "Uma onda (tsunami)."),
  k("te", "て", "te", "Uma mão com o polegar para cima: te (mão em japonês é て)."),
  k("to", "と", "to", "Um dedo do pé (toe) com um espinho."),
  k("na", "な", "na", "Uma freira (nun) rezando ao lado de uma cruz: na."),
  k("ni", "に", "ni", "Um joelho (knee) ao lado de duas linhas."),
  k("nu", "ぬ", "nu", "Macarrão (noodles) com um laço no final: nu. の não tem laço."),
  k("ne", "ね", "ne", "Um gato (neko) com o rabo enrolado."),
  k("no", "の", "no", "Um sinal de proibido: no!"),
  // 1.4 は, ま, わ, を, ん
  k("ha", "は", "ha", "Uma pessoa rindo: ha! Como partícula, lê-se wa."),
  k("hi", "ひ", "hi", "Um sorriso: hi hi."),
  k("fu", "ふ", "fu", "Monte Fuji com nuvens: fu."),
  k("he", "へ", "he", "Uma montanha baixa: he."),
  k("ho", "ほ", "ho", "Uma casa com uma chaminé: ho."),
  k("ma", "ま", "ma", "Uma mamãe com um laço: ma."),
  k("mi", "み", "mi", "O número 21 (mi lembra me)."),
  k("mu", "む", "mu", "Uma vaca dizendo muu."),
  k("me", "め", "me", "Um olho (me = olho em japonês)."),
  k("mo", "も", "mo", "Um anzol com mais (more) iscas: mo."),
  k("wa", "わ", "wa", "Uma pessoa em pé com a cintura curvada: wa."),
  k("wo", "を", "o", "Lê-se o; só aparece como partícula de objeto."),
  k("n", "ん", "n", "Um n com perna: ん é a única consoante sozinha."),
  // 1.5 や, ら e dakuten
  k("ya", "や", "ya", "Um iaque (yak) com chifres."),
  k("yu", "ゆ", "yu", "Um peixe nadando em U: yu."),
  k("yo", "よ", "yo", "Um ioiô pendurado: yo."),
  k("ra", "ら", "ra", "Um rapper de boné: ra."),
  k("ri", "り", "ri", "Um rio entre duas margens: ri."),
  k("ru", "る", "ru", "Um laço no fim (loop): ru. ろ não tem laço."),
  k("re", "れ", "re", "Uma pessoa ajoelhada rezando: re."),
  k("ro", "ろ", "ro", "Uma estrada (road) que dobra, sem laço: ro."),
  k("ga", "が", "ga", "か + duas marquinhas (dakuten) = ga."),
  k("ji", "じ", "ji", "し + dakuten = ji."),
  k("ba", "ば", "ba", "は + dakuten = ba."),
  k("pa", "ぱ", "pa", "は + bolinha (handakuten) = pa."),

  // Palavras e frases
  word("ja", "ja.w.asa", "あさ", "manhã", { romanization: "asa" }),
  word("ja", "ja.w.isu", "いす", "cadeira", { romanization: "isu" }),
  word("ja", "ja.w.kasa", "かさ", "guarda-chuva", { romanization: "kasa" }),
  word("ja", "ja.w.sushi", "すし", "sushi", { romanization: "sushi" }),
  phrase("ja", "ja.p.ohayou", "おはようございます", "bom dia (educado)", { romanization: "ohayō gozaimasu", register: "polite" }),
  phrase("ja", "ja.p.konnichiwa", "こんにちは", "olá; boa tarde", { romanization: "konnichiwa" }),
  phrase("ja", "ja.p.konbanwa", "こんばんは", "boa noite (ao encontrar)", { romanization: "konbanwa" }),
  phrase("ja", "ja.p.arigatou", "ありがとうございます", "muito obrigado(a) (educado)", { romanization: "arigatō gozaimasu", register: "polite" }),
  phrase("ja", "ja.p.sumimasen", "すみません", "com licença; desculpe", { romanization: "sumimasen", register: "polite" }),
  phrase("ja", "ja.p.hajimemashite", "はじめまして", "muito prazer (ao conhecer)", { romanization: "hajimemashite" }),
  phrase("ja", "ja.p.yoroshiku", "よろしくおねがいします", "conto com você; prazer em conhecê-lo(a)", { romanization: "yoroshiku onegaishimasu", register: "polite" }),
  word("ja", "ja.w.watashi", "わたし", "eu", { romanization: "watashi", register: "polite" }),
  grammar("ja", "ja.g.wa-desu", "〜は〜です", "X é Y (tópico は + です)"),
  word("ja", "ja.w.nihon", "にほん", "Japão", { romanization: "nihon" }),
  word("ja", "ja.w.burajiru", "ブラジル", "Brasil", { reading: "ぶらじる", romanization: "burajiru", facets: ["meaning_recognition", "meaning_recall", "listening"] }),
  word("ja", "ja.w.jin", "〜じん", "pessoa de (nacionalidade)", { romanization: "-jin", facets: ["meaning_recognition", "meaning_recall", "listening"] }),
  grammar("ja", "ja.g.san", "〜さん", "tratamento respeitoso para os outros (nunca para si)"),
  word("ja", "ja.w.gakusei", "がくせい", "estudante", { romanization: "gakusei" }),
  word("ja", "ja.w.kaishain", "かいしゃいん", "funcionário(a) de empresa", { romanization: "kaishain" }),
  word("ja", "ja.w.sensei", "せんせい", "professor(a)", { romanization: "sensei" }),
  word("ja", "ja.w.nihongo", "にほんご", "língua japonesa", { romanization: "nihongo" }),
  grammar("ja", "ja.g.ka", "〜ですか", "pergunta (partícula か)"),
  grammar("ja", "ja.g.janai", "〜じゃないです", "não é (negativa educada)"),
  grammar("ja", "ja.g.no", "AのB", "B de A (partícula の)"),
  phrase("ja", "ja.p.hai", "はい", "sim", { romanization: "hai" }),
  phrase("ja", "ja.p.iie", "いいえ", "não", { romanization: "iie" }),
  phrase("ja", "ja.p.soudesuka", "そうですか", "ah, é? / entendi", { romanization: "sō desu ka" }),
];

export const japaneseUnit1: Course = {
  language: "ja",
  version: 1,
  level: { id: "ja.l1", position: 1, title: L("Primeiros passos"), canDo: L("Apresentar-se e cumprimentar em situações simples.") },
  items,
  units: [
    {
      id: "ja.l1.u1",
      position: 1,
      title: L("Prazer, eu sou... (はじめまして)"),
      canDo: L("Ler hiragana básico, cumprimentar e se apresentar em registro educado."),
      theme: "apresentacao",
      lessons: [
        // ───────────────────────────── 1.1
        {
          id: "ja.l1.u1.1",
          position: 1,
          title: L("Os sons do japonês"),
          canDo: L("Reconhecer e escrever as cinco vogais: あ い う え お."),
          prerequisites: [],
          blocks: [
            {
              kind: "culture",
              title: L("Ritmo de moras"),
              text: L("O japonês tem só cinco vogais, parecidas com as do português: a, i, u, e, o. Cada sílaba dura uma batida (mora). Bata palmas: あ-い-う-え-お são cinco batidas iguais. O う soa com os lábios pouco arredondados."),
            },
            { kind: "character_intro", itemIds: ["ja.kana.a", "ja.kana.i", "ja.kana.u", "ja.kana.e", "ja.kana.o"] },
            { kind: "exercises", exerciseIds: ["ja.l1.u1.1.e1", "ja.l1.u1.1.e2", "ja.l1.u1.1.e3", "ja.l1.u1.1.e4", "ja.l1.u1.1.e5", "ja.l1.u1.1.e6"] },
            { kind: "shadowing", lines: [{ speaker: "", text: "あ い う え お", romanization: "a i u e o", translation: L("as cinco vogais") }] },
            { kind: "summary", recap: L("Você aprendeu as cinco vogais. Elas são a base de todas as outras sílabas."), itemIds: ["ja.kana.a", "ja.kana.i", "ja.kana.u", "ja.kana.e", "ja.kana.o"] },
          ],
          exercises: [
            {
              id: "ja.l1.u1.1.e1", type: "character_recognition", lang: "ja", prompt: L("Como se lê?"),
              targets: [{ itemId: "ja.kana.a", facet: "reading" }],
              payload: { char: "あ", options: [{ id: "a", text: "a" }, { id: "o", text: "o" }, { id: "i", text: "i" }] },
              answerKey: { correct: "a", explanation: L("あ é a vogal a."), byOption: { o: L("お (o) tem um traço solto à direita; あ não.") } },
            },
            {
              id: "ja.l1.u1.1.e2", type: "character_recognition", lang: "ja", prompt: L("Como se lê?"),
              targets: [{ itemId: "ja.kana.o", facet: "reading" }],
              payload: { char: "お", options: [{ id: "a", text: "a" }, { id: "o", text: "o" }, { id: "u", text: "u" }] },
              answerKey: { correct: "o", explanation: L("お é o: parece あ com um traço extra à direita, como a bola de golfe."), byOption: { a: L("あ não tem o traço solto à direita.") } },
            },
            {
              id: "ja.l1.u1.1.e3", type: "audio_to_text", lang: "ja", prompt: L("Ouça e escolha o que ouviu."),
              targets: [{ itemId: "ja.kana.i", facet: "listening" }],
              payload: { audioText: "い", options: [{ id: "i", text: "い" }, { id: "u", text: "う" }, { id: "e", text: "え" }] },
              answerKey: { correct: "i", explanation: L("Você ouviu い (i).") },
            },
            {
              id: "ja.l1.u1.1.e4", type: "match_pairs", lang: "ja", prompt: L("Associe cada vogal ao seu som."),
              targets: ["a", "i", "u", "e", "o"].map((x) => ({ itemId: `ja.kana.${x}`, facet: "reading" as const })),
              payload: {
                left: ["あ", "い", "う", "え", "お"].map((t, i) => ({ id: `l${i}`, text: t, lang: "ja" as const })),
                right: ["a", "i", "u", "e", "o"].map((t, i) => ({ id: `r${i}`, text: t, lang: "pt-BR" as const })),
              },
              answerKey: { pairs: { l0: "r0", l1: "r1", l2: "r2", l3: "r3", l4: "r4" }, explanation: L("あ a · い i · う u · え e · お o.") },
            },
            {
              id: "ja.l1.u1.1.e5", type: "dictation", lang: "ja", prompt: L("Escreva o que ouvir. Pode digitar em romaji, que vira kana."),
              targets: [{ itemId: "ja.kana.e", facet: "writing" }],
              payload: { audioText: "え" },
              answerKey: { accepted: ["え"], model: "え", explanation: L("e se escreve え.") },
            },
            {
              id: "ja.l1.u1.1.e6", type: "audio_to_text", lang: "ja", prompt: L("Ouça e escolha o que ouviu."),
              targets: [{ itemId: "ja.kana.u", facet: "listening" }],
              payload: { audioText: "う", options: [{ id: "u", text: "う" }, { id: "o", text: "お" }, { id: "a", text: "あ" }] },
              answerKey: { correct: "u", explanation: L("Você ouviu う (u), com os lábios pouco arredondados."), byOption: { o: L("お é mais aberto e arredondado.") } },
            },
          ],
        },
        // ───────────────────────────── 1.2
        {
          id: "ja.l1.u1.2",
          position: 2,
          title: L("Hiragana: か e さ"),
          canDo: L("Ler palavras simples como すし e かさ."),
          prerequisites: ["ja.l1.u1.1"],
          blocks: [
            { kind: "character_intro", itemIds: ["ja.kana.ka", "ja.kana.ki", "ja.kana.ku", "ja.kana.ke", "ja.kana.ko"] },
            { kind: "character_intro", itemIds: ["ja.kana.sa", "ja.kana.shi", "ja.kana.su", "ja.kana.se", "ja.kana.so"] },
            { kind: "vocab_intro", itemIds: ["ja.w.asa", "ja.w.isu", "ja.w.kasa", "ja.w.sushi"] },
            { kind: "exercises", exerciseIds: ["ja.l1.u1.2.e1", "ja.l1.u1.2.e2", "ja.l1.u1.2.e3", "ja.l1.u1.2.e4", "ja.l1.u1.2.e5", "ja.l1.u1.2.e6", "ja.l1.u1.2.e7"] },
            { kind: "summary", recap: L("Agora você lê 15 kana e suas primeiras palavras. し se lê shi, não si."), itemIds: ["ja.w.asa", "ja.w.isu", "ja.w.kasa", "ja.w.sushi"] },
          ],
          exercises: [
            {
              id: "ja.l1.u1.2.e1", type: "character_recognition", lang: "ja", prompt: L("Como se lê?"),
              targets: [{ itemId: "ja.kana.ki", facet: "reading" }],
              payload: { char: "き", options: [{ id: "ki", text: "ki" }, { id: "sa", text: "sa" }, { id: "ka", text: "ka" }] },
              answerKey: { correct: "ki", explanation: L("き tem dois traços horizontais, como os dentes de uma chave."), byOption: { sa: L("さ tem só um traço horizontal.") } },
            },
            {
              id: "ja.l1.u1.2.e2", type: "character_recognition", lang: "ja", prompt: L("Como se lê?"),
              targets: [{ itemId: "ja.kana.shi", facet: "reading" }],
              payload: { char: "し", options: [{ id: "si", text: "si" }, { id: "shi", text: "shi" }, { id: "tsu", text: "su" }] },
              answerKey: { correct: "shi", explanation: L("し se lê shi. Em japonês não existe o som si."), byOption: { si: L("O japonês não tem a sílaba si; し é shi.") } },
            },
            {
              id: "ja.l1.u1.2.e3", type: "match_pairs", lang: "ja", prompt: L("Associe kana e som."),
              targets: ["ka", "sa", "su", "se"].map((x) => ({ itemId: `ja.kana.${x}`, facet: "reading" as const })),
              payload: {
                left: ["か", "さ", "す", "せ"].map((t, i) => ({ id: `l${i}`, text: t, lang: "ja" as const })),
                right: ["ka", "sa", "su", "se"].map((t, i) => ({ id: `r${i}`, text: t, lang: "pt-BR" as const })),
              },
              answerKey: { pairs: { l0: "r0", l1: "r1", l2: "r2", l3: "r3" }, explanation: L("か ka · さ sa · す su · せ se.") },
            },
            {
              id: "ja.l1.u1.2.e4", type: "multiple_choice", lang: "ja", prompt: L("O que significa?"),
              targets: [{ itemId: "ja.w.sushi", facet: "meaning_recognition" }],
              payload: { question: "すし", questionLang: "ja", options: [{ id: "a", text: "sushi" }, { id: "b", text: "cadeira" }, { id: "c", text: "guarda-chuva" }] },
              answerKey: { correct: "a", explanation: L("すし (sushi)."), byOption: { b: L("Cadeira é いす."), c: L("Guarda-chuva é かさ.") } },
            },
            {
              id: "ja.l1.u1.2.e5", type: "audio_to_text", lang: "ja", prompt: L("Ouça e escolha a palavra."),
              targets: [{ itemId: "ja.w.kasa", facet: "listening" }],
              payload: { audioText: "かさ", options: [{ id: "kasa", text: "かさ" }, { id: "asa", text: "あさ" }, { id: "isu", text: "いす" }] },
              answerKey: { correct: "kasa", explanation: L("かさ (kasa) = guarda-chuva.") },
            },
            {
              id: "ja.l1.u1.2.e6", type: "dictation", lang: "ja", prompt: L("Escreva a palavra que ouvir."),
              targets: [{ itemId: "ja.w.isu", facet: "writing" }],
              payload: { audioText: "いす" },
              answerKey: { accepted: ["いす"], model: "いす", explanation: L("いす (isu) = cadeira.") },
            },
            {
              id: "ja.l1.u1.2.e7", type: "multiple_choice", lang: "ja", prompt: L("Como se diz \"manhã\"?"),
              targets: [{ itemId: "ja.w.asa", facet: "meaning_recall" }],
              payload: { question: "manhã", questionLang: "pt-BR", options: [{ id: "a", text: "あさ" }, { id: "b", text: "かさ" }, { id: "c", text: "すし" }] },
              answerKey: { correct: "a", explanation: L("あさ (asa) = manhã."), byOption: { b: L("かさ é guarda-chuva.") } },
            },
          ],
        },
        // ───────────────────────────── 1.3
        {
          id: "ja.l1.u1.3",
          position: 3,
          title: L("Hiragana: た e な, e os cumprimentos"),
          canDo: L("Cumprimentar conforme a hora do dia e agradecer."),
          prerequisites: ["ja.l1.u1.2"],
          blocks: [
            { kind: "character_intro", itemIds: ["ja.kana.ta", "ja.kana.chi", "ja.kana.tsu", "ja.kana.te", "ja.kana.to"] },
            { kind: "character_intro", itemIds: ["ja.kana.na", "ja.kana.ni", "ja.kana.nu", "ja.kana.ne", "ja.kana.no"] },
            { kind: "vocab_intro", itemIds: ["ja.p.ohayou", "ja.p.konnichiwa", "ja.p.konbanwa", "ja.p.arigatou", "ja.p.sumimasen"] },
            {
              kind: "grammar",
              title: L("O は de こんにちは"),
              explanation: L("Em こんにちは e こんばんは, o último は se lê wa. É um resquício da partícula は, que você vai usar muito na próxima aula. As marquinhas em ご, ざ e ば (dakuten) você verá na aula 1.5; por enquanto, aprenda os cumprimentos como blocos."),
              examples: [
                { text: "こんにちは。", translation: L("Olá / boa tarde.") },
                { text: "おはようございます。", translation: L("Bom dia."), register: "polite" },
              ],
            },
            { kind: "exercises", exerciseIds: ["ja.l1.u1.3.e1", "ja.l1.u1.3.e2", "ja.l1.u1.3.e3", "ja.l1.u1.3.e4", "ja.l1.u1.3.e5", "ja.l1.u1.3.e6", "ja.l1.u1.3.e7"] },
            {
              kind: "shadowing",
              lines: [
                { speaker: "", text: "おはようございます。", romanization: "ohayō gozaimasu", translation: L("Bom dia.") },
                { speaker: "", text: "ありがとうございます。", romanization: "arigatō gozaimasu", translation: L("Muito obrigado(a).") },
              ],
            },
            { kind: "summary", recap: L("Bom dia (おはようございます), olá (こんにちは) e boa noite (こんばんは) mudam com a hora. すみません serve para pedir licença e desculpas."), itemIds: ["ja.p.ohayou", "ja.p.konnichiwa", "ja.p.konbanwa", "ja.p.arigatou", "ja.p.sumimasen"] },
          ],
          exercises: [
            {
              id: "ja.l1.u1.3.e1", type: "character_recognition", lang: "ja", prompt: L("Como se lê?"),
              targets: [{ itemId: "ja.kana.chi", facet: "reading" }],
              payload: { char: "ち", options: [{ id: "chi", text: "chi" }, { id: "sa", text: "sa" }, { id: "ki", text: "ki" }] },
              answerKey: { correct: "chi", explanation: L("ち (chi) é o espelho de さ (sa)."), byOption: { sa: L("さ abre para o outro lado.") } },
            },
            {
              id: "ja.l1.u1.3.e2", type: "character_recognition", lang: "ja", prompt: L("Como se lê?"),
              targets: [{ itemId: "ja.kana.nu", facet: "reading" }],
              payload: { char: "ぬ", options: [{ id: "nu", text: "nu" }, { id: "no", text: "no" }, { id: "na", text: "na" }] },
              answerKey: { correct: "nu", explanation: L("ぬ (nu) termina com um laço; の (no) não."), byOption: { no: L("の é um traço só, sem laço.") } },
            },
            {
              id: "ja.l1.u1.3.e3", type: "multiple_choice", lang: "ja", prompt: L("São 8h da manhã e você encontra um colega. O que diz?"),
              targets: [{ itemId: "ja.p.ohayou", facet: "usage" }],
              payload: { question: "8:00", questionLang: "pt-BR", options: [{ id: "a", text: "おはようございます" }, { id: "b", text: "こんばんは" }, { id: "c", text: "すみません" }] },
              answerKey: { correct: "a", explanation: L("おはようございます é o bom dia educado, usado pela manhã."), byOption: { b: L("こんばんは é para a noite."), c: L("すみません pede licença ou desculpas.") } },
            },
            // Variantes por trilha (mesmo alvo, outro contexto). Ver docs/STRATEGY_REVISION.md §4.1.
            {
              id: "ja.l1.u1.3.e3.travel", variantOf: "ja.l1.u1.3.e3", track: "travel", type: "multiple_choice", lang: "ja",
              prompt: L("8h, você desce para o café da manhã no hotel em Tóquio e o recepcionista olha para você. O que diz?"),
              targets: [{ itemId: "ja.p.ohayou", facet: "usage" }],
              payload: { question: "8:00", questionLang: "pt-BR", options: [{ id: "a", text: "おはようございます" }, { id: "b", text: "こんばんは" }, { id: "c", text: "すみません" }] },
              answerKey: { correct: "a", explanation: L("Com funcionários de hotel e lojas, use o bom dia educado: おはようございます."), byOption: { b: L("こんばんは é para a noite."), c: L("すみません serve para chamar alguém ou pedir desculpas, não para cumprimentar.") } },
            },
            {
              id: "ja.l1.u1.3.e3.study", variantOf: "ja.l1.u1.3.e3", track: "study", type: "multiple_choice", lang: "ja",
              prompt: L("8h, você entra na sala de aula e encontra o professor. O que diz?"),
              targets: [{ itemId: "ja.p.ohayou", facet: "usage" }],
              payload: { question: "8:00", questionLang: "pt-BR", options: [{ id: "a", text: "おはようございます" }, { id: "b", text: "こんばんは" }, { id: "c", text: "すみません" }] },
              answerKey: { correct: "a", explanation: L("Com professores, use sempre a forma educada completa: おはようございます (não só おはよう)."), byOption: { b: L("こんばんは é para a noite."), c: L("すみません pede licença ou desculpas.") } },
            },
            {
              id: "ja.l1.u1.3.e4", type: "multiple_choice", lang: "ja", prompt: L("São 20h e você chega a um jantar. O que diz?"),
              targets: [{ itemId: "ja.p.konbanwa", facet: "usage" }],
              payload: { question: "20:00", questionLang: "pt-BR", options: [{ id: "a", text: "おはようございます" }, { id: "b", text: "こんばんは" }, { id: "c", text: "こんにちは" }] },
              answerKey: { correct: "b", explanation: L("こんばんは é o cumprimento da noite."), byOption: { c: L("こんにちは é usado durante o dia.") } },
            },
            {
              id: "ja.l1.u1.3.e5", type: "audio_to_text", lang: "ja", prompt: L("Ouça e escolha."),
              targets: [{ itemId: "ja.p.arigatou", facet: "listening" }],
              payload: { audioText: "ありがとうございます", options: [{ id: "a", text: "ありがとうございます" }, { id: "b", text: "すみません" }, { id: "c", text: "こんにちは" }] },
              answerKey: { correct: "a", explanation: L("ありがとうございます = muito obrigado(a).") },
            },
            {
              id: "ja.l1.u1.3.e6", type: "fill_blank", lang: "ja", prompt: L("Complete o cumprimento."),
              targets: [{ itemId: "ja.p.konnichiwa", facet: "usage" }],
              payload: { before: "こんにち", after: "", translation: L("Olá."), options: ["は", "わ"] },
              answerKey: {
                accepted: ["は"], model: "は", explanation: L("こんにちは termina com は, que aqui se lê wa."),
                knownErrors: [{ pattern: "わ", tag: "particle.wa_ha", feedback: L("Soa wa, mas escreve-se は.") }],
              },
            },
            {
              id: "ja.l1.u1.3.e7", type: "match_pairs", lang: "ja", prompt: L("Associe cada expressão ao seu sentido."),
              targets: ["ohayou", "konnichiwa", "arigatou", "sumimasen"].map((x) => ({ itemId: `ja.p.${x}`, facet: "meaning_recognition" as const })),
              payload: {
                left: ["おはようございます", "こんにちは", "ありがとうございます", "すみません"].map((t, i) => ({ id: `l${i}`, text: t, lang: "ja" as const })),
                right: ["bom dia", "olá", "obrigado(a)", "com licença"].map((t, i) => ({ id: `r${i}`, text: t, lang: "pt-BR" as const })),
              },
              answerKey: { pairs: { l0: "r0", l1: "r1", l2: "r2", l3: "r3" }, explanation: L("Os quatro cumprimentos básicos.") },
            },
          ],
        },
        // ───────────────────────────── 1.4
        {
          id: "ja.l1.u1.4",
          position: 4,
          title: L("Hiragana: は, ま, わ, を, ん e はじめまして"),
          canDo: L("Apresentar-se dizendo o nome."),
          prerequisites: ["ja.l1.u1.3"],
          blocks: [
            { kind: "character_intro", itemIds: ["ja.kana.ha", "ja.kana.hi", "ja.kana.fu", "ja.kana.he", "ja.kana.ho"] },
            { kind: "character_intro", itemIds: ["ja.kana.ma", "ja.kana.mi", "ja.kana.mu", "ja.kana.me", "ja.kana.mo", "ja.kana.wa", "ja.kana.wo", "ja.kana.n"] },
            { kind: "vocab_intro", itemIds: ["ja.p.hajimemashite", "ja.p.yoroshiku", "ja.w.watashi"] },
            {
              kind: "dialogue",
              title: L("Num evento de intercâmbio"),
              lines: [
                { speaker: "たなか", text: "はじめまして。たなかです。よろしくおねがいします。", romanization: "hajimemashite. tanaka desu. yoroshiku onegaishimasu.", translation: L("Muito prazer. Sou Tanaka. Prazer em conhecê-la.") },
                { speaker: "マリア", text: "はじめまして。マリアです。よろしくおねがいします。", romanization: "hajimemashite. maria desu. yoroshiku onegaishimasu.", translation: L("Muito prazer. Sou Maria. Prazer em conhecê-lo.") },
              ],
            },
            {
              kind: "grammar",
              title: L("X は Y です: \"X é Y\""),
              structure: "X は Y です",
              explanation: L("は marca o tópico (do que se está falando) e です fecha a frase de forma educada. Como partícula, は se lê wa, mas sempre se escreve は. Muitas vezes o tópico わたしは fica implícito: só \"マリアです\" já quer dizer \"sou Maria\"."),
              examples: [
                { text: "わたしは マリアです。", translation: L("Eu sou Maria."), register: "polite" },
                { text: "たなかです。", translation: L("Sou Tanaka."), register: "polite" },
              ],
              contrast: L("Não confunda: a partícula は (wa) e o kana わ (wa) soam igual, mas a partícula sempre se escreve は."),
            },
            { kind: "exercises", exerciseIds: ["ja.l1.u1.4.e1", "ja.l1.u1.4.e2", "ja.l1.u1.4.e3", "ja.l1.u1.4.e4", "ja.l1.u1.4.e5", "ja.l1.u1.4.e6", "ja.l1.u1.4.e7", "ja.l1.u1.4.e8"] },
            {
              kind: "shadowing",
              lines: [{ speaker: "", text: "はじめまして。よろしくおねがいします。", romanization: "hajimemashite. yoroshiku onegaishimasu.", translation: L("Muito prazer. Conto com você."), speechAccept: ["はじめまして。よろしくお願いします。", "初めまして。よろしくお願いします。", "初めまして。宜しくお願いします。"] }],
            },
            { kind: "summary", recap: L("Para se apresentar: はじめまして。(nome)です。よろしくおねがいします。"), itemIds: ["ja.p.hajimemashite", "ja.p.yoroshiku", "ja.w.watashi", "ja.g.wa-desu"] },
          ],
          exercises: [
            {
              id: "ja.l1.u1.4.e1", type: "character_recognition", lang: "ja", prompt: L("Como se lê?"),
              targets: [{ itemId: "ja.kana.fu", facet: "reading" }],
              payload: { char: "ふ", options: [{ id: "fu", text: "fu" }, { id: "mu", text: "mu" }, { id: "ho", text: "ho" }] },
              answerKey: { correct: "fu", explanation: L("ふ (fu): sopra-se com os dois lábios, sem encostar os dentes.") },
            },
            {
              id: "ja.l1.u1.4.e2", type: "character_recognition", lang: "ja", prompt: L("Como se lê?"),
              targets: [{ itemId: "ja.kana.n", facet: "reading" }],
              payload: { char: "ん", options: [{ id: "n", text: "n" }, { id: "wo", text: "o" }, { id: "wa", text: "wa" }] },
              answerKey: { correct: "n", explanation: L("ん é o n sozinho, a única consoante sem vogal.") },
            },
            {
              id: "ja.l1.u1.4.e3", type: "fill_blank", lang: "ja", prompt: L("Complete com a partícula de tópico."),
              targets: [{ itemId: "ja.g.wa-desu", facet: "usage" }],
              payload: { before: "わたし", after: "マリアです。", translation: L("Eu sou Maria."), options: ["は", "わ", "を"] },
              answerKey: {
                accepted: ["は"], model: "は", explanation: L("O tópico é marcado por は (lido wa)."),
                knownErrors: [
                  { pattern: "わ", tag: "particle.wa_ha", feedback: L("Soa wa, mas a partícula se escreve は.") },
                  { pattern: "を", tag: "particle.wo", feedback: L("を marca o objeto de uma ação, não o tópico.") },
                ],
              },
            },
            {
              id: "ja.l1.u1.4.e4", type: "word_order", lang: "ja", prompt: L("Monte a frase: \"Eu sou Tanaka.\""),
              targets: [{ itemId: "ja.g.wa-desu", facet: "usage" }],
              payload: { tokens: ["わたし", "は", "たなか", "です"], translation: L("Eu sou Tanaka.") },
              answerKey: { orders: [["わたし", "は", "たなか", "です"]], explanation: L("Tópico + は + informação + です.") },
            },
            {
              id: "ja.l1.u1.4.e5", type: "roleplay", lang: "ja", prompt: L("Responda à apresentação."),
              targets: [{ itemId: "ja.p.hajimemashite", facet: "usage" }, { itemId: "ja.p.yoroshiku", facet: "usage" }],
              payload: {
                scenario: L("Tanaka se apresenta para você num evento."),
                turns: [
                  { speaker: "npc", name: "たなか", text: "はじめまして。たなかです。", translation: L("Muito prazer. Sou Tanaka.") },
                  { speaker: "learner", options: [{ id: "a", text: "はじめまして。マリアです。" }, { id: "b", text: "こんばんは。すみません。" }] },
                  { speaker: "npc", name: "たなか", text: "よろしくおねがいします。", translation: L("Prazer em conhecê-la.") },
                  { speaker: "learner", options: [{ id: "c", text: "ありがとうございます。" }, { id: "d", text: "よろしくおねがいします。" }] },
                ],
              },
              answerKey: {
                correct: { "1": "a", "3": "d" },
                explanation: L("Responda はじめまして com はじめまして + seu nome, e よろしくおねがいします com よろしくおねがいします."),
                byOption: { b: L("すみません é pedir desculpas; aqui cabe はじめまして."), c: L("ありがとうございます agradece; a resposta natural é repetir よろしくおねがいします.") },
              },
            },
            {
              id: "ja.l1.u1.4.e6", type: "dictation", lang: "ja", prompt: L("Escreva a palavra que ouvir."),
              targets: [{ itemId: "ja.w.watashi", facet: "writing" }],
              payload: { audioText: "わたし" },
              answerKey: { accepted: ["わたし"], model: "わたし", explanation: L("わたし (watashi) = eu.") },
            },
            {
              id: "ja.l1.u1.4.e7", type: "sentence_production", lang: "ja", prompt: L("Você é Tanaka. Apresente-se."),
              targets: [{ itemId: "ja.g.wa-desu", facet: "usage" }, { itemId: "ja.p.hajimemashite", facet: "meaning_recall" }],
              payload: { task: L("Diga \"muito prazer, sou Tanaka\". Pode digitar em romaji."), hints: ["はじめまして", "です"] },
              answerKey: {
                accepted: ["(はじめまして)(わたしは)たなかです(よろしくおねがいします)"],
                model: "はじめまして。たなかです。よろしくおねがいします。",
                explanation: L("はじめまして + nome + です; よろしくおねがいします fecha a apresentação."),
                knownErrors: [{ pattern: "(はじめまして)わたしわたなかです(よろしくおねがいします)", tag: "particle.wa_ha", feedback: L("A partícula de tópico se escreve は, mesmo soando wa.") }],
                unnatural: [{ pattern: "(はじめまして)たなかさんです(よろしくおねがいします)", note: L("Não use さん para si mesmo.") }],
              },
            },
            {
              id: "ja.l1.u1.4.e8", type: "register_choice", lang: "ja", prompt: L("Qual forma usar?"),
              targets: [{ itemId: "ja.p.yoroshiku", facet: "usage" }, { itemId: "ja.g.wa-desu", facet: "usage" }],
              payload: {
                speaker: L("Você (Maria)"),
                listener: L("Um professor que você acabou de conhecer"),
                situation: L("Primeiro dia de um curso de japonês"),
                options: [
                  { id: "a", text: "はじめまして。マリアです。よろしくおねがいします。" },
                  { id: "b", text: "マリアだよ。よろしく。" },
                  { id: "c", text: "はじめまして。マリアさんです。よろしくおねがいします。" },
                ],
              },
              answerKey: {
                correct: "a",
                explanation: L("Com alguém que você acabou de conhecer, e ainda mais um professor, use です e a forma completa よろしくおねがいします."),
                byOption: {
                  b: L("だよ é a forma simples (casual) de です, e よろしく sem おねがいします também é casual: cabe entre amigos, não com um professor no primeiro dia."),
                  c: L("さん é um tratamento de respeito para os outros. Nunca se usa com o próprio nome."),
                },
              },
            },
          ],
        },
        // ───────────────────────────── 1.5
        {
          id: "ja.l1.u1.5",
          position: 5,
          title: L("Hiragana: や, ら, dakuten e de onde você é"),
          canDo: L("Dizer de onde você é."),
          prerequisites: ["ja.l1.u1.4"],
          blocks: [
            { kind: "character_intro", itemIds: ["ja.kana.ya", "ja.kana.yu", "ja.kana.yo", "ja.kana.ra", "ja.kana.ri", "ja.kana.ru", "ja.kana.re", "ja.kana.ro"] },
            {
              kind: "grammar",
              title: L("Dakuten e handakuten"),
              explanation: L("Duas marquinhas (゛, dakuten) deixam o som sonoro: か→が (ga), し→じ (ji), は→ば (ba). A bolinha (゜, handakuten) só vai em は: は→ぱ (pa). Assim, com poucos kana novos, você lê muitas sílabas a mais."),
              examples: [
                { text: "が・じ・ば・ぱ", translation: L("ga, ji, ba, pa") },
                { text: "にほんじん", translation: L("japonês (pessoa)") },
              ],
            },
            { kind: "character_intro", itemIds: ["ja.kana.ga", "ja.kana.ji", "ja.kana.ba", "ja.kana.pa"] },
            { kind: "vocab_intro", itemIds: ["ja.w.nihon", "ja.w.burajiru", "ja.w.jin"] },
            {
              kind: "dialogue",
              lines: [
                { speaker: "たなか", text: "わたしは たなかです。にほんじんです。", romanization: "watashi wa tanaka desu. nihonjin desu.", translation: L("Eu sou Tanaka. Sou japonês.") },
                { speaker: "マリア", text: "わたしは マリアです。ブラジルじんです。", romanization: "watashi wa maria desu. burajirujin desu.", translation: L("Eu sou Maria. Sou brasileira.") },
              ],
            },
            {
              kind: "culture",
              title: L("ブラジル em katakana"),
              text: L("Nomes de países estrangeiros, como ブラジル (Burajiru), são escritos em katakana, o outro silabário. Você vai aprendê-lo na unidade 2; por enquanto, reconheça a palavra pelo formato."),
            },
            { kind: "exercises", exerciseIds: ["ja.l1.u1.5.e1", "ja.l1.u1.5.e2", "ja.l1.u1.5.e3", "ja.l1.u1.5.e4", "ja.l1.u1.5.e5", "ja.l1.u1.5.e6", "ja.l1.u1.5.e7", "ja.l1.u1.5.e8"] },
            { kind: "summary", recap: L("País + じん = pessoa daquele país: にほんじん, ブラジルじん."), itemIds: ["ja.w.nihon", "ja.w.burajiru", "ja.w.jin"] },
          ],
          exercises: [
            {
              id: "ja.l1.u1.5.e1", type: "character_recognition", lang: "ja", prompt: L("Como se lê?"),
              targets: [{ itemId: "ja.kana.ru", facet: "reading" }],
              payload: { char: "る", options: [{ id: "ru", text: "ru" }, { id: "ro", text: "ro" }, { id: "ra", text: "ra" }] },
              answerKey: { correct: "ru", explanation: L("る (ru) tem um laço no fim; ろ (ro) não tem."), byOption: { ro: L("ろ não tem o laço embaixo.") } },
            },
            {
              id: "ja.l1.u1.5.e2", type: "character_recognition", lang: "ja", prompt: L("Como se lê?"),
              targets: [{ itemId: "ja.kana.pa", facet: "reading" }],
              payload: { char: "ぱ", options: [{ id: "pa", text: "pa" }, { id: "ba", text: "ba" }, { id: "ha", text: "ha" }] },
              answerKey: { correct: "pa", explanation: L("A bolinha (゜) transforma は em ぱ (pa)."), byOption: { ba: L("ば (ba) tem duas marquinhas, não a bolinha.") } },
            },
            {
              id: "ja.l1.u1.5.e3", type: "multiple_choice", lang: "ja", prompt: L("O que significa?"),
              targets: [{ itemId: "ja.w.jin", facet: "meaning_recognition" }, { itemId: "ja.w.burajiru", facet: "meaning_recognition" }],
              payload: { question: "ブラジルじん", questionLang: "ja", options: [{ id: "a", text: "brasileiro(a)" }, { id: "b", text: "Brasil" }, { id: "c", text: "japonês(a)" }] },
              answerKey: { correct: "a", explanation: L("ブラジル (Brasil) + じん (pessoa) = brasileiro(a)."), byOption: { b: L("Brasil sozinho é ブラジル; じん indica a pessoa.") } },
            },
            {
              id: "ja.l1.u1.5.e4", type: "fill_blank", lang: "ja", prompt: L("Complete: \"Sou japonês.\""),
              targets: [{ itemId: "ja.w.jin", facet: "meaning_recall" }],
              payload: { before: "わたしは にほん", after: "です。", translation: L("Eu sou japonês."), options: ["じん", "さん"] },
              answerKey: {
                accepted: ["じん"], model: "じん", explanation: L("にほん + じん = japonês (pessoa)."),
                knownErrors: [{ pattern: "さん", tag: "suffix.san_self", feedback: L("さん é tratamento para outras pessoas, não indica nacionalidade.") }],
              },
            },
            {
              id: "ja.l1.u1.5.e5", type: "audio_to_text", lang: "ja", prompt: L("Ouça e escolha."),
              targets: [{ itemId: "ja.w.nihon", facet: "listening" }],
              payload: { audioText: "にほんじん", options: [{ id: "a", text: "にほんじん" }, { id: "b", text: "ブラジルじん" }, { id: "c", text: "にほん" }] },
              answerKey: { correct: "a", explanation: L("にほんじん = japonês (pessoa)."), byOption: { c: L("Ouça o final: じん.") } },
            },
            {
              id: "ja.l1.u1.5.e6", type: "sentence_production", lang: "ja", prompt: L("Diga que você é brasileiro(a)."),
              targets: [{ itemId: "ja.w.jin", facet: "meaning_recall" }, { itemId: "ja.g.wa-desu", facet: "usage" }],
              payload: { task: L("Diga \"Eu sou brasileiro(a).\" Pode digitar em romaji."), hints: ["ブラジル", "じん"] },
              answerKey: {
                accepted: ["(わたしは)ブラジルじんです"],
                model: "わたしは ブラジルじんです。",
                explanation: L("(わたしは) + país + じん + です."),
                knownErrors: [{ pattern: "(わたしは)ブラジルです", tag: "suffix.jin_missing", feedback: L("ブラジルです diz \"é o Brasil\"; para a pessoa, use ブラジルじん.") }],
              },
            },
            {
              id: "ja.l1.u1.5.e7", type: "dictation", lang: "ja", prompt: L("Escreva a palavra que ouvir."),
              targets: [{ itemId: "ja.w.nihon", facet: "writing" }],
              payload: { audioText: "にほん" },
              answerKey: { accepted: ["にほん"], model: "にほん", explanation: L("にほん (nihon) = Japão.") },
            },
            {
              id: "ja.l1.u1.5.e8", type: "register_choice", lang: "ja", prompt: L("Qual forma usar?"),
              targets: [{ itemId: "ja.g.wa-desu", facet: "usage" }],
              payload: {
                speaker: L("Você (Maria)"),
                listener: L("A recepcionista de um hotel"),
                situation: L("No check-in, ela pergunta a sua nacionalidade"),
                options: [
                  { id: "a", text: "ブラジルじんです。" },
                  { id: "b", text: "ブラジルじんだよ。" },
                ],
              },
              answerKey: {
                correct: "a",
                explanation: L("Com desconhecidos e em atendimento, a frase termina com です, a forma educada."),
                byOption: { b: L("だよ é a forma simples (casual) de です. Com uma funcionária de hotel que você não conhece, soa íntimo demais.") },
              },
            },
          ],
        },
        // ───────────────────────────── 1.6
        {
          id: "ja.l1.u1.6",
          position: 6,
          title: L("Perguntas e profissões"),
          canDo: L("Perguntar e responder sobre profissão, com sim e não."),
          prerequisites: ["ja.l1.u1.5"],
          blocks: [
            { kind: "vocab_intro", itemIds: ["ja.w.gakusei", "ja.w.kaishain", "ja.w.sensei", "ja.w.nihongo", "ja.p.hai", "ja.p.iie", "ja.p.soudesuka"] },
            {
              kind: "dialogue",
              lines: [
                { speaker: "たなか", text: "マリアさんは がくせいですか。", romanization: "maria-san wa gakusei desu ka.", translation: L("Maria, você é estudante?") },
                { speaker: "マリア", text: "はい、がくせいです。たなかさんは？", romanization: "hai, gakusei desu. tanaka-san wa?", translation: L("Sim, sou estudante. E você, Tanaka?") },
                { speaker: "たなか", text: "わたしは かいしゃいんです。がくせいじゃないです。", romanization: "watashi wa kaishain desu. gakusei janai desu.", translation: L("Eu sou funcionário de empresa. Não sou estudante.") },
                { speaker: "マリア", text: "そうですか。", romanization: "sō desu ka.", translation: L("Ah, entendi.") },
              ],
            },
            {
              kind: "grammar",
              title: L("Pergunta com か"),
              structure: "X は Y ですか",
              explanation: L("Basta pôr か no fim para virar pergunta, sem mudar a ordem. Em japonês não se usa \"você\" com frequência: chama-se a pessoa pelo nome + さん."),
              examples: [{ text: "マリアさんは がくせいですか。", translation: L("Maria, você é estudante?"), register: "polite" }],
            },
            {
              kind: "grammar",
              title: L("Negativa: じゃないです"),
              structure: "X は Y じゃないです",
              explanation: L("です vira じゃないです na negativa educada. ではありません é ainda mais formal e também está correto."),
              examples: [
                { text: "がくせいじゃないです。", translation: L("Não sou estudante."), register: "polite" },
                { text: "がくせいではありません。", translation: L("Não sou estudante. (mais formal)"), register: "formal" },
              ],
            },
            {
              kind: "grammar",
              title: L("A の B: \"B de A\""),
              structure: "A の B",
              explanation: L("の liga dois substantivos; o segundo é o principal. にほんごの せんせい = professor de japonês. A ordem é inversa à do português."),
              examples: [{ text: "にほんごの せんせいです。", translation: L("Sou professor(a) de japonês.") }],
            },
            { kind: "exercises", exerciseIds: ["ja.l1.u1.6.e1", "ja.l1.u1.6.e2", "ja.l1.u1.6.e3", "ja.l1.u1.6.e4", "ja.l1.u1.6.e5", "ja.l1.u1.6.e6", "ja.l1.u1.6.e7", "ja.l1.u1.6.e8"] },
            { kind: "summary", recap: L("か faz pergunta, じゃないです nega, の liga substantivos. Nunca use さん para si mesmo."), itemIds: ["ja.g.ka", "ja.g.janai", "ja.g.no", "ja.w.gakusei", "ja.w.kaishain", "ja.w.sensei"] },
          ],
          exercises: [
            {
              id: "ja.l1.u1.6.e1", type: "multiple_choice", lang: "ja", prompt: L("O que significa?"),
              targets: [{ itemId: "ja.w.kaishain", facet: "meaning_recognition" }],
              payload: { question: "かいしゃいん", questionLang: "ja", options: [{ id: "a", text: "funcionário(a) de empresa" }, { id: "b", text: "professor(a)" }, { id: "c", text: "estudante" }] },
              answerKey: { correct: "a", explanation: L("かいしゃいん = funcionário de empresa (かいしゃ = empresa)."), byOption: { b: L("Professor é せんせい."), c: L("Estudante é がくせい.") } },
            },
            {
              id: "ja.l1.u1.6.e2", type: "fill_blank", lang: "ja", prompt: L("Transforme em pergunta."),
              targets: [{ itemId: "ja.g.ka", facet: "usage" }],
              payload: { before: "マリアさんは がくせいです", after: "。", translation: L("Maria, você é estudante?"), options: ["か", "の", "は"] },
              answerKey: { accepted: ["か"], model: "か", explanation: L("か no fim transforma a frase em pergunta."), knownErrors: [{ pattern: "の", tag: "particle.no_ka", feedback: L("の liga substantivos; a pergunta educada usa か.") }] },
            },
            {
              id: "ja.l1.u1.6.e3", type: "conjugation", lang: "ja", prompt: L("Passe para a negativa educada."),
              targets: [{ itemId: "ja.g.janai", facet: "usage" }],
              payload: { base: "がくせいです", form: L("negativa educada (não sou estudante)") },
              answerKey: {
                accepted: ["がくせい{じゃないです|じゃありません|ではありません}"],
                model: "がくせいじゃないです",
                explanation: L("です → じゃないです. ではありません é mais formal e também está certo."),
                knownErrors: [{ pattern: "がくせいないです", tag: "negation.janai", feedback: L("Falta じゃ: a negativa de です é じゃないです.") }],
              },
            },
            {
              id: "ja.l1.u1.6.e4", type: "error_identification", lang: "ja", prompt: L("Toque no trecho com erro."),
              targets: [{ itemId: "ja.g.san", facet: "usage" }],
              payload: { segments: ["はじめまして。", "マリアさんです。", "よろしくおねがいします。"], translation: L("Muito prazer. Sou Maria. Conto com você.") },
              answerKey: { wrongIndex: 1, correction: "マリアです。", tag: "suffix.san_self", explanation: L("さん é respeito pelos outros; usar com o próprio nome soa estranho.") },
            },
            {
              id: "ja.l1.u1.6.e5", type: "contextual_translation", lang: "ja", prompt: L("Responda em japonês."),
              targets: [{ itemId: "ja.g.janai", facet: "usage" }, { itemId: "ja.p.iie", facet: "meaning_recall" }],
              payload: { situation: L("Alguém pergunta se você é professor(a). Você não é."), source: L("Não, não sou professor(a).") },
              answerKey: {
                accepted: ["いいえ(わたしは)せんせい{じゃないです|じゃありません|ではありません}"],
                model: "いいえ、せんせいじゃないです。",
                explanation: L("いいえ + せんせい + じゃないです."),
              },
            },
            {
              id: "ja.l1.u1.6.e6", type: "audio_to_text", lang: "ja", prompt: L("Ouça e escolha."),
              targets: [{ itemId: "ja.g.no", facet: "meaning_recognition" }, { itemId: "ja.w.nihongo", facet: "listening" }],
              payload: { audioText: "にほんごの せんせいです", options: [{ id: "a", text: "にほんごの せんせいです" }, { id: "b", text: "にほんじんの せんせいです" }, { id: "c", text: "にほんごの がくせいです" }] },
              answerKey: { correct: "a", explanation: L("にほんごの せんせい = professor de japonês.") },
            },
            {
              id: "ja.l1.u1.6.e7", type: "roleplay", lang: "ja", prompt: L("Converse com Tanaka."),
              targets: [{ itemId: "ja.p.hai", facet: "usage" }, { itemId: "ja.p.soudesuka", facet: "usage" }],
              payload: {
                scenario: L("Tanaka quer saber o que você faz. Você é estudante."),
                turns: [
                  { speaker: "npc", name: "たなか", text: "マリアさんは がくせいですか。", translation: L("Maria, você é estudante?") },
                  { speaker: "learner", options: [{ id: "a", text: "はい、がくせいです。" }, { id: "b", text: "はい、がくせいじゃないです。" }] },
                  { speaker: "npc", name: "たなか", text: "わたしは かいしゃいんです。", translation: L("Eu sou funcionário de empresa.") },
                  { speaker: "learner", options: [{ id: "c", text: "そうですか。" }, { id: "d", text: "すみません。" }] },
                ],
              },
              answerKey: {
                correct: { "1": "a", "3": "c" },
                explanation: L("はい confirma; そうですか mostra que você entendeu."),
                byOption: { b: L("はい com じゃないです se contradiz: \"sim, não sou\"."), d: L("すみません pede desculpas; aqui cabe そうですか.") },
              },
            },
            {
              id: "ja.l1.u1.6.e8", type: "register_choice", lang: "ja", prompt: L("Qual forma usar?"),
              targets: [{ itemId: "ja.g.ka", facet: "usage" }, { itemId: "ja.g.san", facet: "usage" }],
              payload: {
                speaker: L("Você, no primeiro dia de estágio"),
                listener: L("Tanaka, um colega mais velho da empresa"),
                situation: L("Você quer saber se ele é funcionário da empresa"),
                options: [
                  { id: "a", text: "たなかさんは かいしゃいんですか。" },
                  { id: "b", text: "たなかさん、かいしゃいん？" },
                  { id: "c", text: "たなかは かいしゃいんですか。" },
                ],
              },
              answerKey: {
                correct: "a",
                explanation: L("Com um colega mais velho no trabalho: nome + さん e pergunta educada com ですか."),
                byOption: {
                  b: L("Sem です e só com a entonação, a pergunta fica casual: serve entre amigos, não com um colega mais velho que você acabou de conhecer."),
                  c: L("Sem さん, chamar alguém pelo sobrenome soa rude. Para os outros, use sempre o nome + さん."),
                },
              },
            },
          ],
        },
        // ───────────────────────────── 1.7
        {
          id: "ja.l1.u1.7",
          position: 7,
          title: L("Consolidação: evento de intercâmbio"),
          canDo: L("Apresentar-se e conversar sobre origem e profissão num evento."),
          prerequisites: ["ja.l1.u1.6"],
          blocks: [
            {
              kind: "culture",
              title: L("Como se apresentar no Japão"),
              text: L("Ao se apresentar, faz-se uma leve reverência. Em situações de trabalho, usa-se o sobrenome + さん, e cartões de visita (めいし) são entregues com as duas mãos. Entre estudantes, o clima é mais leve, mas はじめまして e よろしくおねがいします continuam."),
            },
            {
              kind: "dialogue",
              title: L("Conversa completa"),
              lines: [
                { speaker: "やまだ", text: "はじめまして。やまだです。", romanization: "hajimemashite. yamada desu.", translation: L("Muito prazer. Sou Yamada.") },
                { speaker: "マリア", text: "はじめまして。マリアです。ブラジルじんです。", romanization: "hajimemashite. maria desu. burajirujin desu.", translation: L("Muito prazer. Sou Maria. Sou brasileira.") },
                { speaker: "やまだ", text: "マリアさんは がくせいですか。", romanization: "maria-san wa gakusei desu ka.", translation: L("Você é estudante?") },
                { speaker: "マリア", text: "はい、にほんごの がくせいです。やまださんは？", romanization: "hai, nihongo no gakusei desu. yamada-san wa?", translation: L("Sim, sou estudante de japonês. E você?") },
                { speaker: "やまだ", text: "わたしは にほんごの せんせいです。よろしくおねがいします。", romanization: "watashi wa nihongo no sensei desu. yoroshiku onegaishimasu.", translation: L("Eu sou professor de japonês. Prazer.") },
              ],
            },
            { kind: "exercises", exerciseIds: ["ja.l1.u1.7.e1", "ja.l1.u1.7.e2", "ja.l1.u1.7.e3", "ja.l1.u1.7.e4", "ja.l1.u1.7.e5", "ja.l1.u1.7.e6", "ja.l1.u1.7.e7"] },
            { kind: "summary", recap: L("Você consegue se apresentar, dizer de onde é e o que faz, e perguntar o mesmo. Isso é a tarefa can-do da unidade 1."), itemIds: [] },
          ],
          exercises: [
            {
              id: "ja.l1.u1.7.e1", type: "roleplay", lang: "ja", prompt: L("Converse com Yamada."),
              targets: [{ itemId: "ja.p.hajimemashite", facet: "usage" }, { itemId: "ja.w.jin", facet: "meaning_recall" }, { itemId: "ja.g.ka", facet: "usage" }],
              payload: {
                scenario: L("Num evento de intercâmbio, Yamada vem falar com você."),
                turns: [
                  { speaker: "npc", name: "やまだ", text: "はじめまして。やまだです。", translation: L("Muito prazer. Sou Yamada.") },
                  { speaker: "learner", options: [{ id: "a", text: "はじめまして。マリアです。" }, { id: "b", text: "はい、マリアです。" }] },
                  { speaker: "npc", name: "やまだ", text: "マリアさんは にほんじんですか。", translation: L("Você é japonesa?") },
                  { speaker: "learner", options: [{ id: "c", text: "いいえ、ブラジルじんです。" }, { id: "d", text: "はい、ブラジルです。" }] },
                  { speaker: "npc", name: "やまだ", text: "そうですか。", translation: L("Ah, entendi.") },
                  { speaker: "learner", options: [{ id: "e", text: "やまださんは がくせいですか。" }, { id: "f", text: "わたしは やまださんです。" }] },
                ],
              },
              answerKey: {
                correct: { "1": "a", "3": "c", "5": "e" },
                explanation: L("Apresente-se, corrija com いいえ e devolva a pergunta com o nome + さん + か."),
                byOption: { b: L("はい responde a uma pergunta; aqui a apresentação pede はじめまして."), d: L("ブラジルです diz \"é o Brasil\"; para você, ブラジルじんです. E não é はい: você não é japonesa."), f: L("Isso diz \"eu sou o Yamada\".") },
              },
            },
            {
              id: "ja.l1.u1.7.e2", type: "sentence_production", lang: "ja", prompt: L("Apresentação completa."),
              targets: [{ itemId: "ja.g.wa-desu", facet: "usage" }, { itemId: "ja.w.gakusei", facet: "meaning_recall" }],
              payload: { task: L("Você é Tanaka, estudante. Diga: \"Muito prazer. Sou Tanaka. Sou estudante.\""), hints: ["はじめまして", "がくせい"] },
              answerKey: {
                accepted: ["(はじめまして)(わたしは)たなかです(わたしは)がくせいです(よろしくおねがいします)"],
                model: "はじめまして。たなかです。がくせいです。",
                explanation: L("Uma informação por frase, cada uma fechada com です."),
              },
            },
            {
              id: "ja.l1.u1.7.e3", type: "dictation", lang: "ja", prompt: L("Escreva a palavra que ouvir."),
              targets: [{ itemId: "ja.w.gakusei", facet: "writing" }],
              payload: { audioText: "がくせい" },
              answerKey: { accepted: ["がくせい"], model: "がくせい", explanation: L("がくせい (gakusei) = estudante. Repare no dakuten em が.") },
            },
            {
              id: "ja.l1.u1.7.e4", type: "word_order", lang: "ja", prompt: L("Monte a pergunta: \"Tanaka, você é funcionário de empresa?\""),
              targets: [{ itemId: "ja.g.ka", facet: "usage" }],
              payload: { tokens: ["たなかさん", "は", "かいしゃいん", "ですか"], translation: L("Tanaka, você é funcionário de empresa?") },
              answerKey: { orders: [["たなかさん", "は", "かいしゃいん", "ですか"]], explanation: L("A ordem não muda na pergunta: só se acrescenta か.") },
            },
            {
              id: "ja.l1.u1.7.e5", type: "multiple_choice", lang: "ja", prompt: L("O que Yamada quer dizer?"),
              targets: [{ itemId: "ja.g.no", facet: "meaning_recognition" }],
              payload: { question: "にほんごの せんせいです。", questionLang: "ja", options: [{ id: "a", text: "Sou professor de japonês." }, { id: "b", text: "Sou um professor japonês." }, { id: "c", text: "Sou estudante de japonês." }] },
              answerKey: { correct: "a", explanation: L("にほんご (língua japonesa) の せんせい = professor de japonês."), byOption: { b: L("\"Professor japonês\" seria にほんじんの せんせい.") } },
            },
            {
              id: "ja.l1.u1.7.e6", type: "error_identification", lang: "ja", prompt: L("Toque no trecho com erro."),
              targets: [{ itemId: "ja.g.wa-desu", facet: "usage" }],
              payload: { segments: ["わたしわ", "ブラジルじん", "です。"], translation: L("Eu sou brasileiro(a).") },
              answerKey: { wrongIndex: 0, correction: "わたしは", tag: "particle.wa_ha", explanation: L("A partícula de tópico se escreve は, mesmo soando wa.") },
            },
            {
              id: "ja.l1.u1.7.e7", type: "register_choice", lang: "ja", prompt: L("Qual forma usar?"),
              targets: [{ itemId: "ja.p.hai", facet: "usage" }, { itemId: "ja.g.no", facet: "usage" }],
              payload: {
                speaker: L("Você (Maria)"),
                listener: L("Yamada, o seu professor de japonês"),
                situation: L("Ele pergunta: マリアさんは にほんごの がくせいですか。"),
                options: [
                  { id: "a", text: "はい、にほんごの がくせいです。" },
                  { id: "b", text: "うん、にほんごの がくせいだよ。" },
                ],
              },
              answerKey: {
                correct: "a",
                explanation: L("Com o professor, responda com はい e termine com です."),
                byOption: { b: L("うん (sim casual) e だよ (forma simples de です) são para amigos próximos. Com um professor, soam desrespeitosos.") },
              },
            },
          ],
        },
        // ───────────────────────────── Avaliação
        {
          id: "ja.l1.u1.a",
          position: 8,
          title: L("Avaliação da unidade 1"),
          canDo: L("Mostrar o que você aprendeu em leitura, escuta, vocabulário e gramática."),
          prerequisites: ["ja.l1.u1.7"],
          isAssessment: true,
          blocks: [
            { kind: "exercises", exerciseIds: ["ja.l1.u1.a.e1", "ja.l1.u1.a.e2", "ja.l1.u1.a.e3", "ja.l1.u1.a.e4", "ja.l1.u1.a.e5", "ja.l1.u1.a.e6", "ja.l1.u1.a.e7", "ja.l1.u1.a.e8"] },
            { kind: "summary", recap: L("Os itens que você errou entraram nas suas revisões."), itemIds: [] },
          ],
          exercises: [
            {
              id: "ja.l1.u1.a.e1", type: "character_recognition", lang: "ja", prompt: L("Como se lê?"),
              targets: [{ itemId: "ja.kana.ne", facet: "reading" }],
              payload: { char: "ね", options: [{ id: "ne", text: "ne" }, { id: "nu", text: "nu" }, { id: "re", text: "re" }] },
              answerKey: { correct: "ne", explanation: L("ね (ne): o gato com o rabo enrolado."), byOption: { re: L("れ (re) não tem o laço no final.") } },
            },
            {
              id: "ja.l1.u1.a.e2", type: "audio_to_text", lang: "ja", prompt: L("Ouça e escolha."),
              targets: [{ itemId: "ja.p.sumimasen", facet: "listening" }],
              payload: { audioText: "すみません", options: [{ id: "a", text: "すみません" }, { id: "b", text: "そうですか" }, { id: "c", text: "こんばんは" }] },
              answerKey: { correct: "a", explanation: L("すみません = com licença / desculpe.") },
            },
            {
              id: "ja.l1.u1.a.e3", type: "multiple_choice", lang: "ja", prompt: L("Como se diz \"professor(a)\"?"),
              targets: [{ itemId: "ja.w.sensei", facet: "meaning_recall" }],
              payload: { question: "professor(a)", questionLang: "pt-BR", options: [{ id: "a", text: "せんせい" }, { id: "b", text: "がくせい" }, { id: "c", text: "かいしゃいん" }] },
              answerKey: { correct: "a", explanation: L("せんせい = professor(a).") },
            },
            {
              id: "ja.l1.u1.a.e4", type: "fill_blank", lang: "ja", prompt: L("Complete com a partícula certa."),
              targets: [{ itemId: "ja.g.no", facet: "usage" }],
              payload: { before: "にほんご", after: "せんせいです。", translation: L("Sou professor(a) de japonês."), options: ["の", "は", "か"] },
              answerKey: { accepted: ["の"], model: "の", explanation: L("の liga os dois substantivos: professor de japonês."), knownErrors: [{ pattern: "は", tag: "particle.no_wa", feedback: L("は marcaria o tópico; aqui é \"professor DE japonês\".") }] },
            },
            {
              id: "ja.l1.u1.a.e5", type: "dictation", lang: "ja", prompt: L("Escreva o que ouvir."),
              targets: [{ itemId: "ja.w.sushi", facet: "writing" }],
              payload: { audioText: "すし" },
              answerKey: { accepted: ["すし"], model: "すし", explanation: L("すし (sushi).") },
            },
            {
              id: "ja.l1.u1.a.e6", type: "conjugation", lang: "ja", prompt: L("Passe para a negativa educada."),
              targets: [{ itemId: "ja.g.janai", facet: "usage" }],
              payload: { base: "にほんじんです", form: L("negativa educada (não sou japonês)") },
              answerKey: { accepted: ["にほんじん{じゃないです|じゃありません|ではありません}"], model: "にほんじんじゃないです", explanation: L("です → じゃないです.") },
            },
            {
              id: "ja.l1.u1.a.e7", type: "match_pairs", lang: "ja", prompt: L("Associe."),
              targets: [{ itemId: "ja.w.asa", facet: "meaning_recognition" }, { itemId: "ja.w.kasa", facet: "meaning_recognition" }, { itemId: "ja.w.isu", facet: "meaning_recognition" }],
              payload: {
                left: ["あさ", "かさ", "いす"].map((t, i) => ({ id: `l${i}`, text: t, lang: "ja" as const })),
                right: ["manhã", "guarda-chuva", "cadeira"].map((t, i) => ({ id: `r${i}`, text: t, lang: "pt-BR" as const })),
              },
              answerKey: { pairs: { l0: "r0", l1: "r1", l2: "r2" }, explanation: L("あさ manhã · かさ guarda-chuva · いす cadeira.") },
            },
            {
              id: "ja.l1.u1.a.e8", type: "contextual_translation", lang: "ja", prompt: L("Responda em japonês."),
              targets: [{ itemId: "ja.g.ka", facet: "usage" }, { itemId: "ja.w.jin", facet: "meaning_recall" }],
              payload: { situation: L("Você quer saber se Tanaka é japonês."), source: L("Tanaka, você é japonês?") },
              answerKey: { accepted: ["たなかさんは にほんじんですか"], model: "たなかさんは にほんじんですか。", explanation: L("Nome + さん + は + にほんじん + ですか.") },
            },
          ],
        },
      ],
    },
  ],
};
