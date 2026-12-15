/** Itens da unidade 2 de coreano. STATUS: não revisados por falante nativo (reviewedBy: null). */
import type { LearningItem } from "../../src/modules/content/schema";
import { char, grammar, phrase, word, type Gloss } from "../helpers";

const j = (id: string, text: string, roman: string, hint: Gloss) => char("ko", `ko.jamo.${id}`, text, roman, hint);
const w = (id: string, text: string, romanization: string, meaning: Gloss, reading?: string) => word("ko", `ko.w.${id}`, text, meaning, { romanization, reading });
const p = (id: string, text: string, romanization: string, meaning: Gloss, register: "polite" | "formal" = "polite") => phrase("ko", `ko.p.${id}`, text, meaning, { romanization, register });
const g = (id: string, text: string, meaning: Gloss) => grammar("ko", `ko.g.${id}`, text, meaning);

export const koreanUnit2Items: LearningItem[] = [
  // 2.1 vogais que faltam
  j("yae", "ㅒ", "yae", ["ㅐ com um traço a mais: ganha o som de y. É rara.", "ㅐ with one more stroke: it gains a y sound. It's rare."]),
  j("ye", "ㅖ", "ye", ["ㅔ com um traço a mais: ganha o som de y.", "ㅔ with one more stroke: it gains a y sound."]),
  j("wae", "ㅙ", "wae", ["ㅗ + ㅐ: comece com os lábios arredondados.", "ㅗ + ㅐ: start with rounded lips."]),
  j("oe", "ㅚ", "oe", ["ㅗ + ㅣ, mas hoje soa quase sempre como \"we\".", "ㅗ + ㅣ, but today it almost always sounds like \"we\"."]),
  j("we", "ㅞ", "we", ["ㅜ + ㅔ. Aparece quase só em palavras estrangeiras.", "ㅜ + ㅔ. It appears almost only in foreign words."]),
  j("wi", "ㅟ", "wi", ["ㅜ + ㅣ: lábios arredondados e termina em i.", "ㅜ + ㅣ: rounded lips, ending in i."]),
  w("sigye", "시계", "sigye", ["relógio", "clock, watch"]),
  w("hoesa", "회사", "hoesa", ["empresa", "company"]),
  w("dwaeji", "돼지", "dwaeji", ["porco", "pig"]),
  w("gawi", "가위", "gawi", ["tesoura", "scissors"]),
  // 2.2 isto, isso, aquilo
  g("igeo", "이거·그거·저거", ["isto (perto de mim), isso (perto de você), aquilo (longe dos dois)", "this (near me), that (near you), that over there (far from both)"]),
  p("igeo-mwoyeyo", "이거 뭐예요?", "igeo mwoyeyo?", ["O que é isto?", "What's this?"]),
  w("gabang", "가방", "gabang", ["bolsa, mochila", "bag, backpack"]),
  w("usan", "우산", "usan", ["guarda-chuva", "umbrella"]),
  w("yeolsoe", "열쇠", "yeolsoe", ["chave", "key"]),
  w("hyudaepon", "휴대폰", "hyudaepon", ["celular", "cell phone"]),
  // 2.3 existir e ter
  g("isseoyo", "이/가 있어요·없어요", ["existir ou ter; não existir ou não ter", "there is / to have; there isn't / to not have"]),
  w("chaeksang", "책상", "chaeksang", ["mesa, escrivaninha", "desk"], "책쌍"),
  w("uija", "의자", "uija", ["cadeira", "chair"]),
  w("keompyuteo", "컴퓨터", "keompyuteo", ["computador", "computer"]),
  w("gyosil", "교실", "gyosil", ["sala de aula", "classroom"]),
  w("sigan", "시간", "sigan", ["tempo, hora", "time"]),
  // 2.4 lugares
  g("e-isseoyo", "에 있어요", ["estar ou ficar em um lugar", "to be (located) in a place"]),
  w("hwajangsil", "화장실", "hwajangsil", ["banheiro", "restroom"]),
  w("hakgyo", "학교", "hakgyo", ["escola", "school"], "학꾜"),
  w("pyeonuijeom", "편의점", "pyeonuijeom", ["loja de conveniência", "convenience store"], "펴니점"),
  w("yeok", "역", "yeok", ["estação", "station"]),
  w("kape", "카페", "kape", ["café (lugar)", "café (the place)"]),
  w("yeogi", "여기", "yeogi", ["aqui", "here"]),
  w("jeogi", "저기", "jeogi", ["ali, lá", "over there"]),
  p("eodiyeyo", "어디예요?", "eodiyeyo?", ["Onde é?", "Where is it?"]),
  // 2.5 posição
  g("position", "책상 위에·아래에·옆에", ["posição: o objeto vem antes, a posição depois", "position: the object comes first, then the position"]),
  w("wi", "위", "wi", ["em cima", "on top, above"]),
  w("arae", "아래", "arae", ["embaixo", "under, below"]),
  w("yeop", "옆", "yeop", ["ao lado", "next to, beside"], "엽"),
  w("an", "안", "an", ["dentro", "inside"]),
  // 2.6 números sino-coreanos
  w("1", "일", "il", ["um (1)", "one (1)"]),
  w("2", "이", "i", ["dois (2)", "two (2)"]),
  w("3", "삼", "sam", ["três (3)", "three (3)"]),
  w("4", "사", "sa", ["quatro (4)", "four (4)"]),
  w("5", "오", "o", ["cinco (5)", "five (5)"]),
  w("6", "육", "yuk", ["seis (6)", "six (6)"]),
  w("7", "칠", "chil", ["sete (7)", "seven (7)"]),
  w("8", "팔", "pal", ["oito (8)", "eight (8)"]),
  w("9", "구", "gu", ["nove (9)", "nine (9)"]),
  w("10", "십", "sip", ["dez (10)", "ten (10)"]),
  w("0", "공", "gong", ["zero (em números de telefone)", "zero (in phone numbers)"]),
  w("jeonhwabeonho", "전화번호", "jeonhwabeonho", ["número de telefone", "phone number"]),
  // 2.7 andares e salas
  g("sino-tens", "십일·이십·이십일", ["11 = 10 + 1; 20 = 2 × 10; 21 = 2 × 10 + 1", "11 = 10 + 1; 20 = 2 × 10; 21 = 2 × 10 + 1"]),
  w("100", "백", "baek", ["cem (100)", "one hundred (100)"]),
  w("cheung", "층", "cheung", ["andar", "floor"]),
  w("ho", "호", "ho", ["número da sala ou do quarto", "room number"]),
  w("beon", "번", "beon", ["número (ônibus, questão, saída)", "number (bus, question, exit)"]),
  p("myeot-cheung", "몇 층이에요?", "myeot cheung-ieyo?", ["Que andar é?", "What floor is it?"]),
  // 2.8 num prédio
  p("jeogiyo", "저기요", "jeogiyo", ["com licença (para chamar alguém)", "excuse me (to get someone's attention)"]),
  p("itseumnida", "있습니다", "itseumnida", ["há, fica (formal)", "there is, it's located (formal)"], "formal"),
];
