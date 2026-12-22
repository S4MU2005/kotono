/**
 * Japonês — Missão da unidade 1: a festa de boas-vindas.
 * Os ids `ja.l1.u1.a.e1` a `e8` vêm da antiga avaliação e continuam com o mesmo tipo e alvo.
 * STATUS: não revisado por falante nativo.
 */
import { exercises, lesson } from "../authoring";

const x = exercises("ja");

export const japaneseMission1 = lesson("ja", {
  id: "ja.l1.u1.a",
  position: 8,
  title: ["Missão: a festa de boas-vindas", "Mission: the welcome party"],
  canDo: ["Cumprimentar, ler um crachá, apresentar-se e conversar com quem você acabou de conhecer.", "Greet people, read a name tag, introduce yourself and talk with someone you've just met."],
  after: ["ja.l1.u1.7"],
  isMission: true,
  steps: [
    {
      mission: {
        scene: [
          "É noite de boas-vindas num centro de intercâmbio em Tóquio. Você é Maria, estudante de japonês, e não conhece ninguém. Todos usam crachá em hiragana.",
          "It's welcome night at an exchange center in Tokyo. You are Maria, a student of Japanese, and you don't know anyone. Everyone is wearing a name tag in hiragana.",
        ],
        goals: [
          ["Cumprimentar e se apresentar no registro certo.", "Greet people and introduce yourself in the right register."],
          ["Ler os crachás e entender quem é quem.", "Read the name tags and work out who is who."],
          ["Entender o que as pessoas dizem e responder.", "Understand what people say and answer them."],
        ],
      },
    },
    {
      ex: [
        x.roleplay(9, "p.hajimemashite:u g.wa-desu:u", ["Cumprimente Sato na entrada.", "Greet Sato at the entrance."],
          ["São 19h. Sato recebe os convidados na porta.", "It's 7 p.m. Sato is welcoming guests at the door."],
          [
            ["さとう", "こんばんは。", ["Boa noite.", "Good evening."]],
            { say: ["こんばんは。", "おはようございます。"] },
            ["さとう", "はじめまして。さとうです。", ["Muito prazer. Sou Sato.", "Nice to meet you. I'm Sato."]],
            { say: ["はじめまして。マリアです。", "はじめまして。マリアさんです。"] },
            ["さとう", "よろしくおねがいします。", ["Prazer em conhecer você.", "Pleased to meet you."]],
            { say: ["よろしくおねがいします。", "すみません。"] },
          ],
          ["À noite, こんばんは. Depois はじめまして, o nome com です e よろしくおねがいします.", "In the evening, こんばんは. Then はじめまして, your name with です and よろしくおねがいします."],
          {
            "おはようございます。": ["おはようございます é só de manhã.", "おはようございます is only for the morning."],
            "はじめまして。マリアさんです。": ["さん é para os outros, nunca para si.", "さん is for other people, never for yourself."],
            "すみません。": ["すみません é com licença ou desculpe. A resposta natural é repetir よろしくおねがいします.", "すみません means excuse me or sorry. The natural reply is to repeat よろしくおねがいします."],
          }),
        x.choice(11, "w.kaishain:rm", ["Leia o crachá. Quem é esta pessoa?", "Read the name tag. Who is this person?"], "たなか・かいしゃいん",
          [["Tanaka, funcionário(a) de empresa", "Tanaka, a company employee"], ["Tanaka, professor(a)", "Tanaka, a teacher"], ["Nakata, estudante", "Nakata, a student"]],
          ["たなか = Tanaka; かいしゃいん = funcionário(a) de empresa.", "たなか = Tanaka; かいしゃいん = company employee."],
          [["Professor(a) é せんせい.", "Teacher is せんせい."], ["O nome se lê ta-na-ka, e estudante é がくせい.", "The name reads ta-na-ka, and student is がくせい."]]),
        x.read(1, "kana.ne:r", "ね", "ne|nu|re", ["ね (ne): o gato com o rabo enrolado.", "ね (ne): the cat with a curled tail."]),
        x.hear(2, "p.sumimasen:l", "すみません", "すみません|そうですか|こんばんは", ["すみません = com licença ou desculpe. Alguém quer passar.", "すみません = excuse me or sorry. Someone wants to get through."]),
      ],
    },
    {
      ex: [
        x.choice(3, "w.sensei:c", ["Você quer apontar o professor. Qual palavra usa?", "You want to point out the teacher. Which word do you use?"], ["professor(a)", "teacher"],
          ["せんせい", "がくせい", "かいしゃいん"], ["せんせい = professor(a).", "せんせい = teacher."]),
        x.hear(12, "w.gakusei:l", "わたしは がくせいです", "わたしは がくせいです|わたしは せんせいです|がくせいじゃないです",
          ["がくせいです = sou estudante.", "がくせいです = I'm a student."]),
        x.gap(4, "g.no:u", ["Complete o que diz a professora.", "Complete what the teacher says."], "にほんご", "せんせいです。", ["Sou professora de japonês.", "I'm a Japanese teacher."], "の|は|か",
          ["の liga os dois substantivos: professora de japonês.", "の links the two nouns: teacher of Japanese."],
          { は: ["particle.no_wa", ["は marcaria o tópico; aqui é \"professora DE japonês\".", "は would mark the topic; here it's \"teacher OF Japanese\"."]] }),
        x.register(10, "g.ka:u", { speaker: ["Você (Maria)", "You (Maria)"], listener: ["Tanaka, que você acabou de conhecer", "Tanaka, whom you've just met"], situation: ["Você quer saber se Tanaka é estudante.", "You want to know if Tanaka is a student."] },
          ["たなかさんは がくせいですか。", "たなか、がくせい？"],
          ["Com quem você acabou de conhecer: nome + さん e ですか.", "With someone you've just met: name + さん and ですか."],
          [["Sem さん e sem です, a pergunta é casual demais para um primeiro encontro.", "Without さん and です, the question is too casual for a first meeting."]]),
        x.dictation(5, "w.sushi:w", "すし", ["すし: foi o que serviram na festa.", "すし: that's what they served at the party."]),
        x.match(7, "w.asa:mr w.kasa:mr w.isu:mr", [["あさ", ["manhã", "morning"]], ["かさ", ["guarda-chuva", "umbrella"]], ["いす", ["cadeira", "chair"]]],
          ["あさ manhã · かさ guarda-chuva · いす cadeira.", "あさ morning · かさ umbrella · いす chair."]),
      ],
    },
    {
      ex: [
        x.transform(6, "g.janai:u", "にほんじんです", ["negativa educada (não sou japonês/japonesa)", "polite negative (I'm not Japanese)"], "にほんじんじゃないです",
          ["{にほんじん|日本人}{じゃないです|じゃありません|ではないです|ではありません}"], ["です → じゃないです.", "です → じゃないです."]),
        x.dictation(13, "w.gakusei:w", "がくせい", ["がくせい (gakusei) = estudante. Repare no dakuten de が.", "がくせい (gakusei) = student. Notice the dakuten on が."]),
        x.spot(14, "g.wa-desu:u", "わたしわ|ブラジルじん|です。", ["Eu sou brasileiro(a).", "I'm Brazilian."], 0, "わたしは", "particle.wa_ha",
          ["A partícula de tópico soa wa, mas se escreve は.", "The topic particle sounds like wa but is written は."]),
        x.choice(18, "w.nihongo:rm", ["O que está escrito na porta da sala?", "What does the sign on the door say?"], "にほんご",
          [["língua japonesa", "Japanese (the language)"], ["Japão", "Japan"], ["pessoa japonesa", "Japanese person"]],
          ["にほん (Japão) + ご (língua).", "にほん (Japan) + ご (language)."], [["Japão é só にほん.", "Japan is just にほん."], ["Pessoa japonesa é にほんじん.", "Japanese person is にほんじん."]]),
        x.roleplay(16, "g.ka:u g.janai:u", ["Converse com Tanaka.", "Talk with Tanaka."],
          ["Tanaka se aproxima de você com um copo de chá.", "Tanaka comes over to you with a cup of tea."],
          [
            ["たなか", "マリアさんは せんせいですか。", ["Maria, você é professora?", "Maria, are you a teacher?"]],
            { say: ["いいえ、がくせいです。", "はい、がくせいです。"] },
            ["たなか", "そうですか。わたしは かいしゃいんです。", ["Ah, é? Eu trabalho numa empresa.", "Oh, I see. I work for a company."]],
            { say: ["そうですか。", "ありがとうございます。"] },
            ["たなか", "マリアさんは ブラジルじんですか。", ["Você é brasileira?", "Are you Brazilian?"]],
            { say: ["はい、ブラジルじんです。", "はい、ブラジルです。"] },
          ],
          ["いいえ nega, はい confirma, e そうですか mostra que você está acompanhando.", "いいえ denies, はい confirms, and そうですか shows that you're following."],
          {
            "はい、がくせいです。": ["はい confirmaria que você é professora.", "はい would confirm that you're a teacher."],
            "ありがとうございます。": ["Ninguém fez nada por você ainda. Para \"ah, entendi\", そうですか.", "Nobody has done anything for you yet. For \"I see\", say そうですか."],
            "はい、ブラジルです。": ["Isso diz \"é o Brasil\". Nacionalidade leva じん.", "That says \"it's Brazil\". Nationality takes じん."],
          }),
        x.gap(19, "g.ka:u", ["Complete a pergunta.", "Complete the question."], "さとうさんは せんせいです", "。", ["Sato, você é professor(a)?", "Sato, are you a teacher?"], "か|の|は",
          ["か no fim transforma a frase em pergunta.", "か at the end turns the sentence into a question."],
          { の: ["particle.no_ka", ["の liga substantivos; com です, a pergunta educada termina em か.", "の links nouns; with です, the polite question ends in か."]] }),
        x.dictation(17, "w.nihon:w", "にほん", ["にほん (nihon) = Japão.", "にほん (nihon) = Japan."]),
        x.register(15, "p.arigatou:u", { speaker: ["Você (Maria)", "You (Maria)"], listener: ["Sato, que organizou a festa", "Sato, who organized the party"], situation: ["Sato traz um guarda-chuva para você. Agradeça.", "Sato brings you an umbrella. Say thank you."] },
          ["ありがとうございます。", "ありがとう。"],
          ["Com quem você acabou de conhecer, a forma completa: ありがとうございます.", "With someone you've just met, use the full form: ありがとうございます."],
          [["Sozinho, ありがとう é casual: serve para amigos e família.", "On its own, ありがとう is casual: it's for friends and family."]]),
        x.translate(8, "g.ka:u w.jin:c", ["Você quer saber se Tanaka é japonês.", "You want to know if Tanaka is Japanese."], ["Tanaka, você é japonês?", "Tanaka, are you Japanese?"],
          "たなかさんは にほんじんですか。", ["(たなかさん(は))にほんじんですか"], ["Nome + さん + は + にほんじん + ですか.", "Name + さん + は + にほんじん + ですか."],
          { unnatural: { "({たなか|田中}さん(は)){にほん|日本}の{かた|方}ですか": ["Certo, e ainda mais educado: かた é \"pessoa\" com respeito. O treino aqui é にほんじん.", "Correct, and even more polite: かた is a respectful word for \"person\". The practice here is にほんじん."] } }),
      ],
    },
    {
      speak: [
        ["マリア", "はじめまして。マリアです。", "hajimemashite. maria desu.", ["Muito prazer. Sou Maria.", "Nice to meet you. I'm Maria."], ["初めまして。マリアです。"]],
        ["マリア", "にほんごの がくせいです。よろしくおねがいします。", "nihongo no gakusei desu. yoroshiku onegaishimasu.", ["Sou estudante de japonês. Prazer em conhecer você.", "I'm a student of Japanese. Pleased to meet you."], ["日本語の学生です。よろしくお願いします。"]],
      ],
    },
    { recap: ["Você chegou sem conhecer ninguém e saiu conversando. O que você errou já entrou nas suas revisões.", "You arrived not knowing anyone and left having had real conversations. Anything you missed is already in your reviews."] },
  ],
});
