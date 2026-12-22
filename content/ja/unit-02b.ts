/**
 * Japonês — Unidade 2, aulas 2.5 a 2.8: fim do katakana, números, preços e o café.
 * Ver docs/JAPANESE_CURRICULUM.md. STATUS: não revisado por falante nativo.
 */
import { byTrack, exercises, lesson, type Txt } from "../authoring";

const x = exercises("ja");

const l5 = lesson("ja", {
  id: "ja.l1.u2.5",
  position: 5,
  title: ["Katakana 3: o que é isto?", "Katakana 3: what is this?"],
  canDo: ["Ler um cardápio em katakana e perguntar o que é com これ, それ e あれ.", "Read a katakana menu and ask what things are with これ, それ and あれ."],
  after: ["ja.l1.u2.4"],
  steps: [
    { chars: ["kata.ma", "kata.mi", "kata.mu", "kata.me", "kata.mo"] },
    { ex: [x.read(1, "kata.me:r", "メ", "me|nu|ma", ["メ = me. ヌ tem um traço a mais em cima.", "メ = me. ヌ has an extra stroke on top."])] },
    { chars: ["kata.ra", "kata.ri", "kata.ru", "kata.re", "kata.ro"] },
    { ex: [x.read(2, "kata.ra:r", "ラ", "ra|wa|fu", ["ラ = ra: ワ e フ não têm o traço de cima separado.", "ラ = ra: ワ and フ don't have the separate stroke on top."])] },
    { chars: ["kata.ya", "kata.yu", "kata.yo", "kata.wa", "kata.n"] },
    { ex: [x.read(3, "kata.n:r", "ン", "n|so|shi", ["ン = n: a curva sobe. Em ソ ela desce.", "ン = n: the curve goes up. In ソ it goes down."])] },
    {
      grammar: {
        title: ["Marquinhas e kana pequenos também valem aqui", "Marks and small kana work here too"],
        text: [
          "Tudo o que você aprendeu no hiragana funciona igual: ハ vira パ com a bolinha, シ vira ジ com as marquinhas, e ャ, ュ, ョ e ッ pequenos fazem o mesmo papel.",
          "Everything you learned in hiragana works the same way: ハ becomes パ with the circle, シ becomes ジ with the marks, and small ャ, ュ, ョ and ッ play the same role.",
        ],
        structure: "ハ→パ　シ→ジ　ニ＋ュ＝ニュ",
        examples: [["パン", ["pão (pan)", "bread (pan)"]], ["ジュース", ["suco (jūsu)", "juice (jūsu)"]]],
      },
    },
    { words: ["w.pan", "w.raamen", "w.menyuu", "w.juusu", "w.sarada"] },
    {
      ex: [
        x.match(4, "w.raamen:mr w.juusu:mr w.sarada:mr", [["ラーメン", ["lámen", "ramen"]], ["ジュース", ["suco", "juice"]], ["サラダ", ["salada", "salad"]]], ["ラーメン lámen · ジュース suco · サラダ salada.", "ラーメン ramen · ジュース juice · サラダ salad."]),
        x.dictation(5, "w.pan:w", "パン", ["パン (pan) veio do português \"pão\".", "パン (pan) came from the Portuguese \"pão\"."], { script: "katakana" }),
      ],
    },
    { words: ["p.nandesuka"] },
    {
      grammar: {
        title: ["これ, それ, あれ", "これ, それ, あれ"],
        text: [
          "これ é o que está perto de quem fala. それ é o que está perto de quem ouve. あれ é o que está longe dos dois. Quando você pergunta com それ, a pessoa costuma responder com これ, porque para ela está perto.",
          "これ is what's near the speaker. それ is what's near the listener. あれ is what's far from both. When you ask with それ, the other person usually answers with これ, because it's near them.",
        ],
        structure: "これ / それ / あれ は なんですか。",
        examples: [["これは なんですか。", ["O que é isto? (perto de mim)", "What's this? (near me)"]], ["それは ジュースです。", ["Isso é suco. (perto de você)", "That's juice. (near you)"]], ["あれは メニューですか。", ["Aquilo é o cardápio?", "Is that over there the menu?"]]],
        contrast: ["Em português falado, \"isso\" serve para quase tudo. Em japonês, a posição de quem ouve decide entre これ e それ.", "English \"that\" covers two cases. Japanese separates them: それ is near the listener, あれ is far from both."],
      },
    },
    {
      ex: [
        x.choice(6, "g.kosoa:um", ["O copo está na mão do seu amigo, do outro lado da mesa. Como você pergunta?", "The glass is in your friend's hand, across the table. How do you ask?"], ["O que é isso?", "What's that?"], ["それは なんですか。", "これは なんですか。", "あれは なんですか。"], ["Está perto de quem ouve: それ.", "It's near the listener: それ."], [["これ seria algo perto de você.", "これ would be something near you."], ["あれ seria algo longe dos dois.", "あれ would be something far from both of you."]]),
        x.gap(7, "g.kosoa:u", ["Você aponta para a foto no cardápio que está na sua mão.", "You point at a photo on the menu in your hand."], "", "を ください。", ["Quero este, por favor.", "This one, please."], "これ|それ|あれ", ["O cardápio está com você: これ.", "The menu is in your hands: これ."], { それ: ["demo.distance", ["それ é o que está perto de quem ouve.", "それ is what's near the listener."]], あれ: ["demo.distance", ["あれ é o que está longe dos dois.", "あれ is what's far from both."]] }),
        byTrack(
          x.produce(8, "g.kosoa:u p.nandesuka:u", ["Pergunte em japonês.", "Ask in Japanese."], ["Na casa de um amigo, há um prato que você não conhece bem na sua frente. Pergunte o que é.", "At a friend's house, there's a dish you don't know right in front of you. Ask what it is."], ["これ", "なん"], "これは なんですか。", ["(すみません)これ({は|って}){なんですか|なんでしょうか}"], ["Está perto de você: これ. Depois は なんですか.", "It's near you: これ. Then は なんですか."], { known: { "{それ|あれ}は{なん|何}ですか": ["demo.distance", ["O prato está na sua frente: これ.", "The dish is right in front of you: これ."]] }, unnatural: { "これ(は){なに|何}": ["Entre amigos está ótimo. Com quem você não conhece bem, use なんですか.", "Fine among friends. With people you don't know well, use なんですか."] } }),
          {
            travel: x.produce(8, "g.kosoa:u p.nandesuka:u", ["Pergunte em japonês.", "Ask in Japanese."], ["No mercado, você pega uma fruta que nunca viu. Pergunte ao vendedor o que é.", "At the market, you pick up a fruit you've never seen. Ask the seller what it is."], ["これ", "なん"], "これは なんですか。", ["(すみません)これ({は|って}){なんですか|なんでしょうか}"], ["Está na sua mão: これ. Depois は なんですか.", "It's in your hand: これ. Then は なんですか."], { known: { "{それ|あれ}は{なん|何}ですか": ["demo.distance", ["A fruta está na sua mão: これ.", "The fruit is in your hand: これ."]] } }),
            study: x.produce(8, "g.kosoa:u p.nandesuka:u", ["Pergunte em japonês.", "Ask in Japanese."], ["Na aula, há uma palavra no seu livro que você não entende. Mostre à professora e pergunte o que é.", "In class, there's a word in your book you don't understand. Show your teacher and ask what it is."], ["これ", "なん"], "これは なんですか。", ["(せんせい)(すみません)これ({は|って}){なんですか|なんでしょうか}", "すみませんせんせいこれ(は)なんですか"], ["O livro está com você: これ. Depois は なんですか.", "The book is with you: これ. Then は なんですか."], { known: { "{それ|あれ}は{なん|何}ですか": ["demo.distance", ["O livro está com você: これ.", "The book is with you: これ."]] } }),
          },
        ),
      ],
    },
    { speak: [["マリア", "すみません。これは なんですか。", "sumimasen. kore wa nan desu ka.", ["Com licença. O que é isto?", "Excuse me. What is this?"], ["すみません。これは何ですか。"]]] },
    { recap: ["O katakana está completo. E, quando não souber o nome, aponte: これを ください.", "Katakana is complete. And when you don't know the name, point: これを ください."], items: ["w.pan", "w.menyuu", "g.kosoa"] },
  ],
});

