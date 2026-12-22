/**
 * Coreano — Unidade 2, aulas 2.1 a 2.4: as vogais que faltam, coisas e lugares.
 * Ver docs/KOREAN_CURRICULUM.md. STATUS: não revisado por falante nativo.
 */
import { exercises, lesson } from "../authoring";

const x = exercises("ko");

const l1 = lesson("ko", {
  id: "ko.l1.u2.1",
  position: 1,
  title: ["As últimas vogais", "The last vowels"],
  canDo: ["Ler palavras com qualquer vogal do Hangul, como 시계 e 회사.", "Read words with any Hangul vowel, such as 시계 and 회사."],
  after: ["ko.l1.u1.7"],
  steps: [
    {
      grammar: {
        title: ["Vogais feitas de outras vogais", "Vowels made from other vowels"],
        text: [
          "Você já conhece todas as peças. Um traço a mais dá o som de y: ㅔ (e) vira ㅖ (ye). Juntando ㅗ ou ㅜ com outra vogal, o som começa com os lábios arredondados: ㅜ + ㅣ = ㅟ (wi).",
          "You already know all the pieces. One extra stroke adds a y sound: ㅔ (e) becomes ㅖ (ye). Joining ㅗ or ㅜ to another vowel makes the sound start with rounded lips: ㅜ + ㅣ = ㅟ (wi).",
        ],
        structure: "ㅔ→ㅖ　ㅐ→ㅒ　ㅗ+ㅐ=ㅙ　ㅗ+ㅣ=ㅚ　ㅜ+ㅔ=ㅞ　ㅜ+ㅣ=ㅟ",
        examples: [["시계", ["relógio (sigye)", "clock (sigye)"]], ["회사", ["empresa (hoesa)", "company (hoesa)"]]],
        contrast: ["ㅙ, ㅚ e ㅞ soam praticamente iguais hoje. Aprenda a grafia junto com a palavra, sem tentar adivinhar pelo ouvido.", "ㅙ, ㅚ and ㅞ sound practically the same today. Learn the spelling together with the word instead of guessing by ear."],
      },
    },
    { chars: ["jamo.yae", "jamo.ye"] },
    { ex: [x.read(1, "jamo.ye:r", "예", "ye|yeo|e", ["ㅖ é ㅔ com um traço a mais: ye.", "ㅖ is ㅔ with one more stroke: ye."])] },
    { words: ["w.sigye"] },
    { chars: ["jamo.wae", "jamo.oe", "jamo.we"] },
    {
      ex: [
        x.read(2, "jamo.oe:r", "회", "hoe|ho|hi", ["ㅗ + ㅣ = ㅚ. Na fala, 회 soa quase como \"hwe\".", "ㅗ + ㅣ = ㅚ. In speech, 회 sounds almost like \"hwe\"."]),
        x.read(3, "jamo.wae:r", "왜", "wae|wa|ae", ["ㅗ + ㅐ = ㅙ: wae.", "ㅗ + ㅐ = ㅙ: wae."]),
      ],
    },
    { words: ["w.hoesa", "w.dwaeji"] },
    { chars: ["jamo.wi"] },
    { ex: [x.read(4, "jamo.wi:r", "귀", "gwi|gu|gi", ["ㅜ + ㅣ = ㅟ: gwi.", "ㅜ + ㅣ = ㅟ: gwi."])] },
    { words: ["w.gawi"] },
    {
      ex: [
        x.match(5, "w.sigye:mr w.hoesa:mr w.dwaeji:mr w.gawi:mr", [["시계", ["relógio", "clock"]], ["회사", ["empresa", "company"]], ["돼지", ["porco", "pig"]], ["가위", ["tesoura", "scissors"]]], ["시계 relógio · 회사 empresa · 돼지 porco · 가위 tesoura.", "시계 clock · 회사 company · 돼지 pig · 가위 scissors."]),
        x.hear(6, "jamo.wi:l w.gawi:l", "가위", "가위|가의|가워", ["가위 (gawi): termina em wi, com os lábios arredondados no começo.", "가위 (gawi): it ends in wi, starting with rounded lips."]),
        x.dictation(7, "w.hoesa:w", "회사", ["회사 = empresa. Com 원 no fim, vira 회사원 (funcionário), que você já conhece.", "회사 = company. Add 원 and you get 회사원 (company employee), which you already know."]),
        x.choice(8, "w.sigye:c", ["Você quer mostrar o relógio da parede. Qual é a palavra?", "You want to point out the clock on the wall. Which word is it?"], ["relógio", "clock"], ["시계", "가위", "회사"], ["시계 = relógio, de parede ou de pulso.", "시계 = clock or watch."], [["가위 é tesoura.", "가위 is scissors."], ["회사 é empresa.", "회사 is company."]]),
      ],
    },
    { recap: ["Você já conhece todas as vogais do Hangul. Agora qualquer placa pode ser lida, mesmo sem saber o significado.", "You now know every Hangul vowel. You can read any sign out loud, even without knowing what it means."], items: ["w.sigye", "w.hoesa", "w.gawi"] },
  ],
});

