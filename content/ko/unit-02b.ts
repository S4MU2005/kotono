/**
 * Coreano — Unidade 2, aulas 2.5 a 2.8 (posição, números, andares, conversa) e a Missão do prédio.
 * Ver docs/KOREAN_CURRICULUM.md. STATUS: não revisado por falante nativo.
 */
import { exercises, lesson } from "../authoring";

const x = exercises("ko");

const l5 = lesson("ko", {
  id: "ko.l1.u2.5",
  position: 5,
  title: ["Em cima, embaixo, ao lado, dentro", "On, under, next to, inside"],
  canDo: ["Dizer a posição de um objeto ou lugar em relação a outro.", "Say where an object or place is in relation to another."],
  after: ["ko.l1.u2.4"],
  steps: [
    { words: ["w.wi", "w.arae", "w.yeop", "w.an"] },
    { ex: [x.match(1, "w.wi:mr w.arae:mr w.yeop:mr w.an:mr", [["위", ["em cima", "on top"]], ["아래", ["embaixo", "under"]], ["옆", ["ao lado", "next to"]], ["안", ["dentro", "inside"]]], ["위 em cima · 아래 embaixo · 옆 ao lado · 안 dentro.", "위 on top · 아래 under · 옆 next to · 안 inside."])] },
    {
      grammar: {
        title: ["Primeiro o objeto, depois a posição", "First the object, then the position"],
        text: [
          "A ordem é o contrário da portuguesa: \"em cima da mesa\" vira 책상 위에, ou seja, \"mesa, parte de cima, em\". Nada entra entre as duas palavras, e o 에 vai no fim.",
          "The order is the reverse of English: \"on top of the desk\" becomes 책상 위에, literally \"desk, top, at\". Nothing goes between the two words, and 에 goes at the end.",
        ],
        structure: "N + 위 / 아래 / 옆 / 안 + 에 있어요",
        examples: [["책이 책상 위에 있어요.", ["O livro está em cima da mesa.", "The book is on the desk."]], ["카페는 역 옆에 있어요.", ["O café fica ao lado da estação.", "The café is next to the station."]]],
        contrast: ["밑 também quer dizer embaixo e é muito usado na fala. As duas formas estão certas.", "밑 also means under and is very common in speech. Both are correct."],
      },
    },
    {
      ex: [
        x.choice(2, "w.an:mr", ["Você procura um livro, e Jiwoo responde assim. Onde ele está?", "You're looking for a book, and Jiwoo answers this. Where is it?"], "책은 가방 안에 있어요.", [["dentro da bolsa", "inside the bag"], ["em cima da bolsa", "on the bag"], ["ao lado da bolsa", "next to the bag"]], ["가방 안 = dentro da bolsa.", "가방 안 = inside the bag."], [["Em cima é 위.", "On top is 위."], ["Ao lado é 옆.", "Next to is 옆."]]),
        x.gap(3, "w.arae:c g.position:u", ["Complete.", "Complete it."], "우산은 의자 ", "에 있어요.", ["O guarda-chuva está embaixo da cadeira.", "The umbrella is under the chair."], "아래|위|옆", ["Embaixo = 아래.", "Under = 아래."]),
        x.hear(4, "w.wi:l", "시계가 책상 위에 있어요", "시계가 책상 위에 있어요|시계가 책상 아래에 있어요|시계가 책상 옆에 있어요", ["위에 = em cima.", "위에 = on top."]),
        x.order(5, "g.position:u w.yeop:m", ["O café fica ao lado da escola.", "The café is next to the school."], "카페는|학교|옆에|있어요", ["Primeiro o ponto de referência (학교), depois a posição (옆에).", "First the reference point (학교), then the position (옆에)."]),
        x.spot(6, "g.position:u", "열쇠가|위 책상에|있어요.", ["A chave está em cima da mesa.", "The key is on the desk."], 1, "책상 위에", "position.order", ["O objeto vem antes da posição: 책상 위에.", "The object comes before the position: 책상 위에."]),
        x.dictation(7, "w.yeop:w", "옆", ["옆 = ao lado. Soa [엽], mas se escreve com ㅍ.", "옆 = next to. It sounds like [엽] but is written with ㅍ."], { accepted: ["옆"] }),
        x.translate(8, "w.yeop:c g.position:u", ["Alguém na rua procura a loja de conveniência.", "Someone on the street is looking for the convenience store."], ["A loja de conveniência fica ao lado da estação.", "The convenience store is next to the station."], "편의점은 역 옆에 있어요.", ["{편의점|편의점은|편의점이} 역 (바로) 옆에 {있어요|있습니다}", "({편의점|편의점은}) 역 (바로) 옆{이에요|입니다}", "역 (바로) 옆에 {있어요|있습니다}"], ["역 (referência) + 옆에 (posição) + 있어요.", "역 (reference) + 옆에 (position) + 있어요."], { known: { "{편의점|편의점은|편의점이} 옆 역에 있어요": ["position.order", ["A ordem é referência + posição: 역 옆에.", "The order is reference + position: 역 옆에."]] } }),
        x.produce(9, "w.an:c g.position:u", ["Minjun não acha o celular dele. Você está vendo onde está.", "Minjun can't find his phone. You can see where it is."], ["Diga que o celular está dentro da bolsa.", "Say that the phone is inside the bag."], ["휴대폰", "가방", "안"], "휴대폰은 가방 안에 있어요.", ["(민준 씨) {휴대폰|휴대폰은|휴대폰이|핸드폰|핸드폰은|핸드폰이|휴대전화|휴대전화는|휴대전화가} 가방 (안)에 {있어요|있습니다}", "가방 (안)에 ({휴대폰|휴대폰이|핸드폰|핸드폰이|휴대전화|휴대전화가}) {있어요|있습니다}"], ["가방 안에 = dentro da bolsa.", "가방 안에 = inside the bag."], { known: { "({휴대폰|휴대폰은|휴대폰이|핸드폰|핸드폰은|핸드폰이}{ |})안{ |}가방에{ |}있어요": ["position.order", ["A ordem é objeto + posição: 가방 안에.", "The order is object + position: 가방 안에."]] }, unnatural: { "({휴대폰|휴대폰은|휴대폰이|핸드폰|핸드폰은|핸드폰이}{ |})가방{ |}속에{ |}{있어요|있습니다}": ["Certo e natural: 속 também é \"dentro\". O treino desta aula é 안: 가방 안에.", "Correct and natural: 속 also means \"inside\". This lesson practices 안: 가방 안에."] } }),
      ],
    },
    { speak: [["민준", "휴대폰이 어디에 있어요?", "hyudaepon-i eodi-e isseoyo?", ["Onde está o celular?", "Where's the phone?"]], ["마리아", "가방 안에 있어요.", "gabang an-e isseoyo.", ["Está dentro da bolsa.", "It's inside the bag."]]] },
    { recap: ["책상 위에, 의자 아래에, 역 옆에, 가방 안에: sempre a referência primeiro.", "책상 위에, 의자 아래에, 역 옆에, 가방 안에: the reference always comes first."], items: ["w.wi", "w.arae", "w.yeop", "w.an"] },
  ],
});