const l6 = lesson("ja", {
  id: "ja.l1.u2.6",
  position: 6,
  title: ["Números e quantidades", "Numbers and quantities"],
  canDo: ["Contar até 100 e pedir uma, duas ou três unidades.", "Count to 100 and ask for one, two or three of something."],
  after: ["ja.l1.u2.5"],
  steps: [
    { words: ["w.1", "w.2", "w.3", "w.4", "w.5"] },
    { ex: [x.match(1, "w.1:m w.3:m w.5:m", [["いち", ["1", "1"]], ["さん", ["3", "3"]], ["ご", ["5", "5"]]], ["いち 1 · さん 3 · ご 5.", "いち 1 · さん 3 · ご 5."])] },
    { words: ["w.6", "w.7", "w.8", "w.9", "w.10"] },
    {
      ex: [
        x.hear(2, "w.8:l", "はち", "はち|いち|なな", ["はち (hachi) = 8. いち (ichi) = 1.", "はち (hachi) = 8. いち (ichi) = 1."]),
        x.choice(3, "w.7:cr", ["Qual é o 7?", "Which one is 7?"], ["7", "7"], ["なな", "よん", "きゅう"], ["なな = 7. よん = 4. きゅう = 9.", "なな = 7. よん = 4. きゅう = 9."]),
      ],
    },
    {
      grammar: {
        title: ["De 11 a 100", "From 11 to 100"],
        text: [
          "Some e multiplique. 11 é dez-um: じゅういち. 20 é dois-dez: にじゅう. 35 é três-dez-cinco: さんじゅうご. 100 é ひゃく. 4, 7 e 9 também têm as formas し, しち e く, usadas em algumas palavras fixas. Para contar e dizer preços, prefira よん, なな e きゅう.",
          "Add and multiply. 11 is ten-one: じゅういち. 20 is two-ten: にじゅう. 35 is three-ten-five: さんじゅうご. 100 is ひゃく. 4, 7 and 9 also have the forms し, しち and く, used in some fixed words. For counting and prices, prefer よん, なな and きゅう.",
        ],
        structure: "さん＋じゅう＋ご＝35",
        examples: [["じゅうに", ["12", "12"]], ["よんじゅう", ["40", "40"]], ["ななじゅうはち", ["78", "78"]]],
      },
    },
    {
      ex: [
        x.choice(4, "w.2:m w.10:m", ["Que número é este?", "What number is this?"], "にじゅう", [["20", "20"], ["12", "12"], ["22", "22"]], ["に + じゅう = 2 × 10 = 20.", "に + じゅう = 2 × 10 = 20."], [["12 é じゅうに: dez e depois dois.", "12 is じゅうに: ten, then two."], ["22 é にじゅうに.", "22 is にじゅうに."]]),
        x.dictation(5, "w.5:lw w.10:lw", "さんじゅうご", ["さんじゅうご = 35. Você pode responder por extenso ou com o número.", "さんじゅうご = 35. You can answer in words or with the number."], { accepted: ["さんじゅうご", "三十五", "35"] }),
      ],
    },
    { words: ["w.hitotsu", "w.futatsu", "w.mittsu"] },
    {
      grammar: {
        title: ["Pedir a quantidade", "Asking for a quantity"],
        text: [
          "Para pedir coisas, o japonês conta com ひとつ (um), ふたつ (dois) e みっつ (três). A quantidade vem depois de を, logo antes de ください.",
          "To ask for things, Japanese counts with ひとつ (one), ふたつ (two) and みっつ (three). The quantity goes after を, right before ください.",
        ],
        structure: "[coisa] を [quantidade] ください",
        examples: [["ケーキを ふたつ ください。", ["Dois bolos, por favor.", "Two pieces of cake, please."]], ["これを ひとつ ください。", ["Um destes, por favor.", "One of these, please."]]],
        contrast: ["Em português e inglês o número vem antes da coisa. Em japonês, ele vem depois de を.", "In English the number comes before the thing. In Japanese it comes after を."],
      },
    },
    {
      ex: [
        x.order(6, "g.quantity:u w.futatsu:m", ["Dois cafés, por favor.", "Two coffees, please."], "コーヒー|を|ふたつ|ください。", ["Coisa + を + quantidade + ください.", "Thing + を + quantity + ください."]),
        byTrack(
          x.translate(7, "g.quantity:u w.hitotsu:c", ["Você e uma amiga vão dividir um bolo.", "You and a friend are going to share a piece of cake."], ["Um bolo, por favor.", "One piece of cake, please."], "ケーキを ひとつ ください。", ["(すみません)ケーキ(を)ひとつ{ください|おねがいします}", "(すみません)ひとつケーキをください"], ["ケーキ + を + ひとつ + ください.", "ケーキ + を + ひとつ + ください."], { unnatural: { "ケーキをいち{ください|おねがいします}": ["Dá para entender, mas para contar coisas num pedido use ひとつ.", "Understandable, but to count things in an order use ひとつ."] } }),
          {
            travel: x.translate(7, "g.quantity:u w.hitotsu:c", ["Numa barraca de festival, você quer um lámen.", "At a festival stall, you want one ramen."], ["Um lámen, por favor.", "One ramen, please."], "ラーメンを ひとつ ください。", ["(すみません)ラーメン(を)ひとつ{ください|おねがいします}", "(すみません)ひとつラーメンをください"], ["ラーメン + を + ひとつ + ください.", "ラーメン + を + ひとつ + ください."], { unnatural: { "ラーメンをいち{ください|おねがいします}": ["Dá para entender, mas para contar coisas num pedido use ひとつ.", "Understandable, but to count things in an order use ひとつ."] } }),
            study: x.translate(7, "g.quantity:u w.hitotsu:c", ["Na cantina da universidade, você quer uma salada.", "At the university cafeteria, you want one salad."], ["Uma salada, por favor.", "One salad, please."], "サラダを ひとつ ください。", ["(すみません)サラダ(を)ひとつ{ください|おねがいします}", "(すみません)ひとつサラダをください"], ["サラダ + を + ひとつ + ください.", "サラダ + を + ひとつ + ください."], { unnatural: { "サラダをいち{ください|おねがいします}": ["Dá para entender, mas para contar coisas num pedido use ひとつ.", "Understandable, but to count things in an order use ひとつ."] } }),
          },
        ),
        x.hear(8, "w.mittsu:l w.futatsu:l", "パンを みっつ ください", "パンを みっつ ください|パンを ふたつ ください|パンを ひとつ ください", ["みっつ = três. Ouça a pausa do っ.", "みっつ = three. Listen for the pause of っ."]),
      ],
    },
    { recap: ["Dois jeitos de contar: いち, に, さん para números, e ひとつ, ふたつ, みっつ para pedir coisas.", "Two ways to count: いち, に, さん for numbers, and ひとつ, ふたつ, みっつ to ask for things."], items: ["w.hitotsu", "w.futatsu", "w.mittsu"] },
  ],
});

