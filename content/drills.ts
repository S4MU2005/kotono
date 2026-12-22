/**
 * Treino dos erros recorrentes: para cada tag, o contraste explicado e exercícios extras.
 * Os exercícios da própria aula que detectam a tag também entram no treino. Escrito por nós,
 * nunca gerado na hora. STATUS: não revisado por falante nativo.
 * O content:build falha se uma tag do conteúdo não tiver nome, contraste ou 3 exercícios.
 */
import { exercises, loc, type Def, type Txt } from "./authoring";

const ja = exercises("ja");
const ko = exercises("ko");

type Drill = { contrast: Txt; /** Aula que ensina o ponto: os extras ficam guardados nela, fora do percurso normal. */ extra?: { lesson: string; items: Def[] }[] };

const SOUND: Txt = ["さんびゃく (300), ろっぴゃく (600), はっぴゃく (800).", "さんびゃく (300), ろっぴゃく (600), はっぴゃく (800)."];

export const drills: Record<string, Drill> = {
  "particle.wa_ha": {
    contrast: ["A partícula de tópico soa wa, mas se escreve は. わ aparece dentro de palavras, como わたし. Se vem depois do assunto da frase, é は.", "The topic particle sounds like wa but is written は. わ appears inside words, like わたし. If it comes after the topic of the sentence, it's は."],
  },
  "particle.wo": {
    contrast: ["を marca o que você pede ou recebe a ação: みずを ください. は marca o assunto: みずは おいしいです. Pergunte: estou pedindo a coisa, ou falando sobre ela?", "を marks what you ask for or act on: みずを ください. は marks the topic: みずは おいしいです. Ask yourself: am I asking for the thing, or talking about it?"],
  },
  "particle.no_ka": {
    contrast: ["か no fim faz a pergunta educada: がくせいですか. の liga dois substantivos: にほんごの せんせい.", "か at the end makes a polite question: がくせいですか. の links two nouns: にほんごの せんせい."],
    extra: [{ lesson: "ja.l1.u1.6", items: [
      ja.gap(21, "g.ka:u", ["Complete a pergunta.", "Complete the question."], "たなかさんは かいしゃいんです", "。", ["Tanaka, você trabalha numa empresa?", "Tanaka, do you work for a company?"], "か|の", ["É uma pergunta: か no fim.", "It's a question: か at the end."], { の: ["particle.no_ka", ["の liga substantivos. Pergunta educada termina em か.", "の links nouns. A polite question ends in か."]] }),
      ja.gap(26, "g.ka:u", ["Complete a pergunta.", "Complete the question."], "マリアさんは せんせいです", "。", ["Maria, você é professora?", "Maria, are you a teacher?"], "か|の", ["か transforma a frase em pergunta.", "か turns the sentence into a question."], { の: ["particle.no_ka", ["の sozinho no fim não faz a pergunta educada com です.", "の on its own at the end doesn't make the polite question with です."]] }),
    ] }],
  },
  "particle.no_wa": {
    contrast: ["の junta dois substantivos num só: わたしの せんせい = meu professor. は separa o assunto do resto: わたしは せんせいです = eu sou professor. Uma letra muda quem é o professor.", "の joins two nouns into one: わたしの せんせい = my teacher. は separates the topic from the rest: わたしは せんせいです = I am a teacher. One letter changes who the teacher is."],
    extra: [{ lesson: "ja.l1.u1.6", items: [
      ja.gap(22, "g.no:u", ["Complete.", "Complete it."], "わたし", "せんせいです。", ["É o meu professor.", "This is my teacher."], "の|は", ["わたしの せんせい = meu professor.", "わたしの せんせい = my teacher."], { は: ["particle.no_wa", ["わたしは せんせいです quer dizer \"eu sou professor\".", "わたしは せんせいです means \"I am a teacher\"."]] }),
      ja.gap(23, "g.no:u", ["Complete.", "Complete it."], "にほんご", "がくせいです。", ["Sou estudante de japonês.", "I'm a student of Japanese."], "の|は", ["にほんごの がくせい = estudante de japonês.", "にほんごの がくせい = student of Japanese."], { は: ["particle.no_wa", ["Aqui é \"estudante DE japonês\": の.", "Here it's \"student OF Japanese\": の."]] }),
      ja.gap(27, "g.no:u", ["Complete.", "Complete it."], "たなかさん", "かさです。", ["É o guarda-chuva do Tanaka.", "It's Tanaka's umbrella."], "の|は", ["たなかさんの かさ = o guarda-chuva do Tanaka.", "たなかさんの かさ = Tanaka's umbrella."], { は: ["particle.no_wa", ["たなかさんは かさです diria que o Tanaka é um guarda-chuva.", "たなかさんは かさです would say Tanaka is an umbrella."]] }),
    ] }],
  },
  "particle.to": {
    contrast: ["と soma duas coisas: パンと サラダ. の faz uma coisa explicar a outra: にほんごの せんせい. を vem uma vez só, depois da última coisa da lista.", "と adds two things: パンと サラダ. の makes one thing describe the other: にほんごの せんせい. を comes only once, after the last thing on the list."],
    extra: [{ lesson: "ja.l1.u2.8", items: [
      ja.gap(21, "g.to:u", ["Complete o pedido.", "Complete the order."], "みず", "おちゃを ください。", ["Água e chá, por favor.", "Water and tea, please."], "と|を", ["と entre as duas bebidas; を só no fim.", "と between the two drinks; を only at the end."], { を: ["particle.to", ["を só aparece depois da última coisa.", "を only appears after the last thing."]] }),
    ] }],
  },
  "suffix.san_self": {
    contrast: ["さん mostra respeito pela outra pessoa. Para você mesmo, só o nome: マリアです. Para os outros, com さん: たなかさんです.", "さん shows respect for the other person. For yourself, just the name: マリアです. For others, with さん: たなかさんです."],
    extra: [{ lesson: "ja.l1.u1.5", items: [
      ja.spot(21, "g.san:u", "はじめまして。|マリアさん|です。", ["Muito prazer. Eu sou Maria.", "Nice to meet you. I'm Maria."], 1, "マリア", "suffix.san_self", ["Você está falando de si: sem さん.", "You're talking about yourself: no さん."]),
    ] }],
  },
  "suffix.jin_missing": {
    contrast: ["ブラジル é o país. ブラジルじん é a pessoa. Para dizer de onde você é com です, precisa de じん.", "ブラジル is the country. ブラジルじん is the person. To say your nationality with です, you need じん."],
    extra: [{ lesson: "ja.l1.u1.5", items: [
      ja.spot(22, "w.jin:m", "わたしは|ブラジル|です。", ["Eu sou brasileiro(a).", "I'm Brazilian."], 1, "ブラジルじん", "suffix.jin_missing", ["Sem じん, a frase diz \"eu sou o Brasil\".", "Without じん, the sentence says \"I am Brazil\"."]),
      ja.translate(23, "w.jin:c", ["Você apresenta uma amiga de Tóquio.", "You're introducing a friend from Tokyo."], ["Yuki é japonesa.", "Yuki is Japanese."], "ゆきさんは にほんじんです。", ["ゆき(さん)はにほんじんです"], ["にほん + じん = japonesa.", "にほん + じん = Japanese person."], { known: { "ゆき(さん)は{にほん|日本}です": ["suffix.jin_missing", ["にほん é o país. Para a pessoa, にほんじん.", "にほん is the country. For the person, にほんじん."]] } }),
    ] }],
  },
  "negation.janai": {
    contrast: ["Para negar, です vira じゃないです: がくせいです → がくせいじゃないです. O じゃ não pode faltar. じゃありません também está certo.", "To make it negative, です becomes じゃないです: がくせいです → がくせいじゃないです. The じゃ can't be dropped. じゃありません is also correct."],
    extra: [{ lesson: "ja.l1.u1.6", items: [
      ja.transform(24, "g.janai:u", "せんせいです", ["negativa educada", "polite negative"], "せんせいじゃないです", ["{せんせい|先生}{じゃないです|じゃありません|ではないです|ではありません}"], ["です → じゃないです.", "です → じゃないです."], { known: { "{せんせい|先生}{ないです|です|ですない}": ["negation.janai", ["Falta o じゃ: せんせいじゃないです.", "じゃ is missing: せんせいじゃないです."]] } }),
      ja.spot(25, "g.janai:u", "いいえ、|かいしゃいん|ないです。", ["Não, não trabalho numa empresa.", "No, I don't work for a company."], 2, "じゃないです。", "negation.janai", ["Depois de um substantivo, a negativa é じゃないです.", "After a noun, the negative is じゃないです."]),
    ] }],
  },
  "kana.dakuten": {
    contrast: ["As duas marquinhas mudam a consoante: か ka → が ga, す su → ず zu, た ta → だ da. Ao ouvir g, z, d ou b, procure as marquinhas.", "The two marks change the consonant: か ka → が ga, す su → ず zu, た ta → だ da. When you hear g, z, d or b, look for the marks."],
    extra: [{ lesson: "ja.l1.u2.1", items: [
      ja.dictation(21, "w.mizu:w", "みず", ["みず = água: ず, com marquinhas.", "みず = water: ず, with marks."], { known: { みす: ["kana.dakuten", ["す é su. Você ouviu zu: ず.", "す is su. You heard zu: ず."]] } }),
      ja.dictation(22, "w.kudamono:w", "くだもの", ["くだもの = fruta: だ, com marquinhas.", "くだもの = fruit: だ, with marks."], { known: { くたもの: ["kana.dakuten", ["た é ta. Você ouviu da: だ.", "た is ta. You heard da: だ."]] } }),
    ] }],
  },
  "mora.small_kana": {
    contrast: ["Pequeno, ゃ se junta ao anterior numa batida só: きゃ (kya). Grande, や é outra batida: きや (ki-ya).", "Small ゃ joins the kana before it in one beat: きゃ (kya). Big や is another beat: きや (ki-ya)."],
    extra: [{ lesson: "ja.l1.u2.2", items: [
      ja.dictation(21, "w.gyuunyuu:w", "ぎゅうにゅう", ["ぎゅうにゅう: os dois ゅ são pequenos.", "ぎゅうにゅう: both ゅ are small."], { known: { "{ぎゆうにゅう|ぎゅうにゆう|ぎゆうにゆう}": ["mora.small_kana", ["ゆ grande é outra batida. Aqui os dois são pequenos.", "Big ゆ is a separate beat. Both are small here."]] } }),
      ja.dictation(22, "w.toukyou:w", "とうきょう", ["とうきょう: ょ pequeno.", "とうきょう: small ょ."], { known: { とうきよう: ["mora.small_kana", ["Com よ grande seria ki-yo.", "With a big よ it would be ki-yo."]] } }),
    ] }],
  },
  "mora.long_vowel": {
    contrast: ["A vogal longa dura duas batidas, e isso faz parte da palavra. Em katakana, ー marca a segunda batida: ケ・ー・キ. Conte nos dedos antes de escrever.", "A long vowel lasts two beats, and that's part of the word. In katakana, ー marks the second beat: ケ・ー・キ. Count on your fingers before writing."],
    extra: [{ lesson: "ja.l1.u2.3", items: [
      ja.dictation(21, "w.soosu:w", "ソース", ["ソース: so-o-su, três batidas.", "ソース: so-o-su, three beats."], { script: "katakana", known: { "{ソス|ソスー}": ["mora.long_vowel", ["O o é longo: ソース.", "The o is long: ソース."]] } }),
    ] }],
  },
  "script.katakana": {
    contrast: ["Palavras que vieram de outras línguas se escrevem em katakana: ケーキ, パン, コーヒー. Palavras japonesas ficam em hiragana por enquanto: みず, おちゃ.", "Words that came from other languages are written in katakana: ケーキ, パン, コーヒー. Japanese words stay in hiragana for now: みず, おちゃ."],
  },
  "demo.distance": {
    contrast: ["Pense em quem está perto da coisa. Perto de mim: これ. Perto de você: それ. Longe dos dois: あれ.", "Think about who is near the thing. Near me: これ. Near you: それ. Far from both: あれ."],
    extra: [{ lesson: "ja.l1.u2.5", items: [
      ja.gap(21, "g.kosoa:u", ["A amiga à sua frente segura uma caixa.", "The friend facing you is holding a box."], "", "は なんですか。", ["O que é isso?", "What's that?"], "それ|これ|あれ", ["A caixa está com ela: それ.", "The box is with her: それ."], { これ: ["demo.distance", ["これ seria algo na sua mão.", "これ would be something in your hand."]], あれ: ["demo.distance", ["あれ seria algo longe das duas.", "あれ would be something far from you both."]] }),
    ] }],
  },
  "number.sound_change": {
    contrast: ["Só três centenas mudam de som: さんびゃく (300), ろっぴゃく (600), はっぴゃく (800). As outras seguem a regra: にひゃく, よんひゃく, ごひゃく.", "Only three hundreds change sound: さんびゃく (300), ろっぴゃく (600), はっぴゃく (800). The others follow the rule: にひゃく, よんひゃく, ごひゃく."],
    extra: [{ lesson: "ja.l1.u2.7", items: [
      ja.transform(21, "g.hundreds:u", "600", ["por extenso, em hiragana", "in words, in hiragana"], "ろっぴゃく", ["ろっぴゃく"], SOUND, { known: { "{ろくひゃく|ろくびゃく|ろくぴゃく|ろっひゃく|ろっびゃく}": ["number.sound_change", ["ろく perde o く e ひゃく vira ぴゃく: ろっぴゃく.", "ろく loses its く and ひゃく becomes ぴゃく: ろっぴゃく."]] } }),
      ja.transform(22, "g.hundreds:u", "800", ["por extenso, em hiragana", "in words, in hiragana"], "はっぴゃく", ["はっぴゃく"], SOUND, { known: { "{はちひゃく|はちびゃく|はちぴゃく|はっひゃく|はっびゃく}": ["number.sound_change", ["はち vira はっ e ひゃく vira ぴゃく: はっぴゃく.", "はち becomes はっ and ひゃく becomes ぴゃく: はっぴゃく."]] } }),
    ] }],
  },
  "copula.ieyo_yeyo": {
    contrast: ["Olhe a última sílaba. Com 받침: 이에요 (학생이에요). Sem 받침: 예요 (의사예요).", "Look at the last syllable. With a 받침: 이에요 (학생이에요). Without one: 예요 (의사예요)."],
  },
  "particle.eun_neun": {
    contrast: ["A mesma partícula, duas formas. Com 받침: 은 (선생님은). Sem 받침: 는 (저는).", "The same particle, two forms. With a 받침: 은 (선생님은). Without one: 는 (저는)."],
    extra: [{ lesson: "ko.l1.u1.6", items: [
      ko.gap(21, "g.eun-neun:u", ["은 ou 는?", "은 or 는?"], "선생님", " 한국 사람이에요.", ["O professor é coreano.", "The teacher is Korean."], "은|는", ["님 tem 받침: 은.", "님 has a 받침: 은."], { 는: ["particle.eun_neun", ["는 é para palavras sem 받침.", "는 is for words with no 받침."]] }),
      ko.gap(22, "g.eun-neun:u", ["은 ou 는?", "은 or 는?"], "마리아 씨", " 회사원이에요.", ["Maria trabalha numa empresa.", "Maria works for a company."], "는|은", ["씨 termina em vogal: 는.", "씨 ends in a vowel: 는."], { 은: ["particle.eun_neun", ["은 é para palavras com 받침.", "은 is for words with a 받침."]] }),
    ] }],
  },
  "particle.i_ga": {
    contrast: ["A mesma partícula, duas formas. Com 받침: 이 (학생이 아니에요). Sem 받침: 가 (의사가 아니에요).", "The same particle, two forms. With a 받침: 이 (학생이 아니에요). Without one: 가 (의사가 아니에요)."],
    extra: [{ lesson: "ko.l1.u1.7", items: [
      ko.gap(21, "g.anieyo:u", ["이 ou 가?", "이 or 가?"], "저는 선생님", " 아니에요.", ["Eu não sou professor(a).", "I'm not a teacher."], "이|가", ["님 tem 받침: 이.", "님 has a 받침: 이."], { 가: ["particle.i_ga", ["가 é para palavras sem 받침.", "가 is for words with no 받침."]] }),
    ] }],
  },
  "demo.distance_ko": {
    contrast: ["Pense em quem está perto da coisa. Perto de mim: 이거. Perto de você: 그거. Longe dos dois: 저거. Por isso 이거 뭐예요? costuma receber a resposta 그거….", "Think about who is near the thing. Near me: 이거. Near you: 그거. Far from both: 저거. That's why 이거 뭐예요? often gets the answer 그거…."],
  },
  "negation.eopseoyo": {
    contrast: ["있어요 tem um contrário próprio: 없어요. Não se põe 안 na frente. E \"não é\" é outra coisa: 아니에요.", "있어요 has its own opposite: 없어요. You don't put 안 in front. And \"is not\" is something else: 아니에요."],
    extra: [{ lesson: "ko.l1.u2.3", items: [
      ko.transform(21, "g.isseoyo:u", "시간이 있어요", ["o contrário: não ter", "the opposite: not have"], "시간이 없어요", ["시간(이) {없어요|없습니다}"], ["있어요 → 없어요.", "있어요 → 없어요."], { known: { "시간(이) {안 있어요|안있어요}": ["negation.eopseoyo", ["Use a palavra própria: 없어요.", "Use the separate word: 없어요."]] } }),
      ko.translate(22, "w.keompyuteo:c g.isseoyo:u", ["Alguém pede para usar um computador na sala do clube.", "Someone asks to use a computer in the club room."], ["Não há computador.", "There's no computer."], "컴퓨터가 없어요.", ["컴퓨터{가|는} {없어요|없습니다}", "컴퓨터 {없어요|없습니다}"], ["컴퓨터가 + 없어요.", "컴퓨터가 + 없어요."], { known: { "{컴퓨터|컴퓨터가|컴퓨터는} {안 있어요|안있어요}": ["negation.eopseoyo", ["있어요 não leva 안. Diga 없어요.", "있어요 doesn't take 안. Say 없어요."]] } }),
    ] }],
  },
  "particle.e": {
    contrast: ["에 marca onde algo está: 학교에 있어요 = está na escola. 이/가 marca a coisa que existe: 학교가 있어요 = há uma escola.", "에 marks where something is: 학교에 있어요 = is at school. 이/가 marks the thing that exists: 학교가 있어요 = there's a school."],
  },
  "position.order": {
    contrast: ["Em coreano, a referência vem antes da posição: 책상 위에 = mesa + em cima. Comece pelo objeto que serve de referência.", "In Korean, the reference comes before the position: 책상 위에 = desk + on top. Start with the object you're using as a reference."],
  },
  "number.sino_order": {
    contrast: ["Depois de 십, soma: 십오 = 15. Antes de 십, multiplica: 오십 = 50. E dez é só 십, sem 일.", "After 십, you add: 십오 = 15. Before 십, you multiply: 오십 = 50. And ten is just 십, with no 일."],
  },
  "batchim.missing": {
    contrast: ["O 받침 é curto e sem vogal depois, por isso escapa fácil. Antes de escrever, repita a palavra e preste atenção em como a boca fecha: 책 para no ㄱ.", "The 받침 is short, with no vowel after it, so it's easy to miss. Before writing, repeat the word and notice how your mouth closes: 책 stops at ㄱ."],
    extra: [{ lesson: "ko.l1.u1.5", items: [
      ko.dictation(21, "w.chaek:w", "책", ["책 = livro. Fecha em ㄱ.", "책 = book. It closes on ㄱ."], { known: { "{채|체}": ["batchim.missing", ["Faltou o ㄱ final: 책.", "The final ㄱ is missing: 책."]] } }),
      ko.dictation(22, "w.haksaeng:w", "학생", ["학생 = estudante. 받침 ㄱ e ㅇ.", "학생 = student. 받침 ㄱ and ㅇ."], { known: { "{하생|학새|하새}": ["batchim.missing", ["As duas sílabas têm 받침: 학 e 생.", "Both syllables have a 받침: 학 and 생."]] } }),
    ] }],
  },
};

/** Contraste de cada tag, para a tela de treino. */
export const contrasts = Object.fromEntries(Object.entries(drills).map(([tag, d]) => [tag, loc(d.contrast)]));
