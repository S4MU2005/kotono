/**
 * Japonês — Unidade 2, aulas 2.1 a 2.4: fim do hiragana e começo do katakana.
 * Ver docs/JAPANESE_CURRICULUM.md. STATUS: não revisado por falante nativo.
 */
import { byTrack, exercises, lesson } from "../authoring";

const x = exercises("ja");

const l1 = lesson("ja", {
  id: "ja.l1.u2.1",
  position: 1,
  title: ["As marquinhas que mudam o som", "The marks that change the sound"],
  canDo: ["Ler palavras de comida com qualquer kana marcado, como みず e ごはん.", "Read food words with any marked kana, such as みず and ごはん."],
  after: ["ja.l1.u1.7"],
  steps: [
    {
      grammar: {
        title: ["Duas marquinhas, uma bolinha", "Two small marks, one small circle"],
        text: [
          "Você já conhece が, じ, ば e ぱ. A mesma regra completa o hiragana: com as duas marquinhas (dakuten), k vira g, s vira z, t vira d e h vira b. Com a bolinha (handakuten), h vira p. Não são letras novas.",
          "You already know が, じ, ば and ぱ. The same rule completes hiragana: with the two marks (dakuten), k becomes g, s becomes z, t becomes d and h becomes b. With the small circle (handakuten), h becomes p. They aren't new letters.",
        ],
        structure: "か→が　さ→ざ　た→だ　は→ば／ぱ",
        examples: [["くだもの", ["fruta (kudamono)", "fruit (kudamono)"]], ["たべもの", ["comida (tabemono)", "food (tabemono)"]]],
        contrast: ["じ e ぢ soam iguais, e ず e づ também. Quase sempre se escreve じ e ず.", "じ and ぢ sound the same, and so do ず and づ. You'll almost always write じ and ず."],
      },
    },
    { chars: ["kana.gi", "kana.gu", "kana.ge", "kana.go"] },
    { ex: [x.read(1, "kana.go:r", "ご", "go|ko|gu", ["ご é こ com dakuten: go.", "ご is こ with dakuten: go."])] },
    { chars: ["kana.za", "kana.zu", "kana.ze", "kana.zo"] },
    { chars: ["kana.da", "kana.di", "kana.du", "kana.de", "kana.do"] },
    { ex: [x.read(2, "kana.zu:r", "ず", "zu|su|ze", ["ず é す com dakuten: zu.", "ず is す with dakuten: zu."]), x.read(3, "kana.de:r", "で", "de|te|da", ["で é て com dakuten: de.", "で is て with dakuten: de."])] },
    { words: ["w.mizu", "w.gohan", "w.tamago"] },
    {
      ex: [
        x.match(4, "w.mizu:mr w.gohan:mr w.tamago:mr", [["みず", ["água", "water"]], ["ごはん", ["arroz", "rice"]], ["たまご", ["ovo", "egg"]]], ["みず água · ごはん arroz · たまご ovo.", "みず water · ごはん rice · たまご egg."]),
        x.hear(5, "w.mizu:l", "みず", "みず|みみ|みち", ["みず (mizu) = água. Ouça o z de ず.", "みず (mizu) = water. Listen for the z in ず."]),
      ],
    },
    { chars: ["kana.bi", "kana.bu", "kana.be", "kana.bo"] },
    { chars: ["kana.pi", "kana.pu", "kana.pe", "kana.po"] },
    { ex: [x.read(6, "kana.pu:r", "ぷ", "pu|bu|fu", ["A bolinha faz p: ぷ = pu. Com duas marquinhas seria ぶ (bu).", "The small circle makes p: ぷ = pu. With two marks it would be ぶ (bu)."])] },
    { words: ["w.tabemono", "w.nomimono", "w.kudamono"] },
    {
      ex: [
        x.dictation(7, "w.tamago:w", "たまご", ["たまご (tamago). O último kana é ご, com dakuten.", "たまご (tamago). The last kana is ご, with dakuten."], { known: { たまこ: ["kana.dakuten", ["Faltaram as marquinhas: こ é ko, ご é go.", "The marks are missing: こ is ko, ご is go."]] } }),
        byTrack(
          x.choice(8, "w.nomimono:mr", ["Você abre o cardápio do karaokê. Que parte é esta?", "You open the karaoke menu. What section is this?"], "のみもの", [["bebidas", "drinks"], ["comidas", "food"], ["frutas", "fruit"]], ["のみもの = bebida. たべもの = comida. As duas terminam em もの (coisa).", "のみもの = drink. たべもの = food. Both end in もの (thing)."]),
          {
            travel: x.choice(8, "w.nomimono:mr", ["Na estação, uma loja tem duas prateleiras. O que há nesta?", "At the station, a shop has two shelves. What's on this one?"], "のみもの", [["bebidas", "drinks"], ["comidas", "food"], ["frutas", "fruit"]], ["のみもの = bebida. たべもの = comida. As duas terminam em もの (coisa).", "のみもの = drink. たべもの = food. Both end in もの (thing)."]),
            study: x.choice(8, "w.nomimono:mr", ["No refeitório da escola há uma placa. O que fica ali?", "There's a sign in the school cafeteria. What's there?"], "のみもの", [["bebidas", "drinks"], ["comidas", "food"], ["frutas", "fruit"]], ["のみもの = bebida. たべもの = comida. As duas terminam em もの (coisa).", "のみもの = drink. たべもの = food. Both end in もの (thing)."]),
          },
        ),
      ],
    },
    { recap: ["Com as marquinhas e a bolinha, você já lê quase todo o hiragana. Falta só o que é escrito pequeno, que vem agora.", "With the marks and the circle, you can read almost all of hiragana. Only the small ones are left, and they come next."], items: ["w.mizu", "w.gohan", "w.tamago"] },
  ],
});