const l6 = lesson("ko", {
  id: "ko.l1.u2.6",
  position: 6,
  title: ["De 0 a 10 e o telefone", "0 to 10 and phone numbers"],
  canDo: ["Entender e perguntar um número de telefone.", "Understand and ask for a phone number."],
  after: ["ko.l1.u2.5"],
  steps: [
    { words: ["w.1", "w.2", "w.3", "w.4", "w.5"] },
    {
      ex: [
        x.match(1, "w.1:mr w.2:mr w.3:mr w.4:mr w.5:mr", [["일", "1"], ["이", "2"], ["삼", "3"], ["사", "4"], ["오", "5"]], ["일 1 · 이 2 · 삼 3 · 사 4 · 오 5.", "일 1 · 이 2 · 삼 3 · 사 4 · 오 5."]),
        x.hear(2, "w.3:l", "삼", "삼|사|오", ["삼 fecha os lábios no fim (ㅁ); 사 termina aberto.", "삼 closes the lips at the end (ㅁ); 사 ends open."]),
      ],
    },
    { words: ["w.6", "w.7", "w.8", "w.9", "w.10"] },
    { ex: [x.match(3, "w.6:mr w.7:mr w.8:mr w.9:mr w.10:mr", [["육", "6"], ["칠", "7"], ["팔", "8"], ["구", "9"], ["십", "10"]], ["육 6 · 칠 7 · 팔 8 · 구 9 · 십 10.", "육 6 · 칠 7 · 팔 8 · 구 9 · 십 10."])] },
    {
      grammar: {
        title: ["O coreano tem dois jeitos de contar", "Korean has two ways of counting"],
        text: [
          "Estes são os números de origem chinesa. Servem para telefone, andar, sala, data e preço. Para contar coisas (uma maçã, duas pessoas) existe outra série, que você verá na próxima unidade.",
          "These are the numbers of Chinese origin. They're used for phone numbers, floors, rooms, dates and prices. For counting things (one apple, two people) there's another set, which comes in the next unit.",
        ],
        structure: "010 → 공일공",
        examples: [["공일공", ["010, o começo dos celulares na Coreia", "010, how Korean cell phone numbers start"]], ["전화번호가 뭐예요?", ["Qual é o seu telefone?", "What's your phone number?"]]],
        contrast: ["No telefone, zero é 공. Em matemática e temperatura, é 영.", "In phone numbers, zero is 공. In math and temperature, it's 영."],
      },
    },
    { words: ["w.0", "w.jeonhwabeonho"] },
    {
      ex: [
        x.choice(4, "w.0:mr w.1:r", ["Alguém começa a ditar um celular. O que você anota?", "Someone starts reading out a cell phone number. What do you write down?"], "공일공", ["010", "101", "001"], ["공 = 0, 일 = 1: 010.", "공 = 0, 일 = 1: 010."]),
        x.hear(5, "w.jeonhwabeonho:l", "공일공, 이삼사오, 육칠팔구", "010-2345-6789|010-2345-6798|010-3245-6789", ["이삼사오 = 2345, 육칠팔구 = 6789.", "이삼사오 = 2345, 육칠팔구 = 6789."]),
        x.dictation(6, "w.8:w", "팔", ["팔 = 8. Começa com ㅍ e termina em ㄹ.", "팔 = 8. It starts with ㅍ and ends in ㄹ."]),
        x.gap(7, "w.jeonhwabeonho:m", ["이 ou 가?", "이 or 가?"], "전화번호", " 뭐예요?", ["Qual é o seu telefone?", "What's your phone number?"], "가|이", ["호 termina em vogal: 가.", "호 ends in a vowel: 가."], { 이: ["particle.i_ga", ["이 é para palavras com 받침, como 이름이.", "이 is for words with a 받침, like 이름이."]] }),
        x.translate(8, "w.jeonhwabeonho:c", ["Você e Jiwoo vão combinar um encontro do clube.", "You and Jiwoo are going to arrange a club meeting."], ["Qual é o seu telefone?", "What's your phone number?"], "전화번호가 뭐예요?", ["(지우 씨) {전화번호|전화번호가} {뭐예요|뭔가요|어떻게 돼요|어떻게 되나요|어떻게 되세요|어떻게 되시나요|어떻게 됩니까|어떻게 되십니까}", "(지우 씨) 전화번호(가) 몇 번{이에요|인가요|입니까}"], ["전화번호가 + 뭐예요? Com mais cerimônia, também se diz 어떻게 되세요?", "전화번호가 + 뭐예요? More politely, people also say 어떻게 되세요?"], { known: { "전화번호이{ |}뭐예요": ["particle.i_ga", ["호 termina em vogal: 전화번호가.", "호 ends in a vowel: 전화번호가."]], "전화번호(가){ |}뭐에요": ["copula.ieyo_yeyo", ["Quase: depois de vogal se escreve 예요, então 뭐예요.", "Almost: after a vowel it's written 예요, so 뭐예요."]] }, unnatural: { "(지우 씨{ |})({핸드폰|휴대폰}{ |})번호(가){ |}{뭐예요|뭔가요|어떻게 돼요|어떻게 되나요|어떻게 되세요|어떻게 되시나요|어떻게 됩니까|어떻게 되십니까}": ["Certo e natural. O treino aqui é a palavra inteira: 전화번호.", "Correct and natural. The practice here is the full word: 전화번호."], "(지우 씨{ |})전화번호({를|좀| 좀|를 좀}){ |}{알려|가르쳐}{ |}{주세요|주시겠어요}": ["Certo como pedido: \"me passa o seu telefone?\". Para perguntar direto: 전화번호가 뭐예요?", "Correct as a request: \"could you give me your number?\". To ask directly: 전화번호가 뭐예요?"] } }),
        x.roleplay(9, "w.jeonhwabeonho:l w.0:l", ["Troque telefones com Jiwoo.", "Swap phone numbers with Jiwoo."], ["O clube acabou. O final do seu telefone é 5678.", "The club meeting is over. Your phone number ends in 5678."],
          [
            { say: ["전화번호가 뭐예요?", "이름이 뭐예요?"] },
            ["지우", "공일공, 일이삼사, 구팔칠육이에요.", ["É 010-1234-9876.", "It's 010-1234-9876."]],
            ["지우", "마리아 씨는요?", ["E o seu, Maria?", "And yours, Maria?"]],
            { say: ["공일공, 일이삼사, 오육칠팔이에요.", "공일공, 일이삼사, 오육팔칠이에요."] },
          ],
          ["Os números são ditos um a um: 오육칠팔 = 5678.", "The digits are said one by one: 오육칠팔 = 5678."],
          { "이름이 뭐예요?": ["Isso pergunta o nome.", "That asks for the name."], "공일공, 일이삼사, 오육팔칠이에요.": ["오육팔칠 é 5687.", "오육팔칠 is 5687."] }),
      ],
    },
    { speak: [["마리아", "전화번호가 뭐예요?", "jeonhwabeonho-ga mwoyeyo?", ["Qual é o seu telefone?", "What's your phone number?"]]] },
    { recap: ["De 공 a 십, você já anota um telefone. Agora faltam os números dos andares e das salas.", "From 공 to 십, you can already write down a phone number. Next come floor and room numbers."], items: ["w.jeonhwabeonho", "w.0", "w.10"] },
  ],
});