const SOUND: Txt = ["O h de ひゃく muda depois de alguns números: さんびゃく (300), ろっぴゃく (600), はっぴゃく (800).", "The h in ひゃく changes after some numbers: さんびゃく (300), ろっぴゃく (600), はっぴゃく (800)."];

const l7 = lesson("ja", {
  id: "ja.l1.u2.7",
  position: 7,
  title: ["Quanto custa?", "How much is it?"],
  canDo: ["Perguntar o preço e entender respostas de 100 a 1000 ienes.", "Ask the price and understand answers from 100 to 1,000 yen."],
  after: ["ja.l1.u2.6"],
  steps: [
    { words: ["p.ikura", "w.en", "w.hyaku", "w.sen"] },
    {
      dialogue: {
        title: ["Na padaria", "At the bakery"],
        lines: [
          ["マリア", "すみません。これは いくらですか。", "sumimasen. kore wa ikura desu ka.", ["Com licença. Quanto custa isto?", "Excuse me. How much is this?"]],
          ["てんいん", "さんびゃくえんです。", "sanbyaku-en desu.", ["São 300 ienes.", "It's 300 yen."]],
          ["マリア", "じゃあ、ふたつ ください。", "jā, futatsu kudasai.", ["Então, dois, por favor.", "Then two, please."]],
        ],
      },
    },
    {
      ex: [
        x.choice(1, "p.ikura:um", ["Você quer saber o preço. O que diz?", "You want to know the price. What do you say?"], ["Quanto custa isto?", "How much is this?"], ["これは いくらですか。", "これは なんですか。", "これを ください。"], ["いくら = quanto (dinheiro).", "いくら = how much (money)."], [["Isso pergunta o que é.", "That asks what it is."], ["Isso já é pedir.", "That's already placing the order."]]),
        x.gap(2, "p.ikura:u", ["Complete a pergunta.", "Complete the question."], "ケーキは ", "ですか。", ["Quanto custa o bolo?", "How much is the cake?"], "いくら|なん", ["Para preço, いくら.", "For prices, いくら."]),
      ],
    },
    {
      grammar: {
        title: ["As centenas", "The hundreds"],
        text: [
          "Número + ひゃく: にひゃく (200), よんひゃく (400), ごひゃく (500). Três delas mudam o som: さんびゃく (300), ろっぴゃく (600) e はっぴゃく (800). 100 é só ひゃく, e 1000 é só せん. Depois venha com as dezenas: よんひゃくごじゅう (450).",
          "Number + ひゃく: にひゃく (200), よんひゃく (400), ごひゃく (500). Three of them change sound: さんびゃく (300), ろっぴゃく (600) and はっぴゃく (800). 100 is just ひゃく, and 1,000 is just せん. Then add the tens: よんひゃくごじゅう (450).",
        ],
        structure: "よんひゃく＋ごじゅう＋えん＝450えん",
        examples: [["さんびゃくえん", ["300 ienes", "300 yen"]], ["ろっぴゃくえん", ["600 ienes", "600 yen"]], ["はっぴゃくえん", ["800 ienes", "800 yen"]]],
        contrast: ["Não traduza o \"um\": いちひゃく não existe. É só ひゃく.", "Don't translate the \"one\": いちひゃく isn't used. It's just ひゃく."],
      },
    },
    {
      ex: [
        x.match(3, "g.hundreds:m", [["さんびゃく", ["300", "300"]], ["ろっぴゃく", ["600", "600"]], ["はっぴゃく", ["800", "800"]]], SOUND),
        x.hear(4, "w.en:l w.hyaku:l", "ごひゃくえんです", "ごひゃくえんです|さんびゃくえんです|ひゃくえんです", ["ごひゃくえん = 500 ienes.", "ごひゃくえん = 500 yen."]),
        x.transform(5, "g.hundreds:u", "300", ["por extenso, em hiragana", "in words, in hiragana"], "さんびゃく", ["さんびゃく"], SOUND, { known: { "さん{ひゃく|ぴゃく}": ["number.sound_change", ["Depois de さん, ひゃく vira びゃく.", "After さん, ひゃく becomes びゃく."]] } }),
        x.dictation(6, "w.en:lw w.hyaku:lw", "よんひゃくごじゅうえん", ["450 ienes. Você pode responder com o número.", "450 yen. You can answer with the number."], { accepted: ["よんひゃくごじゅう(えん)", "四百五十{円|えん|}", "450(えん)", "450円"] }),
        byTrack(
          x.produce(7, "p.ikura:u", ["Pergunte em japonês.", "Ask in Japanese."], ["Numa loja de mangá, você tem um livro na mão. Pergunte quanto custa.", "In a manga shop, you're holding a book. Ask how much it is."], ["これ", "いくら"], "これは いくらですか。", ["(すみません)(これ(は))(お)いくら{ですか|でしょうか}"], ["これは + いくらですか. Em contexto, só いくらですか também basta.", "これは + いくらですか. In context, just いくらですか is enough too."]),
          {
            travel: x.produce(7, "p.ikura:u", ["Pergunte em japonês.", "Ask in Japanese."], ["Numa loja de lembranças, você tem um ímã na mão. Pergunte quanto custa.", "In a souvenir shop, you're holding a magnet. Ask how much it is."], ["これ", "いくら"], "これは いくらですか。", ["(すみません)(これ(は))(お)いくら{ですか|でしょうか}"], ["これは + いくらですか. Em contexto, só いくらですか também basta.", "これは + いくらですか. In context, just いくらですか is enough too."]),
            study: x.produce(7, "p.ikura:u", ["Pergunte em japonês.", "Ask in Japanese."], ["Na livraria da universidade, você tem um dicionário na mão. Pergunte quanto custa.", "In the university bookshop, you're holding a dictionary. Ask how much it is."], ["これ", "いくら"], "これは いくらですか。", ["(すみません)(これ(は))(お)いくら{ですか|でしょうか}"], ["これは + いくらですか. Em contexto, só いくらですか também basta.", "これは + いくらですか. In context, just いくらですか is enough too."]),
          },
        ),
        x.choice(8, "w.sen:mr w.en:m", ["Leia a etiqueta.", "Read the price tag."], "せんえん", [["1000 ienes", "1,000 yen"], ["100 ienes", "100 yen"], ["300 ienes", "300 yen"]], ["せん = 1000.", "せん = 1,000."], [["100 ienes é ひゃくえん.", "100 yen is ひゃくえん."], ["300 ienes é さんびゃくえん.", "300 yen is さんびゃくえん."]]),
      ],
    },
    { speak: [["マリア", "これは いくらですか。", "kore wa ikura desu ka.", ["Quanto custa isto?", "How much is this?"]]] },
    { recap: ["Você pergunta com いくらですか e reconhece os preços, inclusive os três que mudam de som.", "You can ask with いくらですか and recognize prices, including the three that change sound."], items: ["p.ikura", "w.hyaku", "w.sen"] },
  ],
});