const l2 = lesson("ko", {
  id: "ko.l1.u2.2",
  position: 2,
  title: ["O que é isto? 이거 뭐예요?", "What's this? 이거 뭐예요?"],
  canDo: ["Perguntar e dizer o que é um objeto perto de você, perto do outro ou longe dos dois.", "Ask and say what an object is, near you, near the other person or far from both."],
  after: ["ko.l1.u2.1"],
  steps: [
    { words: ["w.gabang", "w.usan", "w.yeolsoe", "w.hyudaepon"] },
    { ex: [x.match(1, "w.gabang:mr w.usan:mr w.yeolsoe:mr w.hyudaepon:mr", [["가방", ["bolsa", "bag"]], ["우산", ["guarda-chuva", "umbrella"]], ["열쇠", ["chave", "key"]], ["휴대폰", ["celular", "cell phone"]]], ["가방 bolsa · 우산 guarda-chuva · 열쇠 chave · 휴대폰 celular.", "가방 bag · 우산 umbrella · 열쇠 key · 휴대폰 cell phone."])] },
    {
      grammar: {
        title: ["이거, 그거, 저거: de quem está perto?", "이거, 그거, 저거: who is it near?"],
        text: [
          "이거 é algo perto de quem fala. 그거 é algo perto de quem ouve, ou algo de que vocês já falaram. 저거 é algo que os dois veem, mas longe. Por isso a resposta costuma trocar: eu pergunto 이거, você responde 그거.",
          "이거 is something near the speaker. 그거 is something near the listener, or something you've already mentioned. 저거 is something you can both see, but far away. That's why the answer often switches: I ask with 이거, you answer with 그거.",
        ],
        structure: "이거 / 그거 / 저거 + 뭐예요?",
        examples: [["이거 뭐예요?", ["O que é isto? (na minha mão)", "What's this? (in my hand)"]], ["그거 우산이에요.", ["Isso é um guarda-chuva. (na sua mão)", "That's an umbrella. (in your hand)"]]],
        contrast: ["이거 é a forma da fala. Em textos formais você verá 이것.", "이거 is the spoken form. In formal writing you'll see 이것."],
      },
    },
    { words: ["p.igeo-mwoyeyo"] },
    {
      ex: [
        x.choice(2, "p.igeo-mwoyeyo:u g.igeo:u", ["Minjun está à sua frente, com uma caixa na mão. Como você pergunta o que é?", "Minjun is facing you, holding a box. How do you ask what it is?"], ["O que é isso?", "What's that?"], ["그거 뭐예요?", "이거 뭐예요?", "저거 뭐예요?"], ["A caixa está com ele: 그거.", "The box is with him: 그거."], [["이거 seria algo na sua mão.", "이거 would be something in your own hand."], ["저거 seria algo longe dos dois.", "저거 would be something far from you both."]]),
        x.gap(3, "g.igeo:u", ["Há algo no alto de um prédio distante. Complete.", "There's something on top of a distant building. Complete it."], "", " 뭐예요?", ["O que é aquilo?", "What's that over there?"], "저거|이거|그거", ["Longe de vocês dois: 저거.", "Far from you both: 저거."], { 이거: ["demo.distance_ko", ["이거 é algo perto de você.", "이거 is something near you."]], 그거: ["demo.distance_ko", ["그거 é algo perto de quem ouve.", "그거 is something near the listener."]] }),
        x.gap(4, "g.ieyo-yeyo:u", ["이에요 ou 예요?", "이에요 or 예요?"], "이거 가방", ".", ["Isto é uma bolsa.", "This is a bag."], "이에요|예요", ["방 tem 받침: 이에요.", "방 has a 받침: 이에요."], { 예요: ["copula.ieyo_yeyo", ["예요 é para palavras sem 받침, como 열쇠예요.", "예요 is for words with no 받침, like 열쇠예요."]] }),
        x.dictation(5, "w.usan:w", "우산", ["우산 = guarda-chuva. 산 termina em ㄴ.", "우산 = umbrella. 산 ends in ㄴ."]),
        x.translate(6, "p.igeo-mwoyeyo:c g.igeo:u", ["Você encontrou um objeto estranho e o mostra na sua mão a Jiwoo.", "You found a strange object and show it to Jiwoo in your hand."], ["O que é isto?", "What's this?"], "이거 뭐예요?", ["{이거|이건|이게|이거는|이것은|이것이} {뭐예요|뭔가요|뭐죠|뭡니까|무엇이에요|무엇인가요|무엇입니까}"], ["Está na sua mão: 이거.", "It's in your hand: 이거."], { known: { "{그거|그건|그게|저거|저건|저게}{ |}뭐예요": ["demo.distance_ko", ["O objeto está com você: 이거.", "The object is with you: 이거."]], "{이거|이건|이게}{ |}뭐에요": ["copula.ieyo_yeyo", ["Quase: depois de vogal se escreve 예요, então 뭐예요.", "Almost: after a vowel it's written 예요, so 뭐예요."]] } }),
        x.order(7, "g.igeo:u g.anieyo:u", ["Aquilo não é um celular.", "That over there isn't a cell phone."], "저거|휴대폰이|아니에요", ["저거 vem primeiro, e a negativa fecha a frase: 이/가 아니에요.", "저거 comes first, and the negative closes the sentence: 이/가 아니에요."]),
        x.gap(8, "g.igeo:u", ["Jiwoo pergunta sobre a bolsa que ela segura. Complete a sua resposta.", "Jiwoo asks about the bag she's holding. Complete your answer."], "", " 가방이에요.", ["Isso é uma bolsa.", "That's a bag."], "그거|이거|저거", ["A bolsa está com ela: 그거.", "The bag is with her: 그거."], { 이거: ["demo.distance_ko", ["이거 serviria se a bolsa estivesse com você.", "이거 would work if you were holding the bag."]], 저거: ["demo.distance_ko", ["저거 seria uma bolsa longe das duas.", "저거 would be a bag far from you both."]] }),
        x.roleplay(9, "g.igeo:u p.igeo-mwoyeyo:u", ["Converse com Jiwoo.", "Talk with Jiwoo."], ["Vocês arrumam a sala do clube. Jiwoo segura uma chave; você segura um guarda-chuva.", "You're tidying the club room. Jiwoo is holding a key; you're holding an umbrella."],
          [
            { say: ["그거 뭐예요?", "그거 우산이에요."] },
            ["지우", "이거 열쇠예요.", ["Isto é uma chave.", "This is a key."]],
            ["지우", "그거 가방이에요?", ["Isso é uma bolsa?", "Is that a bag?"]],
            { say: ["아니요, 이거 우산이에요.", "아니요, 그거 우산이에요."] },
          ],
          ["O que está com ela é 그거; o que está com você é 이거.", "What she's holding is 그거; what you're holding is 이거."],
          { "그거 우산이에요.": ["Isso afirma que o objeto dela é um guarda-chuva, e o dela é a chave.", "That says her object is an umbrella, but hers is the key."], "아니요, 그거 우산이에요.": ["O guarda-chuva está com você: 이거.", "You're holding the umbrella: 이거."] }),
      ],
    },
    { speak: [["마리아", "이거 뭐예요?", "igeo mwoyeyo?", ["O que é isto?", "What's this?"]], ["지우", "그거 열쇠예요.", "geugeo yeolsoe-yeyo.", ["Isso é uma chave.", "That's a key."]]] },
    { recap: ["이거 perto de mim, 그거 perto de você, 저거 longe dos dois. Com 뭐예요? você pode perguntar o nome de qualquer coisa.", "이거 near me, 그거 near you, 저거 far from both. With 뭐예요? you can ask the name of anything."], items: ["p.igeo-mwoyeyo", "w.gabang", "w.yeolsoe"] },
  ],
});