const l7 = lesson("ko", {
  id: "ko.l1.u2.7",
  position: 7,
  title: ["Que andar? 몇 층이에요?", "What floor? 몇 층이에요?"],
  canDo: ["Entender e dizer andares, salas e números até 100.", "Understand and say floors, rooms and numbers up to 100."],
  after: ["ko.l1.u2.6"],
  steps: [
    {
      grammar: {
        title: ["Dezena antes, unidade depois", "Tens first, units after"],
        text: [
          "Os números se montam como blocos. Depois de 십, o número soma: 십오 = 10 + 5. Antes de 십, multiplica: 오십 = 5 × 10. Juntando: 이십오 = 25. Dez é só 십, sem 일 na frente.",
          "Numbers are built like blocks. After 십, the number is added: 십오 = 10 + 5. Before 십, it multiplies: 오십 = 5 × 10. Put together: 이십오 = 25. Ten is just 십, with no 일 in front.",
        ],
        structure: "십오 = 15　오십 = 50　이십오 = 25",
        examples: [["십오", ["15", "15"]], ["오십", ["50", "50"]]],
        contrast: ["십육 (16) se escreve assim, mas se fala [심뉵].", "십육 (16) is written that way but pronounced [심뉵]."],
      },
    },
    {
      ex: [
        x.transform(1, "g.sino-tens:u", "12", ["por extenso, em Hangul", "in words, in Hangul"], "십이", ["십이"], ["10 + 2 = 십이.", "10 + 2 = 십이."], { known: { "{일십이|이십}": ["number.sino_order", ["Doze é 10 + 2: 십이. 이십 é 20, e 십 não leva 일.", "Twelve is 10 + 2: 십이. 이십 is 20, and 십 doesn't take 일."]] } }),
        x.transform(2, "g.sino-tens:u", "30", ["por extenso, em Hangul", "in words, in Hangul"], "삼십", ["삼십"], ["3 × 10 = 삼십.", "3 × 10 = 삼십."], { known: { 십삼: ["number.sino_order", ["십삼 é 13. Para 30, o 3 vem antes: 삼십.", "십삼 is 13. For 30, the 3 comes first: 삼십."]] } }),
        x.transform(3, "g.sino-tens:u", "45", ["por extenso, em Hangul", "in words, in Hangul"], "사십오", ["사십오"], ["4 × 10 + 5 = 사십오.", "4 × 10 + 5 = 사십오."], { known: { "{오십사|사오|십사오}": ["number.sino_order", ["Primeiro a dezena (사십), depois a unidade (오): 사십오.", "Tens first (사십), then the unit (오): 사십오."]] } }),
      ],
    },
    { words: ["w.cheung", "w.ho", "w.beon", "w.100", "p.myeot-cheung"] },
    {
      ex: [
        x.match(4, "w.cheung:mr w.ho:mr w.beon:mr w.100:mr", [["삼 층", ["3º andar", "3rd floor"]], ["십이 호", ["sala 12", "room 12"]], ["칠 번", ["número 7 (ônibus)", "number 7 (bus)"]], ["백", ["cem", "one hundred"]]], ["층 andar · 호 sala · 번 número · 백 cem.", "층 floor · 호 room · 번 number · 백 one hundred."]),
        x.hear(5, "w.cheung:l", "십육 층", "16층|6층|17층", ["십육 soa [심뉵]: 16º andar.", "십육 sounds like [심뉵]: 16th floor."]),
        x.choice(6, "w.ho:m", ["No hotel, a recepção diz o seu quarto. Qual é?", "At a hotel, the front desk tells you your room. Which is it?"], "이십사 호", ["24", "42", "14"], ["이십 (20) + 사 (4) = 24.", "이십 (20) + 사 (4) = 24."], [["42 seria 사십이.", "42 would be 사십이."], ["14 seria 십사.", "14 would be 십사."]]),
        x.translate(7, "p.myeot-cheung:c", ["Minjun espera você na sala de aula. Você já está no elevador.", "Minjun is waiting for you in the classroom. You're already in the elevator."], ["Que andar é?", "What floor is it?"], "몇 층이에요?", ["({교실|교실은|교실이}) 몇 층{이에요|에 있어요|에 있나요|이죠|인가요|입니까}"], ["몇 (quanto, qual número) + 층 (andar).", "몇 (how many, which number) + 층 (floor)."]),
        x.produce(8, "w.cheung:c w.5:c", ["Alguém no elevador pergunta o andar da sala de aula.", "Someone in the elevator asks what floor the classroom is on."], ["Diga que é o 5º andar.", "Say it's the 5th floor."], ["층"], "오 층이에요.", ["({교실|교실은|교실이}) {오 |오|5 |5}층{이에요|에 있어요|에 있습니다|입니다}"], ["Andares usam os números sino-coreanos: 오 층.", "Floors use the Sino-Korean numbers: 오 층."], { known: { "({교실은|교실이}{ |}){오 |오|5 |5}층예요": ["copula.ieyo_yeyo", ["층 tem 받침: 층이에요.", "층 has a 받침: 층이에요."]] } }),
        x.choice(9, "w.beon:m", ["No ponto, você pergunta qual ônibus pegar. Que ônibus é?", "At the stop, you ask which bus to take. Which bus is it?"], "삼십 번 버스", ["30", "13", "3"], ["삼십 (30) + 번. 버스 (ônibus) você reconhece pelo som.", "삼십 (30) + 번. You can recognize 버스 (bus) by its sound."], [["13 seria 십삼 번.", "13 would be 십삼 번."], ["3 seria 삼 번.", "3 would be 삼 번."]]),
        x.dictation(10, "w.cheung:w", "층", ["층 = andar. ㅊ no começo e ㅇ no fim.", "층 = floor. ㅊ at the start and ㅇ at the end."]),
      ],
    },
    { speak: [["마리아", "몇 층이에요?", "myeot cheung-ieyo?", ["Que andar é?", "What floor is it?"]], ["민준", "오 층이에요.", "o cheung-ieyo.", ["É o 5º andar.", "It's the 5th floor."]]] },
    { recap: ["십오 é 15; 오십 é 50. Com 층 e 호, você encontra qualquer sala.", "십오 is 15; 오십 is 50. With 층 and 호, you can find any room."], items: ["w.cheung", "w.ho", "p.myeot-cheung"] },
  ],
});