const l2 = lesson("ja", {
  id: "ja.l1.u2.2",
  position: 2,
  title: ["Pequenos que fazem diferença", "Small kana, big difference"],
  canDo: ["Ler e ouvir っ, ゃ, ゅ, ょ e vogais longas, como em おちゃ e がっこう.", "Read and hear っ, ゃ, ゅ, ょ and long vowels, as in おちゃ and がっこう."],
  after: ["ja.l1.u2.1"],
  steps: [
    {
      grammar: {
        title: ["O ritmo do japonês: uma batida por kana", "The rhythm of Japanese: one beat per kana"],
        text: [
          "Cada kana dura uma batida. ゃ, ゅ e ょ pequenos são a exceção: juntam-se ao anterior e formam uma batida só. Já o っ pequeno vale uma batida inteira de silêncio, e a vogal longa vale uma batida a mais. Bata palmas: が・っ・こ・う tem quatro.",
          "Each kana lasts one beat. Small ゃ, ゅ and ょ are the exception: they join the kana before them to form a single beat. Small っ, though, is a full beat of silence, and a long vowel adds an extra beat. Clap it out: が・っ・こ・う has four.",
        ],
        structure: "ち＋ゃ＝ちゃ (1)　が・っ・こ・う (4)",
        examples: [["おちゃ", ["chá: o-cha, duas batidas", "tea: o-cha, two beats"]], ["がっこう", ["escola: ga-(pausa)-ko-o, quatro batidas", "school: ga-(pause)-ko-o, four beats"]]],
        contrast: ["O u depois de o ou u costuma só alongar a vogal: とうきょう soa tookyoo.", "A う after an o or u sound usually just lengthens the vowel: とうきょう sounds like tookyoo."],
      },
    },
    { chars: ["kana.small-ya", "kana.small-yu", "kana.small-yo"] },
    {
      ex: [
        x.read(1, "kana.small-ya:r", "ちゃ", "cha|chiya|cho", ["ち + ゃ pequeno = cha, uma batida só.", "ち + small ゃ = cha, a single beat."]),
        x.read(2, "kana.small-yo:r", "きょ", "kyo|kiyo|kyu", ["き + ょ pequeno = kyo. Com よ grande seria ki-yo.", "き + small ょ = kyo. With a big よ it would be ki-yo."]),
      ],
    },
    { words: ["w.ocha", "w.gyuunyuu"] },
    {
      ex: [
        x.choice(3, "w.gyuunyuu:mr", ["Qual bebida é esta?", "Which drink is this?"], "ぎゅうにゅう", [["leite", "milk"], ["chá", "tea"], ["água", "water"]], ["ぎゅうにゅう (gyūnyū) = leite.", "ぎゅうにゅう (gyūnyū) = milk."], [["Chá é おちゃ.", "Tea is おちゃ."], ["Água é みず.", "Water is みず."]]),
        x.dictation(4, "w.ocha:w kana.small-ya:w", "おちゃ", ["おちゃ: o ゃ é pequeno e forma cha.", "おちゃ: the ゃ is small and makes cha."], { known: { おちや: ["mora.small_kana", ["Com や grande, a palavra seria o-chi-ya. O ゃ precisa ser pequeno.", "With a big や the word would be o-chi-ya. The ゃ must be small."]] } }),
      ],
    },
    { chars: ["kana.small-tsu"] },
    { words: ["w.gakkou", "w.toukyou"] },
    {
      ex: [
        x.choice(5, "w.gakkou:r kana.small-tsu:r", ["Quantas batidas tem esta palavra?", "How many beats does this word have?"], "がっこう", [["quatro", "four"], ["três", "three"], ["duas", "two"]], ["が・っ・こ・う: o っ e o う valem uma batida cada.", "が・っ・こ・う: っ and う count for one beat each."]),
        x.hear(6, "w.gakkou:l", "がっこう", "がっこう|がくせい|とうきょう", ["がっこう: ouça a pequena pausa antes do k.", "がっこう: listen for the short pause before the k."]),
      ],
    },
    { words: ["p.oishii"] },
    {
      dialogue: {
        title: ["Na casa da Yuki", "At Yuki's place"],
        lines: [
          ["ゆき", "マリアさん、おちゃです。", "maria-san, ocha desu.", ["Maria, aqui está o chá.", "Maria, here's some tea."]],
          ["マリア", "ありがとうございます。", "arigatō gozaimasu.", ["Muito obrigada.", "Thank you very much."]],
          ["マリア", "おいしいです。", "oishii desu.", ["Está gostoso.", "It's delicious."]],
        ],
      },
    },
    {
      ex: [
        byTrack(
          x.produce(7, "p.oishii:u", ["Diga o que achou.", "Say what you think."], ["A mãe da sua amiga serviu um bolinho de arroz que você adorou. Diga que está gostoso.", "Your friend's mother served you a rice ball and you loved it. Say it's delicious."], ["おいしい"], "おいしいです。", ["({これ|これは})({とても|すごく})おいしいです(ね)"], ["おいしいです é educado. Só おいしい é casual.", "おいしいです is polite. Just おいしい is casual."], { unnatural: { "({とても|すごく}){おいしい|美味しい}": ["Entre amigos está ótimo. Com a mãe da amiga, acrescente です.", "Fine among friends. With your friend's mother, add です."] } }),
          {
            travel: x.produce(7, "p.oishii:u", ["Diga o que achou.", "Say what you think."], ["No balcão de um restaurante pequeno, o cozinheiro espera a sua reação. Diga que está gostoso.", "At the counter of a small restaurant, the cook is waiting for your reaction. Say it's delicious."], ["おいしい"], "おいしいです。", ["({これ|これは})({とても|すごく})おいしいです(ね)"], ["おいしいです é educado. Só おいしい é casual.", "おいしいです is polite. Just おいしい is casual."], { unnatural: { "({とても|すごく}){おいしい|美味しい}": ["Sai naturalmente como reação. Falando com o cozinheiro, acrescente です.", "Natural as a spontaneous reaction. When talking to the cook, add です."] } }),
            study: x.produce(7, "p.oishii:u", ["Diga o que achou.", "Say what you think."], ["No almoço da escola, a professora pergunta da comida. Diga que está gostoso.", "At the school lunch, your teacher asks about the food. Say it's delicious."], ["おいしい"], "おいしいです。", ["({これ|これは})({とても|すごく})おいしいです(ね)"], ["おいしいです é educado. Só おいしい é casual.", "おいしいです is polite. Just おいしい is casual."], { unnatural: { "({とても|すごく}){おいしい|美味しい}": ["Com colegas está ótimo. Com a professora, acrescente です.", "Fine with classmates. With your teacher, add です."] } }),
          },
        ),
      ],
    },
    { speak: [["マリア", "おいしいです。", "oishii desu.", ["Está gostoso.", "It's delicious."], ["美味しいです。"]]] },
    { recap: ["Você terminou o hiragana. A partir daqui, o tamanho do kana e a duração da vogal mudam o sentido: ouça as batidas.", "You've finished hiragana. From here on, kana size and vowel length change the meaning: listen for the beats."], items: ["w.ocha", "w.gyuunyuu", "w.gakkou"] },
  ],
});