const l8 = lesson("ja", {
  id: "ja.l1.u2.8",
  position: 8,
  title: ["No café: a conversa inteira", "At the café: the whole conversation"],
  canDo: ["Fazer um pedido completo num café, do すみません ao ごちそうさまでした.", "Place a complete order at a café, from すみません to ごちそうさまでした."],
  after: ["ja.l1.u2.7"],
  steps: [
    { words: ["p.irasshaimase", "p.onegaishimasu", "p.gochisousama"] },
    {
      culture: {
        title: ["Você não precisa responder", "You don't need to answer"],
        text: [
          "Ao entrar numa loja, você ouve いらっしゃいませ. É a saudação de quem trabalha ali, e ninguém espera resposta; um leve aceno basta. Na saída de um restaurante, dizer ごちそうさまでした agradece pela refeição. Não se costuma deixar gorjeta.",
          "When you walk into a shop, you'll hear いらっしゃいませ. It's the staff's greeting, and nobody expects a reply; a slight nod is enough. When you leave a restaurant, ごちそうさまでした thanks them for the meal. Tipping isn't customary.",
        ],
      },
    },
    {
      dialogue: {
        title: ["O pedido", "The order"],
        lines: [
          ["てんいん", "いらっしゃいませ。", "irasshaimase.", ["Bem-vinda.", "Welcome."]],
          ["マリア", "すみません。コーヒーと ケーキを おねがいします。", "sumimasen. kōhī to kēki o onegaishimasu.", ["Com licença. Um café e um bolo, por favor.", "Excuse me. A coffee and a piece of cake, please."]],
          ["てんいん", "ホットですか、アイスですか。", "hotto desu ka, aisu desu ka.", ["Quente ou gelado?", "Hot or iced?"]],
          ["マリア", "ホットを おねがいします。いくらですか。", "hotto o onegaishimasu. ikura desu ka.", ["Quente, por favor. Quanto é?", "Hot, please. How much is it?"]],
          ["てんいん", "はっぴゃくえんです。", "happyaku-en desu.", ["São 800 ienes.", "It's 800 yen."]],
        ],
      },
    },
    {
      ex: [
        x.choice(1, "p.irasshaimase:um", ["Você entra na loja e ouve isto. O que faz?", "You walk into a shop and hear this. What do you do?"], "いらっしゃいませ。", [["Entro normalmente; não precisa responder.", "Just walk in; no reply is needed."], ["Respondo いらっしゃいませ.", "Reply いらっしゃいませ."], ["Digo はじめまして.", "Say はじめまして."]], ["É a saudação de quem atende. O cliente não a repete.", "It's the staff's greeting. Customers don't repeat it."]),
      ],
    },
    {
      grammar: {
        title: ["Juntar dois pedidos: と", "Joining two orders: と"],
        text: [
          "と liga substantivos: コーヒーと ケーキ, café e bolo. を vem uma vez só, no fim da lista. No lugar de ください você pode usar おねがいします, um pouco mais suave.",
          "と links nouns: コーヒーと ケーキ, coffee and cake. を comes just once, at the end of the list. Instead of ください you can use おねがいします, which is a little softer.",
        ],
        structure: "A と B を ください／おねがいします",
        examples: [["パンと ぎゅうにゅうを ください。", ["Pão e leite, por favor.", "Bread and milk, please."]], ["ラーメンと みずを おねがいします。", ["Um lámen e água, por favor.", "Ramen and water, please."]]],
        contrast: ["と só liga substantivos. Para ligar frases, o japonês usa outras formas, que você verá depois.", "と only links nouns. To link sentences Japanese uses other forms, which you'll see later."],
      },
    },
    {
      ex: [
        x.gap(2, "g.to:u", ["Complete o pedido.", "Complete the order."], "パン", "サラダを ください。", ["Pão e salada, por favor.", "Bread and salad, please."], "と|を|の", ["と liga as duas coisas; を vem só depois da última.", "と links the two things; を comes only after the last one."], { の: ["particle.to", ["の faria \"salada de pão\". Para somar coisas, と.", "の would make \"bread salad\". To add things up, use と."]], を: ["particle.to", ["を vem uma vez só, no fim da lista.", "を comes just once, at the end of the list."]] }),
        x.order(3, "g.to:u p.onegaishimasu:u", ["Um lámen e água, por favor.", "Ramen and water, please."], "ラーメン|と|みず|を|おねがいします。", ["A + と + B + を + おねがいします.", "A + と + B + を + おねがいします."], ["みず|と|ラーメン|を|おねがいします。"]),
        x.register(4, "p.onegaishimasu:u", { speaker: ["Você (Maria)", "You (Maria)"], listener: ["Quem atende no café", "The person serving at the café"], situation: ["Você quer um café.", "You want a coffee."] }, ["コーヒーを おねがいします。", "コーヒー、ちょうだい。", "コーヒー。"], ["Com quem atende, おねがいします ou ください.", "With staff, use おねがいします or ください."], [["ちょうだい é íntimo: para família e amigos próximos.", "ちょうだい is intimate: for family and close friends."], ["Só a palavra soa seco.", "Just the word on its own sounds curt."]]),
        byTrack(
          x.roleplay(5, "g.wo-kudasai:u p.ikura:u w.hotto:m", ["Faça o seu pedido.", "Place your order."], ["Você e Yuki entram num café de gatos.", "You and Yuki walk into a cat café."],
            [["てんいん", "いらっしゃいませ。", ["Bem-vindas.", "Welcome."]], { say: ["すみません。コーヒーを ふたつ ください。", "いらっしゃいませ。コーヒーを ふたつ。"] }, ["てんいん", "ホットですか、アイスですか。", ["Quente ou gelado?", "Hot or iced?"]], { say: ["ホットを おねがいします。", "はい、コーヒーです。"] }, ["てんいん", "はい。", ["Certo.", "Right away."]], { say: ["いくらですか。", "なんですか。"] }, ["てんいん", "ろっぴゃくえんです。", ["São 600 ienes.", "It's 600 yen."]]],
            ["Chame, peça com a quantidade, escolha e pergunte o preço.", "Get attention, order with the quantity, choose and ask the price."],
            { "いらっしゃいませ。コーヒーを ふたつ。": ["いらっしゃいませ é só de quem atende.", "いらっしゃいませ is only said by staff."], "はい、コーヒーです。": ["A pergunta era quente ou gelado.", "The question was hot or iced."], "なんですか。": ["Isso pergunta o que é. Para preço, いくらですか.", "That asks what it is. For the price, いくらですか."] }),
          {
            travel: x.roleplay(5, "g.wo-kudasai:u p.ikura:u w.hotto:m", ["Faça o seu pedido.", "Place your order."], ["Entre dois trens, você entra num café da estação.", "Between trains, you step into a station café."],
              [["てんいん", "いらっしゃいませ。", ["Bem-vinda.", "Welcome."]], { say: ["すみません。コーヒーを ひとつ ください。", "いらっしゃいませ。コーヒーを ひとつ。"] }, ["てんいん", "ホットですか、アイスですか。", ["Quente ou gelado?", "Hot or iced?"]], { say: ["アイスを おねがいします。", "はい、コーヒーです。"] }, ["てんいん", "はい。", ["Certo.", "Right away."]], { say: ["いくらですか。", "なんですか。"] }, ["てんいん", "さんびゃくえんです。", ["São 300 ienes.", "It's 300 yen."]]],
              ["Chame, peça com a quantidade, escolha e pergunte o preço.", "Get attention, order with the quantity, choose and ask the price."],
              { "いらっしゃいませ。コーヒーを ひとつ。": ["いらっしゃいませ é só de quem atende.", "いらっしゃいませ is only said by staff."], "はい、コーヒーです。": ["A pergunta era quente ou gelado.", "The question was hot or iced."], "なんですか。": ["Isso pergunta o que é. Para preço, いくらですか.", "That asks what it is. For the price, いくらですか."] }),
            study: x.roleplay(5, "g.wo-kudasai:u p.ikura:u w.hotto:m", ["Faça o seu pedido.", "Place your order."], ["Antes da prova, você passa no café da universidade.", "Before your exam, you stop by the university café."],
              [["てんいん", "いらっしゃいませ。", ["Bem-vinda.", "Welcome."]], { say: ["すみません。ココアを ひとつ ください。", "いらっしゃいませ。ココアを ひとつ。"] }, ["てんいん", "ホットですか、アイスですか。", ["Quente ou gelado?", "Hot or iced?"]], { say: ["ホットを おねがいします。", "はい、ココアです。"] }, ["てんいん", "はい。", ["Certo.", "Right away."]], { say: ["いくらですか。", "なんですか。"] }, ["てんいん", "よんひゃくえんです。", ["São 400 ienes.", "It's 400 yen."]]],
              ["Chame, peça com a quantidade, escolha e pergunte o preço.", "Get attention, order with the quantity, choose and ask the price."],
              { "いらっしゃいませ。ココアを ひとつ。": ["いらっしゃいませ é só de quem atende.", "いらっしゃいませ is only said by staff."], "はい、ココアです。": ["A pergunta era quente ou gelado.", "The question was hot or iced."], "なんですか。": ["Isso pergunta o que é. Para preço, いくらですか.", "That asks what it is. For the price, いくらですか."] }),
          },
        ),
        x.translate(6, "g.to:u w.pan:c w.gyuunyuu:c", ["Café da manhã num hotel pequeno.", "Breakfast at a small hotel."], ["Pão e leite, por favor.", "Bread and milk, please."], "パンと ぎゅうにゅうを ください。", ["(すみません)パンとぎゅうにゅう(を){ください|おねがいします}", "(すみません)ぎゅうにゅうとパン(を){ください|おねがいします}"], ["パン + と + ぎゅうにゅう + を + ください.", "パン + と + ぎゅうにゅう + を + ください."], { known: { "パン{を|の}ぎゅうにゅうをください": ["particle.to", ["Para somar duas coisas, と entre elas.", "To add two things up, put と between them."]] } }),
        x.hear(7, "p.gochisousama:l", "ごちそうさまでした", "ごちそうさまでした|ありがとうございます|おはようございます", ["ごちそうさまでした: dito ao terminar a refeição.", "ごちそうさまでした: said when you finish a meal."]),
      ],
    },
    {
      speak: [
        ["マリア", "コーヒーと ケーキを おねがいします。", "kōhī to kēki o onegaishimasu.", ["Um café e um bolo, por favor.", "A coffee and a piece of cake, please."], ["コーヒーとケーキをお願いします。"]],
        ["マリア", "ごちそうさまでした。", "gochisōsama deshita.", ["Obrigada pela comida.", "Thank you for the meal."], ["ご馳走様でした。"]],
      ],
    },
    { recap: ["Você consegue entrar, pedir, escolher, perguntar o preço e agradecer. A Missão junta tudo num café que você ainda não conhece.", "You can walk in, order, choose, ask the price and say thank you. The Mission puts it all together in a café you haven't visited yet."] },
  ],
});