const l3 = lesson("ko", {
  id: "ko.l1.u2.3",
  position: 3,
  title: ["Tem ou não tem: 있어요 / 없어요", "There is, there isn't: 있어요 / 없어요"],
  canDo: ["Dizer e perguntar se algo existe ou se alguém tem algo.", "Say and ask whether something exists or someone has something."],
  after: ["ko.l1.u2.2"],
  steps: [
    { words: ["w.chaeksang", "w.uija", "w.keompyuteo", "w.gyosil", "w.sigan"] },
    { ex: [x.match(1, "w.chaeksang:mr w.uija:mr w.keompyuteo:mr w.gyosil:mr", [["책상", ["mesa", "desk"]], ["의자", ["cadeira", "chair"]], ["컴퓨터", ["computador", "computer"]], ["교실", ["sala de aula", "classroom"]]], ["책상 mesa · 의자 cadeira · 컴퓨터 computador · 교실 sala de aula.", "책상 desk · 의자 chair · 컴퓨터 computer · 교실 classroom."])] },
    {
      grammar: {
        title: ["Uma palavra para \"há\" e \"ter\"", "One word for \"there is\" and \"have\""],
        text: [
          "있어요 diz que algo existe ou que alguém tem algo. 없어요 diz o contrário: é uma palavra própria, sem \"não\" na frente. A coisa leva 이 (com 받침) ou 가 (sem 받침).",
          "있어요 says that something exists or that someone has something. 없어요 says the opposite: it's a word of its own, with no \"not\" in front. The thing takes 이 (with a 받침) or 가 (without one).",
        ],
        structure: "N이/가 있어요 · N이/가 없어요",
        examples: [["의자가 있어요.", ["Há uma cadeira. / Tenho uma cadeira.", "There's a chair. / I have a chair."]], ["시간이 없어요.", ["Não tenho tempo.", "I don't have time."]]],
        contrast: ["Pronúncia: 있어요 soa [이써요] e 없어요 soa [업써요]. Na escrita, o 받침 continua no lugar.", "Pronunciation: 있어요 sounds like [이써요] and 없어요 like [업써요]. In writing, the 받침 stays in place."],
      },
    },
    {
      ex: [
        x.hear(2, "w.uija:l", "의자가 없어요", "의자가 없어요|의자가 있어요|의사가 있어요", ["없어요 [업써요] = não há.", "없어요 [업써요] = there isn't."], [["있어요 [이써요] quer dizer que há.", "있어요 [이써요] means there is."], ["의사 é médico; 의자 é cadeira.", "의사 is doctor; 의자 is chair."]]),
        x.gap(3, "g.isseoyo:u", ["이 ou 가?", "이 or 가?"], "책상", " 있어요.", ["Há uma mesa.", "There's a desk."], "이|가", ["상 tem 받침: 이.", "상 has a 받침: 이."], { 가: ["particle.i_ga", ["가 é para palavras sem 받침.", "가 is for words with no 받침."]] }),
        x.gap(4, "g.isseoyo:u", ["이 ou 가?", "이 or 가?"], "컴퓨터", " 없어요.", ["Não há computador.", "There's no computer."], "가|이", ["터 termina em vogal: 가.", "터 ends in a vowel: 가."], { 이: ["particle.i_ga", ["이 é para palavras com 받침.", "이 is for words with a 받침."]] }),
        x.choice(5, "g.isseoyo:m", ["Você pergunta por um guarda-chuva e a pessoa responde assim. O que ela disse?", "You ask about an umbrella and the person answers this. What did they say?"], "우산이 없어요.", [["Não há guarda-chuva.", "There's no umbrella."], ["Há um guarda-chuva.", "There's an umbrella."], ["Não é um guarda-chuva.", "It's not an umbrella."]], ["없어요 = não há, não tenho.", "없어요 = there isn't, I don't have."], [["Há = 있어요.", "There is = 있어요."], ["Não é = 우산이 아니에요.", "It's not = 우산이 아니에요."]]),
        x.dictation(6, "w.uija:w", "의자", ["의자 = cadeira. Começa com ㅢ.", "의자 = chair. It starts with ㅢ."]),
        x.transform(7, "g.isseoyo:u", "우산이 있어요", ["o contrário: não há", "the opposite: there isn't"], "우산이 없어요", ["우산(이) {없어요|없습니다}"], ["O contrário de 있어요 é 없어요.", "The opposite of 있어요 is 없어요."], { known: { "우산(이) {안 있어요|안있어요}": ["negation.eopseoyo", ["있어요 não leva 안: existe uma palavra própria, 없어요.", "있어요 doesn't take 안: there's a separate word, 없어요."]] }, unnatural: { "우산(이) 있지 않아요": ["Dá para entender, mas para dizer que algo não existe se usa 없어요.", "It's understandable, but to say something isn't there people use 없어요."] } }),
        x.translate(8, "w.sigan:c g.isseoyo:u", ["Você quer conversar com Jiwoo depois do clube.", "You'd like to talk with Jiwoo after the club."], ["Você tem tempo?", "Do you have time?"], "시간 있어요?", ["(지우 씨) (혹시) 시간(이) (좀) {있어요|있으세요|있나요|있으신가요|있습니까}"], ["시간 (tempo) + 있어요? Na fala, o 이 costuma cair.", "시간 (time) + 있어요? In speech, the 이 is often dropped."], { known: { "시간가{ |}있어요": ["particle.i_ga", ["간 tem 받침: 시간이.", "간 has a 받침: 시간이."]] } }),
        x.order(9, "g.isseoyo:u w.sigan:m", ["Eu não tenho tempo.", "I don't have time."], "저는|시간이|없어요", ["Quem + a coisa com 이/가 + 없어요.", "Who + the thing with 이/가 + 없어요."]),
      ],
    },
    { speak: [["마리아", "시간 있어요?", "sigan isseoyo?", ["Você tem tempo?", "Do you have time?"]], ["지우", "네, 있어요.", "ne, isseoyo.", ["Sim, tenho.", "Yes, I do."]]] },
    { recap: ["있어요 serve para \"há\" e \"ter\"; 없어요 é o contrário. Para dizer \"não é\", continua 아니에요.", "있어요 covers \"there is\" and \"have\"; 없어요 is the opposite. To say \"it's not\", it's still 아니에요."], items: ["w.chaeksang", "w.uija", "w.sigan"] },
  ],
});