const l8 = lesson("ko", {
  id: "ko.l1.u2.8",
  position: 8,
  title: ["Pedir informação num prédio", "Asking for directions in a building"],
  canDo: ["Chamar alguém com educação, perguntar onde fica uma sala e entender a resposta.", "Politely get someone's attention, ask where a room is and understand the answer."],
  after: ["ko.l1.u2.7"],
  steps: [
    { words: ["p.jeogiyo", "p.itseumnida"] },
    {
      grammar: {
        title: ["A resposta pode vir mais formal", "The answer may come back more formal"],
        text: [
          "Em recepções, estações e lojas, é comum ouvir 있습니다 em vez de 있어요. O sentido é o mesmo, com um tom mais formal. Você entende 있습니다 e continua respondendo em 해요체.",
          "At front desks, stations and shops, you'll often hear 있습니다 instead of 있어요. The meaning is the same, in a more formal tone. You understand 있습니다 and keep answering in 해요체.",
        ],
        structure: "있어요 = 있습니다　이에요/예요 = 입니다",
        examples: [["삼 층에 있습니다.", ["Fica no 3º andar. (formal)", "It's on the 3rd floor. (formal)"]], ["삼 층에 있어요.", ["Fica no 3º andar.", "It's on the 3rd floor."]]],
      },
    },
    {
      dialogue: {
        title: ["Na recepção", "At the front desk"],
        lines: [
          ["마리아", "저기요, 화장실이 어디예요?", "jeogiyo, hwajangsil-i eodiyeyo?", ["Com licença, onde fica o banheiro?", "Excuse me, where's the restroom?"]],
          ["직원", "이 층에 있습니다.", "i cheung-e itseumnida.", ["Fica no 2º andar.", "It's on the 2nd floor."]],
          ["마리아", "감사합니다.", "gamsahamnida.", ["Obrigada.", "Thank you."]],
        ],
      },
    },
    {
      ex: [
        x.choice(1, "p.jeogiyo:u", ["Você precisa chamar um funcionário que está de costas. O que diz?", "You need to get the attention of an employee whose back is turned. What do you say?"], ["Com licença!", "Excuse me!"], ["저기요!", "감사합니다!", "여기예요!"], ["저기요 chama alguém com educação, na rua ou numa loja.", "저기요 politely gets someone's attention, on the street or in a shop."], [["감사합니다 agradece.", "감사합니다 says thank you."], ["여기예요 quer dizer \"é aqui\".", "여기예요 means \"it's here\"."]]),
        x.choice(2, "p.itseumnida:m", ["A recepcionista responde. O que ela disse?", "The receptionist answers. What did they say?"], "교실은 사 층에 있습니다.", [["A sala fica no 4º andar.", "The classroom is on the 4th floor."], ["Não há sala no 4º andar.", "There's no classroom on the 4th floor."], ["A sala fica no 3º andar.", "The classroom is on the 3rd floor."]], ["있습니다 é 있어요 em tom formal; 사 = 4.", "있습니다 is 있어요 in a formal tone; 사 = 4."], [["Isso seria 없습니다.", "That would be 없습니다."], ["3 é 삼.", "3 is 삼."]]),
        x.register(3, "p.jeogiyo:u p.eodiyeyo:u", { speaker: ["Você", "You"], listener: ["Um segurança do prédio", "A security guard in the building"], situation: ["Você procura a estação.", "You're looking for the station."] }, ["저기요, 역이 어디예요?", "야, 역이 어디야?"], ["Com desconhecidos: 저기요 e 해요체.", "With strangers: 저기요 and 해요체."], [["야 e 어디야 são 반말: com um desconhecido, soa agressivo.", "야 and 어디야 are 반말: with a stranger, it sounds aggressive."]]),
        x.hear(4, "p.itseumnida:l", "오 층에 있습니다", "5층에 있습니다|2층에 있습니다|5층에 없습니다", ["오 = 5. 있습니다 = fica, há.", "오 = 5. 있습니다 = it's there."]),
        x.roleplay(5, "p.jeogiyo:u p.eodiyeyo:u p.myeot-cheung:u", ["Fale com a recepção.", "Talk to the front desk."], ["É a sua primeira vez na biblioteca do bairro. Você procura o banheiro.", "It's your first time at the local library. You're looking for the restroom."],
          [
            { say: ["저기요, 화장실이 어디예요?", "저기요, 화장실이 뭐예요?"] },
            ["직원", "카페 옆에 있습니다.", ["Fica ao lado do café.", "It's next to the café."]],
            { say: ["카페는 몇 층이에요?", "카페는 몇 번이에요?"] },
            ["직원", "일 층입니다.", ["É no 1º andar.", "It's on the 1st floor."]],
            { say: ["네, 감사합니다.", "아니요, 일 층이 없어요."] },
          ],
          ["Chame com 저기요, pergunte com 어디예요? e confirme o andar com 몇 층이에요?", "Get attention with 저기요, ask with 어디예요? and confirm the floor with 몇 층이에요?"],
          { "저기요, 화장실이 뭐예요?": ["Isso pergunta o que é um banheiro. Onde é 어디.", "That asks what a restroom is. Where is 어디."], "카페는 몇 번이에요?": ["번 é para ônibus e saídas. Andar é 층.", "번 is for buses and exits. Floor is 층."], "아니요, 일 층이 없어요.": ["Isso diz que o 1º andar não existe.", "That says the 1st floor doesn't exist."] }),
        x.order(6, "p.myeot-cheung:u", ["Em que andar fica a sala de aula?", "What floor is the classroom on?"], "교실은|몇 층에|있어요", ["교실은 + 몇 층에 + 있어요?", "교실은 + 몇 층에 + 있어요?"]),
        x.translate(7, "p.jeogiyo:c w.gyosil:c", ["Você chegou para uma aula experimental e chama alguém.", "You've arrived for a trial class and get someone's attention."], ["Com licença, onde fica a sala de aula?", "Excuse me, where's the classroom?"], "저기요, 교실이 어디예요?", ["{저기요|실례합니다|실례합니다만|실례지만|죄송한데요} {교실|교실이|교실은} {어디예요|어디죠|어디인가요|어딘가요|어디입니까|어디에 있어요|어디 있어요|어디에 있나요|어디 있나요|어디에 있습니까|어디 있습니까}"], ["저기요 + 교실이 어디예요? 실례합니다 também serve, mais formal.", "저기요 + 교실이 어디예요? 실례합니다 also works and is more formal."], { known: { "저기요{ |}교실가{ |}어디예요": ["particle.i_ga", ["실 tem 받침: 교실이.", "실 has a 받침: 교실이."]], "저기요{ |}교실(이){ |}어디에요": ["copula.ieyo_yeyo", ["Quase: depois de vogal se escreve 예요, então 어디예요.", "Almost: after a vowel it's written 예요, so 어디예요."]] } }),
      ],
    },
    { culture: { title: ["O andar que falta", "The missing floor"], text: ["Em alguns prédios coreanos, o elevador mostra F no lugar do 4. O número 4 (사) soa igual a uma palavra de origem chinesa para morte. Além disso, o 1º andar é o térreo.", "In some Korean buildings, the elevator shows F instead of 4. The number 4 (사) sounds the same as a word of Chinese origin for death. Also, the 1st floor is the ground floor."] } },
    { speak: [["마리아", "저기요, 교실이 어디예요?", "jeogiyo, gyosil-i eodiyeyo?", ["Com licença, onde fica a sala de aula?", "Excuse me, where's the classroom?"]]] },
    { recap: ["Você já consegue entrar num prédio, pedir informação e entender o andar. A Missão é fazer isso sem ajuda.", "You can now walk into a building, ask for directions and understand the floor. The Mission is to do it on your own."], items: ["p.jeogiyo", "p.itseumnida"] },
  ],
});