const mission = lesson("ja", {
  id: "ja.l1.u2.a",
  position: 9,
  title: ["Missão: um café, por favor", "Mission: a coffee, please"],
  canDo: ["Ler o cardápio, pedir, perguntar o preço e entender a resposta num café de verdade.", "Read the menu, order, ask the price and understand the answer in a real café."],
  after: ["ja.l1.u2.8"],
  isMission: true,
  steps: [
    {
      mission: {
        scene: ["Chove em Quioto e você entra num café pequeno. O cardápio está todo em katakana, e a dona, a senhora Mori, só fala japonês. Um amigo, Ken, chega daqui a pouco.", "It's raining in Kyoto and you step into a small café. The menu is all in katakana, and the owner, Mrs. Mori, only speaks Japanese. Your friend Ken will be here soon."],
        goals: [["Ler o que há no cardápio.", "Read what's on the menu."], ["Pedir para você e para o Ken.", "Order for yourself and for Ken."], ["Perguntar o preço e entender quanto é.", "Ask the price and understand how much it is."]],
      },
    },
    {
      ex: [
        x.choice(1, "w.juusu:mr", ["Primeira linha do cardápio. O que é?", "First line of the menu. What is it?"], "ジュース", [["suco", "juice"], ["molho", "sauce"], ["bolo", "cake"]], ["ジュース = suco. ソース = molho.", "ジュース = juice. ソース = sauce."]),
        x.choice(2, "w.sarada:mr", ["Segunda linha. O que é?", "Second line. What is it?"], "サラダ", [["salada", "salad"], ["pão", "bread"], ["lámen", "ramen"]], ["サラダ = salada.", "サラダ = salad."]),
        x.read(3, "kata.shi:r", "シ", "shi|tsu|n", ["シ: traços empilhados e curva para cima = shi.", "シ: stacked strokes and an upward curve = shi."]),
        x.roleplay(4, "g.wo-kudasai:u g.kosoa:u", ["Fale com a senhora Mori.", "Talk to Mrs. Mori."], ["A senhora Mori aponta para uma mesa. Há um doce na vitrine, longe de vocês duas.", "Mrs. Mori points to a table. There's a sweet in the display case, far from you both."],
          [["もり", "いらっしゃいませ。", ["Bem-vinda.", "Welcome."]], { say: ["すみません。あれは なんですか。", "すみません。これは なんですか。"] }, ["もり", "あれは ケーキです。", ["Aquilo é um bolo.", "That's a cake."]], { say: ["じゃあ、ケーキを ひとつ ください。", "じゃあ、ケーキは ひとつ いくらです。"] }, ["もり", "のみものは？", ["E para beber?", "And to drink?"]], { say: ["おちゃを おねがいします。", "ごはんを おねがいします。"] }],
          ["Longe das duas: あれ. Para pedir, を + quantidade + ください. のみもの é bebida.", "Far from you both: あれ. To order, を + quantity + ください. のみもの means drink."],
          { "すみません。これは なんですか。": ["O doce está longe das duas: あれ.", "The sweet is far from you both: あれ."], "じゃあ、ケーキは ひとつ いくらです。": ["Para pedir: ケーキを ひとつ ください.", "To order: ケーキを ひとつ ください."], "ごはんを おねがいします。": ["ごはん é arroz ou refeição. Ela perguntou a bebida.", "ごはん is rice or a meal. She asked about the drink."] }),
        x.hear(5, "w.ocha:l p.onegaishimasu:l", "おちゃを おねがいします", "おちゃを おねがいします|みずを おねがいします|ごはんを おねがいします", ["おちゃ = chá. Foi o pedido da mesa ao lado.", "おちゃ = tea. That was the next table's order."]),
      ],
    },
    {
      ex: [
        x.gap(6, "g.to:u", ["O Ken chegou. Complete o pedido dele.", "Ken has arrived. Complete his order."], "ラーメン", "ジュースを ください。", ["Um lámen e um suco, por favor.", "Ramen and juice, please."], "と|の|は", ["と soma as duas coisas.", "と adds the two things up."], { の: ["particle.to", ["の faria \"suco de lámen\".", "の would make \"ramen juice\"."]] }),
        x.gap(7, "g.wo-kudasai:u", ["Complete.", "Complete it."], "みず", "ふたつ ください。", ["Duas águas, por favor.", "Two waters, please."], "を|と|か", ["を marca o que se pede; a quantidade vem depois.", "を marks what you're asking for; the quantity comes after."]),
        x.order(8, "g.quantity:u", ["Três pães, por favor.", "Three pieces of bread, please."], "パン|を|みっつ|ください。", ["Coisa + を + quantidade + ください.", "Thing + を + quantity + ください."]),
        x.dictation(9, "w.keeki:w", "ケーキ", ["ケーキ, com o som longo ー.", "ケーキ, with the long sound ー."], { script: "katakana" }),
        x.choice(10, "w.tamago:c", ["O Ken não pode comer ovo. Qual palavra você procura no cardápio?", "Ken can't eat eggs. Which word do you look for on the menu?"], ["ovo", "egg"], ["たまご", "くだもの", "たべもの"], ["たまご = ovo.", "たまご = egg."], [["くだもの é fruta.", "くだもの is fruit."], ["たべもの é comida em geral.", "たべもの is food in general."]]),
        x.register(11, "p.oishii:u", { speaker: ["Você (Maria)", "You (Maria)"], listener: ["A senhora Mori, dona do café", "Mrs. Mori, the café owner"], situation: ["Ela pergunta se o bolo está bom.", "She asks if the cake is good."] }, ["はい、おいしいです。", "うん、おいしい。"], ["Com a dona do café: はい e です.", "With the café owner: はい and です."], [["うん e a frase sem です são para amigos.", "うん and the sentence without です are for friends."]]),
        x.match(12, "w.hotto:mr w.menyuu:mr w.gyuunyuu:mr", [["ホット", ["quente (bebida)", "hot (drink)"]], ["メニュー", ["cardápio", "menu"]], ["ぎゅうにゅう", ["leite", "milk"]]], ["ホット quente · メニュー cardápio · ぎゅうにゅう leite.", "ホット hot · メニュー menu · ぎゅうにゅう milk."]),
      ],
    },
    {
      ex: [
        x.roleplay(13, "p.ikura:u g.hundreds:u p.gochisousama:u", ["Hora de pagar.", "Time to pay."], ["Vocês terminaram. A chuva parou.", "You've finished. The rain has stopped."],
          [["もり", "ありがとうございます。", ["Muito obrigada.", "Thank you very much."]], { say: ["いくらですか。", "なんですか。"] }, ["もり", "はっぴゃくえんです。", ["São 800 ienes.", "It's 800 yen."]], { say: ["はい、はっぴゃくえんです。", "はい、ろっぴゃくえんです。"] }, ["もり", "ありがとうございました。", ["Obrigada pela visita.", "Thank you for coming."]], { say: ["ごちそうさまでした。", "いらっしゃいませ。"] }],
          ["Pergunte com いくらですか, confira o valor e agradeça com ごちそうさまでした.", "Ask with いくらですか, check the amount and say thank you with ごちそうさまでした."],
          { "なんですか。": ["Isso pergunta o que é.", "That asks what it is."], "はい、ろっぴゃくえんです。": ["Ela disse 800 (はっぴゃく), e não 600 (ろっぴゃく).", "She said 800 (はっぴゃく), not 600 (ろっぴゃく)."], "いらっしゃいませ。": ["Isso é dito por quem atende, na chegada.", "That's said by staff, when you arrive."] }),
        x.hear(14, "w.en:l", "ななひゃくえんです", "ななひゃくえんです|はっぴゃくえんです|ひゃくえんです", ["ななひゃくえん = 700 ienes.", "ななひゃくえん = 700 yen."]),
        x.dictation(15, "w.mizu:w", "みず", ["みず = água. ず tem dakuten.", "みず = water. ず has dakuten."]),
        x.spot(16, "g.wo-kudasai:u", "すみません。|コーヒーは|ください。", ["Com licença. Um café, por favor.", "Excuse me. A coffee, please."], 1, "コーヒーを", "particle.wo", ["O que você pede leva を.", "What you ask for takes を."]),
        x.dictation(17, "w.koohii:w", "コーヒー", ["コーヒー: duas vogais longas.", "コーヒー: two long vowels."], { script: "katakana" }),
        x.register(18, "g.kosoa:u", { speaker: ["Você (Maria)", "You (Maria)"], listener: ["Um cliente desconhecido na mesa ao lado", "A customer you don't know at the next table"], situation: ["O prato dele parece ótimo. Você quer saber o que é.", "His dish looks great. You want to know what it is."] }, ["すみません。それは なんですか。", "ねえ、それ、なに？"], ["Com desconhecidos: すみません para chamar e ですか no fim. O prato está perto dele: それ.", "With strangers: すみません to get attention and ですか at the end. The dish is near him: それ."], [["ねえ e なに？ sem ですか são para pessoas próximas.", "ねえ and なに？ without ですか are for people you're close to."]]),
        x.translate(19, "g.to:u w.ocha:c", ["Antes de ir, você pede para levar.", "Before leaving, you order to take away."], ["Chá e bolo, por favor.", "Tea and cake, please."], "おちゃと ケーキを ください。", ["(すみません)おちゃとケーキ(を){ください|おねがいします}", "(すみません)ケーキとおちゃ(を){ください|おねがいします}"], ["おちゃ + と + ケーキ + を + ください.", "おちゃ + と + ケーキ + を + ください."]),
      ],
    },
    { speak: [["マリア", "すみません。コーヒーを ふたつ おねがいします。", "sumimasen. kōhī o futatsu onegaishimasu.", ["Com licença. Dois cafés, por favor.", "Excuse me. Two coffees, please."], ["すみません。コーヒーを二つお願いします。"]]] },
    { recap: ["Você leu o cardápio, pediu para dois, entendeu o preço e se despediu. O que você errou já entrou nas suas revisões.", "You read the menu, ordered for two, understood the price and said goodbye. Anything you missed is already in your reviews."] },
  ],
});

export const unit2LastLessons = [l5, l6, l7, l8, mission];