const l3 = lesson("ja", {
  id: "ja.l1.u2.3",
  position: 3,
  title: ["Katakana 1: o cardápio de doces", "Katakana 1: the dessert menu"],
  canDo: ["Ler e escrever palavras estrangeiras simples em katakana, como ケーキ e アイス.", "Read and write simple foreign words in katakana, such as ケーキ and アイス."],
  after: ["ja.l1.u2.2"],
  steps: [
    {
      grammar: {
        title: ["Para que serve o katakana", "What katakana is for"],
        text: [
          "O katakana tem os mesmos sons do hiragana, com traços mais retos. Ele escreve principalmente palavras que vieram de outras línguas e nomes estrangeiros, como o seu. O traço ー segura a vogal por mais uma batida.",
          "Katakana has the same sounds as hiragana, with straighter strokes. It mostly writes words that came from other languages and foreign names, like yours. The bar ー holds the vowel for one more beat.",
        ],
        structure: "ケ・ー・キ (3)",
        examples: [["ケーキ", ["bolo (do inglês cake)", "cake"]], ["マリア", ["Maria", "Maria"]]],
        contrast: ["Em hiragana a vogal longa se escreve com outra vogal (おう, えい). Em katakana, com ー.", "In hiragana a long vowel is written with another vowel (おう, えい). In katakana, with ー."],
      },
    },
    { chars: ["kata.a", "kata.i", "kata.u", "kata.e", "kata.o"] },
    { ex: [x.read(1, "kata.a:r", "ア", "a|i|u", ["ア = a, o mesmo som de あ.", "ア = a, the same sound as あ."])] },
    { chars: ["kata.ka", "kata.ki", "kata.ku", "kata.ke", "kata.ko"] },
    { ex: [x.read(2, "kata.ke:r", "ケ", "ke|ku|ka", ["ケ = ke. Em ク falta o traço que atravessa.", "ケ = ke. ク lacks the crossing stroke."])] },
    { words: ["w.kokoa"] },
    { chars: ["kata.sa", "kata.shi", "kata.su", "kata.se", "kata.so"] },
    { ex: [x.read(3, "kata.su:r", "ス", "su|nu|shi", ["ス = su.", "ス = su."])] },
    { chars: ["kata.long"] },
    { words: ["w.keeki", "w.aisu", "w.soosu"] },
    {
      ex: [
        x.match(4, "w.keeki:mr w.aisu:mr w.kokoa:mr", [["ケーキ", ["bolo", "cake"]], ["アイス", ["sorvete", "ice cream"]], ["ココア", ["chocolate quente", "hot chocolate"]]], ["ケーキ bolo · アイス sorvete · ココア chocolate quente.", "ケーキ cake · アイス ice cream · ココア hot chocolate."]),
        x.dictation(5, "w.aisu:w", "アイス", ["アイス (aisu), do inglês ice.", "アイス (aisu), from the English ice."], { script: "katakana" }),
        x.hear(6, "w.soosu:l", "ソース", "ソース|スイス|アイス", ["ソース: so-o-su, três batidas.", "ソース: so-o-su, three beats."]),
        byTrack(
          x.choice(7, "w.keeki:mr", ["Yuki manda uma foto da vitrine. O que está escrito?", "Yuki sends a photo of the shop window. What does it say?"], "ケーキ", [["bolo", "cake"], ["sorvete", "ice cream"], ["chocolate quente", "hot chocolate"]], ["ケーキ (kēki) = bolo.", "ケーキ (kēki) = cake."]),
          {
            travel: x.choice(7, "w.keeki:mr", ["Você procura algo doce na rua. O que vende a loja com esta placa?", "You're looking for something sweet. What does the shop with this sign sell?"], "ケーキ", [["bolo", "cake"], ["sorvete", "ice cream"], ["molho", "sauce"]], ["ケーキ (kēki) = bolo.", "ケーキ (kēki) = cake."]),
            study: x.choice(7, "w.keeki:mr", ["No mural da escola há um cartaz da aula de culinária. O que vão fazer?", "There's a poster for the cooking class on the school board. What will they make?"], "ケーキ", [["bolo", "cake"], ["sorvete", "ice cream"], ["molho", "sauce"]], ["ケーキ (kēki) = bolo.", "ケーキ (kēki) = cake."]),
          },
        ),
        x.translate(8, "w.keeki:cw", ["Você está escrevendo o cardápio de uma festa.", "You're writing the menu for a party."], ["bolo", "cake"], "ケーキ", ["ケーキ"], ["ケーキ, com ー depois de ケ.", "ケーキ, with ー after ケ."], { script: "katakana", known: { ケキ: ["mora.long_vowel", ["Faltou segurar o e: ケーキ tem três batidas.", "The e needs to be held: ケーキ has three beats."]] } }),
      ],
    },
    { recap: ["Quinze katakana e o ー. Ao digitar, use o hífen para o som longo: ke-ki vira ケーキ.", "Fifteen katakana plus ー. When typing, use a hyphen for the long sound: ke-ki becomes ケーキ."], items: ["w.keeki", "w.aisu", "w.kokoa"] },
  ],
});