const mission = lesson("ko", {
  id: "ko.l1.u2.a",
  position: 9,
  title: ["Missão: achar a sala do curso", "Mission: find the classroom"],
  canDo: ["Perguntar onde fica uma sala, entender o andar e a posição e anotar um telefone.", "Ask where a room is, understand the floor and position, and write down a phone number."],
  after: ["ko.l1.u2.8"],
  isMission: true,
  steps: [
    {
      mission: {
        scene: ["É o primeiro dia do seu curso de coreano, num prédio grande em Seul. Ninguém da turma chegou ainda, e a aula começa em dez minutos.", "It's the first day of your Korean course, in a big building in Seoul. No one from your class is here yet, and the lesson starts in ten minutes."],
        goals: [
          ["Perguntar onde fica a sala e entender o andar.", "Ask where the classroom is and understand the floor."],
          ["Encontrar coisas pela posição.", "Find things by their position."],
          ["Anotar o telefone da escola.", "Write down the school's phone number."],
        ],
      },
    },
    {
      ex: [
        x.roleplay(1, "p.jeogiyo:u p.eodiyeyo:u p.myeot-cheung:u", ["Fale com a recepção.", "Talk to the front desk."], ["A recepção fica logo na entrada.", "The front desk is right at the entrance."],
          [
            { say: ["저기요, 한국어 교실이 어디예요?", "저기요, 한국어 교실이 뭐예요?"] },
            ["직원", "편의점 옆에 있습니다.", ["Fica ao lado da loja de conveniência.", "It's next to the convenience store."]],
            { say: ["몇 층이에요?", "몇 번이에요?"] },
            ["직원", "십이 층입니다.", ["É no 12º andar.", "It's on the 12th floor."]],
            { say: ["네, 감사합니다.", "네, 안녕하세요."] },
          ],
          ["어디예요? pergunta o lugar; 몇 층이에요? pergunta o andar.", "어디예요? asks the place; 몇 층이에요? asks the floor."],
          { "저기요, 한국어 교실이 뭐예요?": ["뭐예요 pergunta o que é; onde é 어디예요.", "뭐예요 asks what it is; where is 어디예요."], "몇 번이에요?": ["Andar é 층, não 번.", "Floor is 층, not 번."], "네, 안녕하세요.": ["안녕하세요 cumprimenta. Aqui você agradece.", "안녕하세요 is a greeting. Here you say thanks."] }),
        x.choice(2, "w.cheung:rm g.sino-tens:m", ["Que botão do elevador você aperta?", "Which elevator button do you press?"], "십이 층", ["12", "20", "2"], ["십 (10) + 이 (2) = 12.", "십 (10) + 이 (2) = 12."], [["20 seria 이십.", "20 would be 이십."], ["2 seria só 이.", "2 would be just 이."]]),
        x.read(3, "jamo.oe:r", "쇠", "soe|so|si", ["ㅗ + ㅣ = ㅚ: soe, como em 열쇠.", "ㅗ + ㅣ = ㅚ: soe, as in 열쇠."]),
        x.hear(4, "w.cheung:l", "십육 층에 있습니다", "16층에 있습니다|6층에 있습니다|16층에 없습니다", ["십육 soa [심뉵].", "십육 sounds like [심뉵]."]),
        x.register(5, "p.jeogiyo:u", { speaker: ["Você", "You"], listener: ["Uma senhora no elevador", "An older woman in the elevator"], situation: ["Você quer saber em que andar estão.", "You want to know what floor you're on."] }, ["저기요, 여기가 몇 층이에요?", "야, 여기 몇 층이야?"], ["Com uma desconhecida, 저기요 e 해요체.", "With a stranger, 저기요 and 해요체."], [["야 e 이야 são 반말: com uma pessoa mais velha, é grosseiro.", "야 and 이야 are 반말: with an older person, it's rude."]]),
      ],
    },
    {
      ex: [
        x.gap(6, "g.e-isseoyo:u", ["Complete.", "Complete it."], "선생님은 교실", " 있어요.", ["A professora está na sala de aula.", "The teacher is in the classroom."], "에|이", ["O lugar leva 에.", "The place takes 에."], { 이: ["particle.e", ["Com 이, a frase diria que a professora tem uma sala.", "With 이, the sentence would say the teacher has a classroom."]] }),
        x.gap(7, "g.isseoyo:u", ["이 ou 가?", "이 or 가?"], "의자", " 없어요.", ["Não há cadeira.", "There's no chair."], "가|이", ["자 termina em vogal: 가.", "자 ends in a vowel: 가."], { 이: ["particle.i_ga", ["이 é para palavras com 받침.", "이 is for words with a 받침."]] }),
        x.choice(8, "w.arae:mr", ["O aviso diz onde está a chave da sala. Onde?", "A note says where the classroom key is. Where?"], "열쇠는 시계 아래에 있어요.", [["embaixo do relógio", "under the clock"], ["em cima do relógio", "on top of the clock"], ["dentro do relógio", "inside the clock"]], ["시계 아래 = embaixo do relógio.", "시계 아래 = under the clock."], [["Em cima é 위.", "On top is 위."], ["Dentro é 안.", "Inside is 안."]]),
        x.order(9, "g.position:u", ["A sala fica ao lado do banheiro.", "The classroom is next to the restroom."], "교실은|화장실|옆에|있어요", ["Referência (화장실) + posição (옆에).", "Reference (화장실) + position (옆에)."]),
        x.dictation(10, "w.gyosil:w", "교실", ["교실 = sala de aula. 실 termina em ㄹ.", "교실 = classroom. 실 ends in ㄹ."]),
        x.spot(11, "g.position:u", "컴퓨터가|위 책상에|있어요.", ["O computador está em cima da mesa.", "The computer is on the desk."], 1, "책상 위에", "position.order", ["O objeto vem antes: 책상 위에.", "The object comes first: 책상 위에."]),
      ],
    },
    {
      ex: [
        x.roleplay(12, "g.igeo:u g.isseoyo:u", ["Converse com Minjun, que acabou de chegar.", "Talk with Minjun, who has just arrived."], ["Você segura um guarda-chuva que achou na sala.", "You're holding an umbrella you found in the classroom."],
          [
            ["민준", "그거 뭐예요?", ["O que é isso?", "What's that?"]],
            { say: ["이거 우산이에요.", "저거 우산이에요."] },
            ["민준", "한국어 책 있어요?", ["Você tem o livro de coreano?", "Do you have the Korean book?"]],
            { say: ["네, 가방 안에 있어요.", "네, 가방이 없어요."] },
          ],
          ["O que está com você é 이거. Dentro da bolsa: 가방 안에.", "What you're holding is 이거. Inside the bag: 가방 안에."],
          { "저거 우산이에요.": ["저거 é algo longe dos dois.", "저거 is something far from you both."], "네, 가방이 없어요.": ["Isso diz que você não tem bolsa.", "That says you don't have a bag."] }),
        x.hear(13, "w.jeonhwabeonho:l", "공일공, 사오육칠, 일이삼팔", "010-4567-1238|010-4567-1237|010-4576-1238", ["사오육칠 = 4567, 일이삼팔 = 1238.", "사오육칠 = 4567, 일이삼팔 = 1238."]),
        x.match(14, "w.pyeonuijeom:mr w.yeok:mr w.hoesa:mr", [["편의점", ["loja de conveniência", "convenience store"]], ["역", ["estação", "station"]], ["회사", ["empresa", "company"]]], ["편의점 loja de conveniência · 역 estação · 회사 empresa.", "편의점 convenience store · 역 station · 회사 company."]),
        x.choice(20, "w.hyudaepon:c", ["Antes da aula, pedem para desligar um aparelho. Qual é a palavra para \"celular\"?", "Before class, you're asked to turn something off. Which word means \"cell phone\"?"], ["celular", "cell phone"], ["휴대폰", "컴퓨터", "열쇠"], ["휴대폰 = celular.", "휴대폰 = cell phone."], [["컴퓨터 é computador.", "컴퓨터 is computer."], ["열쇠 é chave.", "열쇠 is key."]]),
        x.dictation(15, "w.uija:w", "의자", ["의자 = cadeira.", "의자 = chair."]),
        x.register(16, "p.eodiyeyo:u", { speaker: ["Você", "You"], listener: ["A professora do curso", "The course teacher"], situation: ["A aula acabou e você procura o banheiro.", "Class is over and you're looking for the restroom."] }, ["선생님, 화장실이 어디예요?", "선생님, 화장실 어디야?"], ["Com a professora, título e 해요체.", "With a teacher, use the title and 해요체."], [["어디야 é 반말. Não combina com 선생님.", "어디야 is 반말. It doesn't go with 선생님."]]),
        x.gap(17, "g.ieyo-yeyo:u", ["이에요 ou 예요?", "이에요 or 예요?"], "교실은 십이 층", ".", ["A sala é no 12º andar.", "The classroom is on the 12th floor."], "이에요|예요", ["층 tem 받침: 이에요.", "층 has a 받침: 이에요."], { 예요: ["copula.ieyo_yeyo", ["예요 é para palavras sem 받침.", "예요 is for words with no 받침."]] }),
        x.dictation(18, "w.yeok:w", "역", ["역 = estação.", "역 = station."]),
        x.translate(19, "w.jeonhwabeonho:c", ["Antes de sair, você pede o telefone da escola na recepção.", "Before leaving, you ask for the school's phone number at the front desk."], ["Qual é o número de telefone?", "What's the phone number?"], "전화번호가 뭐예요?", ["(저기요) (학교) {전화번호|전화번호가} {뭐예요|뭔가요|어떻게 돼요|어떻게 되나요|어떻게 되세요|어떻게 되시나요|어떻게 됩니까|어떻게 되십니까}", "(저기요) (학교) 전화번호(가) 몇 번{이에요|인가요|입니까}"], ["전화번호가 + 뭐예요?", "전화번호가 + 뭐예요?"], { unnatural: { "(저기요{ |})(학교{ |})번호(가){ |}{뭐예요|뭔가요|어떻게 돼요|어떻게 되나요|어떻게 되세요|어떻게 되시나요|어떻게 됩니까|어떻게 되십니까}": ["Certo e natural. O treino aqui é a palavra inteira: 전화번호.", "Correct and natural. The practice here is the full word: 전화번호."] } }),
      ],
    },
    { speak: [["마리아", "저기요, 한국어 교실이 어디예요?", "jeogiyo, hangugeo gyosil-i eodiyeyo?", ["Com licença, onde fica a sala de coreano?", "Excuse me, where's the Korean classroom?"]]] },
    { recap: ["Você achou a sala, entendeu o andar e anotou o telefone. O que você errou já entrou nas suas revisões.", "You found the classroom, understood the floor and wrote down the phone number. Anything you missed is already in your reviews."] },
  ],
});

export const koreanUnit2LastLessons = [l5, l6, l7, l8, mission];