const l4 = lesson("ko", {
  id: "ko.l1.u2.4",
  position: 4,
  title: ["Onde fica? 어디예요?", "Where is it? 어디예요?"],
  canDo: ["Perguntar onde fica um lugar e dizer onde alguém está.", "Ask where a place is and say where someone is."],
  after: ["ko.l1.u2.3"],
  steps: [
    { words: ["w.hwajangsil", "w.hakgyo", "w.pyeonuijeom", "w.yeok", "w.kape"] },
    {
      ex: [
        x.match(1, "w.hwajangsil:mr w.hakgyo:mr w.pyeonuijeom:mr w.yeok:mr", [["화장실", ["banheiro", "restroom"]], ["학교", ["escola", "school"]], ["편의점", ["loja de conveniência", "convenience store"]], ["역", ["estação", "station"]]], ["화장실 banheiro · 학교 escola · 편의점 loja de conveniência · 역 estação.", "화장실 restroom · 학교 school · 편의점 convenience store · 역 station."]),
        x.hear(2, "w.hakgyo:l", "학교", "학교|학생|책상", ["학교 soa [학꾜]: depois de ㄱ, o segundo ㄱ fica tenso.", "학교 sounds like [학꾜]: after ㄱ, the second ㄱ becomes tense."]),
      ],
    },
    { words: ["p.eodiyeyo", "w.yeogi", "w.jeogi"] },
    {
      grammar: {
        title: ["에 marca o lugar", "에 marks the place"],
        text: [
          "Para dizer onde algo está, o lugar leva 에 antes de 있어요. Diferente de 이/가, o 에 nunca muda de forma. Para perguntar, use N이/가 어디예요? ou N이/가 어디에 있어요?",
          "To say where something is, the place takes 에 before 있어요. Unlike 이/가, 에 never changes form. To ask, use N이/가 어디예요? or N이/가 어디에 있어요?",
        ],
        structure: "N은/는 + lugar/place + 에 있어요",
        examples: [["화장실이 어디예요?", ["Onde fica o banheiro?", "Where's the restroom?"]], ["지우 씨는 학교에 있어요.", ["Jiwoo está na escola.", "Jiwoo is at school."]]],
        contrast: ["학교에 있어요 = está na escola. 학교가 있어요 = há uma escola.", "학교에 있어요 = is at school. 학교가 있어요 = there's a school."],
      },
    },
    {
      ex: [
        x.gap(3, "p.eodiyeyo:u", ["이 ou 가?", "이 or 가?"], "화장실", " 어디예요?", ["Onde fica o banheiro?", "Where's the restroom?"], "이|가", ["실 tem 받침: 이.", "실 has a 받침: 이."], { 가: ["particle.i_ga", ["가 é para palavras sem 받침, como 학교가.", "가 is for words with no 받침, like 학교가."]] }),
        x.gap(4, "g.e-isseoyo:u", ["Complete.", "Complete it."], "민준 씨는 카페", " 있어요.", ["Minjun está no café.", "Minjun is at the café."], "에|가", ["O lugar onde alguém está leva 에.", "The place where someone is takes 에."], { 가: ["particle.e", ["Com 가, a frase fala de existir ou ter um café, e não de estar nele.", "With 가, the sentence is about a café existing or having one, not being in it."]] }),
        x.order(5, "g.e-isseoyo:u", ["Jiwoo está na escola.", "Jiwoo is at school."], "지우 씨는|학교에|있어요", ["Quem + lugar + 에 + 있어요.", "Who + place + 에 + 있어요."]),
        x.translate(6, "w.hwajangsil:c p.eodiyeyo:c", ["Você está num prédio que não conhece e fala com alguém.", "You're in a building you don't know and speak to someone."], ["Onde fica o banheiro?", "Where's the restroom?"], "화장실이 어디예요?", ["({저기요|실례합니다|실례지만}) {화장실|화장실이|화장실은} {어디예요|어디죠|어디인가요|어딘가요|어디입니까|어디에 있어요|어디 있어요|어디에 있나요|어디 있나요|어디에 있습니까|어디 있습니까}"], ["화장실이 + 어디예요? Também está certo 어디에 있어요?", "화장실이 + 어디예요? 어디에 있어요? is also correct."], { known: { "({저기요|실례합니다|실례지만}{ |})화장실가{ |}{어디예요|어디에 있어요}": ["particle.i_ga", ["실 tem 받침: 화장실이.", "실 has a 받침: 화장실이."]], "({저기요|실례합니다|실례지만}{ |})화장실(이){ |}어디에요": ["copula.ieyo_yeyo", ["Quase: depois de vogal se escreve 예요, então 어디예요.", "Almost: after a vowel it's written 예요, so 어디예요."]] } }),
        x.dictation(7, "w.yeok:w", "역", ["역 = estação. Fecha em ㄱ, sem vogal depois.", "역 = station. It closes on ㄱ, with no vowel after it."]),
        x.spot(8, "g.e-isseoyo:u", "지우 씨는|학교가|있어요.", ["Jiwoo está na escola.", "Jiwoo is at school."], 1, "학교에", "particle.e", ["O lugar leva 에: 학교에 있어요.", "The place takes 에: 학교에 있어요."]),
        x.produce(9, "w.yeok:c g.e-isseoyo:u", ["Jiwoo liga e pergunta onde você está.", "Jiwoo calls and asks where you are."], ["Diga que você está na estação.", "Say that you're at the station."], ["역", "있어요"], "저는 역에 있어요.", ["({저는|전|저}) (지금) 역에 {있어요|있습니다}", "지금 {저는|전} 역에 {있어요|있습니다}"], ["Lugar + 에 있어요. O 저는 pode cair.", "Place + 에 있어요. 저는 can be dropped."], { known: { "({저는|전|저}{ |})(지금{ |})역{이|가}{ |}있어요": ["particle.e", ["Com 이, a frase diz que existe uma estação. Para estar nela: 역에.", "With 이, the sentence says a station exists. To be at it: 역에."]] }, unnatural: { "({저는|전|저}{ |})(지금{ |})역{이에요|입니다}": ["Certo e natural ao telefone. O treino desta aula é lugar + 에 있어요: 역에 있어요.", "Correct and natural on the phone. This lesson practices place + 에 있어요: 역에 있어요."] } }),
      ],
    },
    { speak: [["마리아", "화장실이 어디예요?", "hwajangsil-i eodiyeyo?", ["Onde fica o banheiro?", "Where's the restroom?"]], ["민준", "저기에 있어요.", "jeogi-e isseoyo.", ["Fica ali.", "It's over there."]]] },
    { recap: ["Pergunte com 어디예요? e responda com lugar + 에 있어요.", "Ask with 어디예요? and answer with place + 에 있어요."], items: ["p.eodiyeyo", "w.hwajangsil", "w.yeok"] },
  ],
});

export const koreanUnit2FirstLessons = [l1, l2, l3, l4];
