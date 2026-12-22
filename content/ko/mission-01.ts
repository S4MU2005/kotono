/**
 * Coreano — Missão da unidade 1: o primeiro dia no clube de línguas.
 * Os ids `ko.l1.u1.a.e1` a `e8` vêm da antiga avaliação e continuam com o mesmo tipo e alvo.
 * STATUS: não revisado por falante nativo.
 */
import { exercises, lesson } from "../authoring";

const x = exercises("ko");

export const koreanMission1 = lesson("ko", {
  id: "ko.l1.u1.a",
  position: 8,
  title: ["Missão: o clube de línguas", "Mission: the language club"],
  canDo: ["Cumprimentar, ler placas e crachás em Hangul, apresentar-se e conversar com quem você acabou de conhecer.", "Greet people, read signs and name tags in Hangul, introduce yourself and talk with someone you've just met."],
  after: ["ko.l1.u1.7"],
  isMission: true,
  steps: [
    {
      mission: {
        scene: [
          "É o primeiro encontro de um clube de línguas em Seul. Você é Maria, brasileira e funcionária de empresa. Há crachás, livros e gente querendo conversar.",
          "It's the first meeting of a language club in Seoul. You are Maria, Brazilian, and you work for a company. There are name tags, books and people who want to talk.",
        ],
        goals: [
          ["Cumprimentar e se apresentar em 해요체.", "Greet people and introduce yourself in 해요체."],
          ["Ler o que está escrito nos crachás e nos livros.", "Read what's written on the name tags and books."],
          ["Entender as perguntas e responder.", "Understand the questions and answer them."],
        ],
      },
    },
    {
      ex: [
        x.roleplay(9, "p.annyeong:u g.ieyo-yeyo:u p.mwoyeyo:u", ["Converse com Minjun na recepção.", "Talk with Minjun at the front desk."],
          ["Minjun recebe os participantes e prepara os crachás.", "Minjun is welcoming participants and making name tags."],
          [
            ["민준", "안녕하세요!", ["Olá!", "Hello!"]],
            { say: ["안녕하세요!", "죄송합니다!"] },
            ["민준", "이름이 뭐예요?", ["Qual é o seu nome?", "What's your name?"]],
            { say: ["마리아예요.", "마리아이에요."] },
            ["민준", "학생이에요?", ["Você é estudante?", "Are you a student?"]],
            { say: ["아니요, 회사원이에요.", "네, 회사원이에요."] },
          ],
          ["마리아 termina em vogal: 예요. 회사원 tem 받침: 이에요. Para corrigir, comece com 아니요.", "마리아 ends in a vowel: 예요. 회사원 has a 받침: 이에요. To correct someone, start with 아니요."],
          {
            "죄송합니다!": ["죄송합니다 é um pedido de desculpas.", "죄송합니다 is an apology."],
            "마리아이에요.": ["마리아 termina em vogal: 예요.", "마리아 ends in a vowel: 예요."],
            "네, 회사원이에요.": ["네 confirmaria que você é estudante.", "네 would confirm that you're a student."],
          }),
        x.choice(11, "w.seonsaengnim:rm", ["Leia o crachá. Quem é esta pessoa?", "Read the name tag. Who is this person?"], "한국어 선생님",
          [["professor(a) de coreano", "Korean teacher"], ["estudante de coreano", "Korean student"], ["médico(a) coreano(a)", "Korean doctor"]],
          ["한국어 (língua coreana) + 선생님 (professor).", "한국어 (Korean language) + 선생님 (teacher)."], [["Estudante é 학생.", "Student is 학생."], ["Médico é 의사.", "Doctor is 의사."]]),
        x.read(1, "jamo.yeo:r", "여", "yeo|ya|yo", ["ㅕ: dois galhos para dentro = yeo.", "ㅕ: two branches pointing in = yeo."]),
        x.hear(2, "w.ppul:l", "뿔", "뿔|불|풀", ["뿔 (ppul): som tenso, sem sopro.", "뿔 (ppul): a tense sound, with no puff of air."]),
      ],
    },
    {
      ex: [
        x.gap(3, "g.ieyo-yeyo:u", ["이에요 ou 예요?", "이에요 or 예요?"], "저는 선생님", ".", ["Eu sou professor(a).", "I'm a teacher."], "이에요|예요", ["님 tem 받침: 이에요.", "님 has a 받침: 이에요."],
          { 예요: ["copula.ieyo_yeyo", ["예요 é para palavras sem 받침.", "예요 is for words with no 받침."]] }),
        x.choice(4, "w.uyu:c", ["Na mesa há bebidas. Como se diz \"leite\"?", "There are drinks on the table. How do you say \"milk\"?"], ["leite", "milk"], ["우유", "오이", "아이"], ["우유 = leite.", "우유 = milk."], [["오이 é pepino.", "오이 is cucumber."], ["아이 é criança.", "아이 is child."]]),
        x.dictation(5, "w.chaek:w", "책", ["책 = livro. Termina em ㄱ.", "책 = book. It ends in ㄱ."]),
        x.hear(12, "w.haksaeng:l", "저는 학생이에요", "저는 학생이에요|저는 선생님이에요|학생이 아니에요", ["학생이에요 = sou estudante.", "학생이에요 = I'm a student."]),
        x.register(10, "p.mwoyeyo:u", { speaker: ["Você (Maria)", "You (Maria)"], listener: ["Uma pessoa mais velha do clube", "An older member of the club"], situation: ["Vocês acabaram de se sentar lado a lado. Você quer saber o nome dela.", "You've just sat down next to each other. You want to know their name."] },
          ["이름이 뭐예요?", "이름이 뭐야?"],
          ["Com desconhecidos, 해요체. Com alguém bem mais velho existe uma pergunta ainda mais respeitosa, que você verá depois.", "With strangers, use 해요체. With someone much older there's an even more respectful question, which you'll learn later."],
          [["뭐야 é 반말 (casual): com uma pessoa mais velha, soa grosseiro.", "뭐야 is 반말 (casual): with an older person it sounds rude."]]),
        x.match(6, "w.namu:mr w.bada:mr w.hanguk:mr", [["나무", ["árvore", "tree"]], ["바다", ["mar", "sea"]], ["한국", ["Coreia", "Korea"]]], ["나무 árvore · 바다 mar · 한국 Coreia.", "나무 tree · 바다 sea · 한국 Korea."]),
      ],
    },
    {
      ex: [
        x.spot(7, "g.anieyo:u", "아니요,|의사이|아니에요.", ["Não, não sou médico(a).", "No, I'm not a doctor."], 1, "의사가", "particle.i_ga", ["의사 termina em vogal: 의사가 아니에요.", "의사 ends in a vowel: 의사가 아니에요."]),
        x.gap(13, "g.eun-neun:u", ["은 ou 는?", "은 or 는?"], "저", " 브라질 사람이에요.", ["Eu sou brasileira.", "I'm Brazilian."], "는|은", ["저 termina em vogal: 저는.", "저 ends in a vowel: 저는."],
          { 은: ["particle.eun_neun", ["은 é para palavras com 받침.", "은 is for words with a 받침."]] }),
        x.dictation(14, "w.haksaeng:w", "학생", ["학생 = estudante. 학 termina em ㄱ; 생 termina em ㅇ.", "학생 = student. 학 ends in ㄱ; 생 ends in ㅇ."]),
        x.choice(18, "w.hangugeo:rm", ["O que está escrito na capa do livro?", "What does the book cover say?"], "한국어", [["língua coreana", "Korean (the language)"], ["Coreia", "Korea"], ["pessoa coreana", "Korean person"]],
          ["한국 (Coreia) + 어 (língua). Lê-se 한구거.", "한국 (Korea) + 어 (language). It's pronounced 한구거."], [["Coreia é só 한국.", "Korea is just 한국."], ["Pessoa coreana é 한국 사람.", "Korean person is 한국 사람."]]),
        x.roleplay(16, "g.ieyo-yeyo:u g.anieyo:u", ["Converse com Jiwoo.", "Talk with Jiwoo."],
          ["Jiwoo se senta ao seu lado e aponta para o seu livro de coreano.", "Jiwoo sits down next to you and points at your Korean book."],
          [
            ["지우", "선생님이에요?", ["Você é professora?", "Are you a teacher?"]],
            { say: ["아니요, 선생님이 아니에요.", "네, 선생님이 아니에요."] },
            ["지우", "미국 사람이에요?", ["Você é americana?", "Are you American?"]],
            { say: ["아니요, 브라질 사람이에요.", "아니요, 브라질이에요."] },
            ["지우", "저는 지우예요.", ["Eu sou Jiwoo.", "I'm Jiwoo."]],
            { say: ["안녕하세요. 마리아예요.", "감사합니다. 지우예요."] },
          ],
          ["Para negar: 아니요 + substantivo + 이/가 아니에요. Para nacionalidade: país + 사람.", "To deny: 아니요 + noun + 이/가 아니에요. For nationality: country + 사람."],
          {
            "네, 선생님이 아니에요.": ["네 (sim) e 아니에요 (não sou) se contradizem aqui.", "네 (yes) and 아니에요 (I'm not) contradict each other here."],
            "아니요, 브라질이에요.": ["Isso diz \"é o Brasil\". Para você: 브라질 사람이에요.", "That says \"it's Brazil\". For yourself: 브라질 사람이에요."],
            "감사합니다. 지우예요.": ["Você repetiu o nome de Jiwoo. Diga o seu.", "You repeated Jiwoo's name. Say your own."],
          }),
        x.gap(19, "g.ieyo-yeyo:u", ["이에요 ou 예요?", "이에요 or 예요?"], "민준 씨는 의사", "?", ["Minjun, você é médico?", "Minjun, are you a doctor?"], "예요|이에요",
          ["의사 termina em vogal: 예요.", "의사 ends in a vowel: 예요."], { 이에요: ["copula.ieyo_yeyo", ["이에요 é para palavras com 받침.", "이에요 is for words with a 받침."]] }),
        x.dictation(17, "w.ireum:w", "이름", ["이름 = nome. 름 termina em ㅁ.", "이름 = name. 름 ends in ㅁ."]),
        x.register(15, "p.gamsa:u", { speaker: ["Você (Maria)", "You (Maria)"], listener: ["O professor do clube", "The club's teacher"], situation: ["Ele empresta um livro para você. Agradeça.", "He lends you a book. Say thank you."] },
          ["감사합니다.", "고마워."],
          ["Com um professor, 감사합니다.", "With a teacher, 감사합니다."],
          [["고마워 é 반말: só entre amigos próximos ou com alguém mais novo.", "고마워 is 반말: only between close friends or to someone younger."]]),
        x.translate(8, "w.brazil-saram:c g.eun-neun:u", ["Alguém quer saber de onde você é.", "Someone wants to know where you're from."], ["Eu sou brasileiro(a).", "I'm Brazilian."], "저는 브라질 사람이에요.", ["({저는|전}) 브라질 사람{이에요|입니다}"],
          ["저는 + 브라질 사람 + 이에요.", "저는 + 브라질 사람 + 이에요."], { unnatural: { "저{ |}브라질{ |}사람{이에요|입니다}": ["Certo na fala, em que o 는 pode cair. O treino aqui é 저는.", "Fine in speech, where 는 can be dropped. The practice here is 저는."], "{나는|난}{ |}브라질{ |}사람이에요": ["나는 é casual; com desconhecidos use 저는.", "나는 is casual; with strangers use 저는."] } }),
      ],
    },
    {
      speak: [
        ["마리아", "안녕하세요. 저는 마리아예요.", "annyeonghaseyo. jeoneun maria-yeyo.", ["Olá. Eu sou Maria.", "Hello. I'm Maria."]],
        ["마리아", "저는 브라질 사람이에요.", "jeoneun beurajil saram-ieyo.", ["Eu sou brasileira.", "I'm Brazilian."]],
      ],
    },
    { recap: ["Você se apresentou, leu os crachás e conversou com três pessoas. O que você errou já entrou nas suas revisões.", "You introduced yourself, read the name tags and talked with three people. Anything you missed is already in your reviews."] },
  ],
});