const l4 = lesson("ja", {
  id: "ja.l1.u2.4",
  position: 4,
  title: ["Katakana 2: um café, por favor", "Katakana 2: a coffee, please"],
  canDo: ["Pedir uma coisa com 〜を ください e ler コーヒー e トマト.", "Ask for something with 〜を ください and read コーヒー and トマト."],
  after: ["ja.l1.u2.3"],
  steps: [
    { chars: ["kata.ta", "kata.chi", "kata.tsu", "kata.te", "kata.to"] },
    { ex: [x.read(1, "kata.tsu:r", "ツ", "tsu|shi|so", ["ツ = tsu: os traços ficam lado a lado e a curva desce. Em シ eles se empilham e ela sobe.", "ツ = tsu: the strokes sit side by side and the curve goes down. In シ they're stacked and it goes up."])] },
    { chars: ["kata.na", "kata.ni", "kata.nu", "kata.ne", "kata.no"] },
    { ex: [x.read(2, "kata.ne:r", "ネ", "ne|nu|te", ["ネ = ne.", "ネ = ne."])] },
    { chars: ["kata.ha", "kata.hi", "kata.fu", "kata.he", "kata.ho"] },
    { ex: [x.read(3, "kata.ho:r", "ホ", "ho|ha|o", ["ホ = ho. オ não tem o traço da direita.", "ホ = ho. オ lacks the stroke on the right."])] },
    { words: ["w.koohii", "w.hotto", "w.naifu"] },
    {
      ex: [
        x.dictation(4, "w.koohii:w", "コーヒー", ["コーヒー: ko-o-hi-i, quatro batidas e dois ー.", "コーヒー: ko-o-hi-i, four beats and two ー."], { script: "katakana", known: { "{コヒー|コーヒ|コヒ}": ["mora.long_vowel", ["As duas vogais são longas: コーヒー.", "Both vowels are long: コーヒー."]] } }),
      ],
    },
    {
      dialogue: {
        title: ["No balcão", "At the counter"],
        lines: [
          ["マリア", "すみません。コーヒーを ください。", "sumimasen. kōhī o kudasai.", ["Com licença. Um café, por favor.", "Excuse me. A coffee, please."]],
          ["てんいん", "はい。ホットですか、アイスですか。", "hai. hotto desu ka, aisu desu ka.", ["Claro. Quente ou gelado?", "Sure. Hot or iced?"]],
          ["マリア", "ホットを ください。", "hotto o kudasai.", ["Quente, por favor.", "Hot, please."]],
        ],
      },
    },
    {
      grammar: {
        title: ["Pedir: 〜を ください", "Asking: 〜を ください"],
        text: [
          "Diga o que você quer, depois を, depois ください. を marca o objeto: a coisa que você pede. Escreve-se を, mas soa o. Serve para lojas, cafés e restaurantes.",
          "Say what you want, then を, then ください. を marks the object: the thing you're asking for. It's written を but sounds like o. It works in shops, cafés and restaurants.",
        ],
        structure: "[coisa] を ください",
        examples: [["みずを ください。", ["Água, por favor.", "Water, please."]], ["コーヒーを ください。", ["Um café, por favor.", "A coffee, please."]]],
        contrast: ["は marca o assunto da frase; を marca o que você pede. コーヒーは ください não funciona como pedido simples.", "は marks the topic of the sentence; を marks what you're asking for. コーヒーは ください doesn't work as a simple request."],
      },
    },
    {
      ex: [
        x.gap(5, "g.wo-kudasai:u", ["Complete o pedido.", "Complete the order."], "コーヒー", "ください。", ["Um café, por favor.", "A coffee, please."], "を|は|の", ["を marca o que você pede.", "を marks what you're asking for."], { は: ["particle.wo", ["は marca o assunto. O que você pede leva を.", "は marks the topic. What you ask for takes を."]] }),
        x.order(6, "g.wo-kudasai:u w.mizu:m", ["Com licença. Água, por favor.", "Excuse me. Water, please."], "すみません。|みず|を|ください。", ["Primeiro chame (すみません), depois a coisa + を + ください.", "First get attention (すみません), then the thing + を + ください."]),
        byTrack(
          x.translate(7, "g.wo-kudasai:u w.ocha:c", ["No karaokê com os amigos, o atendente pergunta o que você quer.", "At karaoke with friends, the attendant asks what you'd like."], ["Chá, por favor.", "Tea, please."], "おちゃを ください。", ["(すみません)おちゃ(を){ください|おねがいします}", "おちゃ(を)ひとつ{ください|おねがいします}"], ["おちゃ + を + ください.", "おちゃ + を + ください."], { known: { "{おちゃ|お茶}は{ください|下さい}": ["particle.wo", ["Para pedir, use を.", "To ask for something, use を."]] } }),
          {
            travel: x.translate(7, "g.wo-kudasai:u w.ocha:c", ["No trem, passa o carrinho de bebidas.", "On the train, the drinks cart comes by."], ["Chá, por favor.", "Tea, please."], "おちゃを ください。", ["(すみません)おちゃ(を){ください|おねがいします}", "おちゃ(を)ひとつ{ください|おねがいします}"], ["おちゃ + を + ください.", "おちゃ + を + ください."], { known: { "{おちゃ|お茶}は{ください|下さい}": ["particle.wo", ["Para pedir, use を.", "To ask for something, use を."]] } }),
            study: x.translate(7, "g.wo-kudasai:u w.ocha:c", ["Na cantina da escola, é a sua vez na fila.", "It's your turn in the school cafeteria line."], ["Chá, por favor.", "Tea, please."], "おちゃを ください。", ["(すみません)おちゃ(を){ください|おねがいします}", "おちゃ(を)ひとつ{ください|おねがいします}"], ["おちゃ + を + ください.", "おちゃ + を + ください."], { known: { "{おちゃ|お茶}は{ください|下さい}": ["particle.wo", ["Para pedir, use を.", "To ask for something, use を."]] } }),
          },
        ),
      ],
    },
    { words: ["w.tomato"] },
    { ex: [x.choice(8, "w.tomato:mr", ["O que vem no sanduíche?", "What's in the sandwich?"], "トマト", [["tomate", "tomato"], ["ovo", "egg"], ["pão", "bread"]], ["トマト = tomate.", "トマト = tomato."])] },
    { speak: [["マリア", "すみません。コーヒーを ください。", "sumimasen. kōhī o kudasai.", ["Com licença. Um café, por favor.", "Excuse me. A coffee, please."], ["すみません。コーヒーをください。"]]] },
    { recap: ["Você já consegue pedir qualquer coisa cujo nome saiba: 〜を ください.", "You can now ask for anything you know the name of: 〜を ください."], items: ["w.koohii", "w.hotto", "w.tomato"] },
  ],
});

export const unit2FirstLessons = [l1, l2, l3, l4];
