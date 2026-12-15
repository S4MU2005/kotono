# Coreano: guia do especialista

Status: **rascunho sem revisão nativa**. As regras são descrições tradicionais da gramática escolar; a norma a citar é o 표준 발음법 (`nikl-pronunciation`, ainda não conferido). Progressão e níveis seguem `docs/KOREAN_CURRICULUM.md`.

Sumário: [Hangul](#hangul-e-sons) · [받침](#받침-e-mudanças-de-som) · [Partículas](#partículas) · [Verbos](#terminações-e-irregulares) · [Formalidade](#formalidade-são-dois-eixos) · [Pragmática](#pragmática) · [Escrita e fala](#escrita-e-fala)

## Hangul e sons

- Três séries de oclusivas: simples ㄱㄷㅂㅈ, aspirada ㅋㅌㅍㅊ, tensa ㄲㄸㅃㅉ. **Não é surda contra sonora.** A simples soa sonora entre vogais (바다), o que engana quem fala português ou inglês.
- Treinar por pares e trios com áudio: 불/풀/뿔, 달/탈/딸. Sem rótulo escrito na primeira escuta.
- ㅓ × ㅗ: a diferença está nos lábios. ㅡ × ㅜ: idem. ㅐ e ㅔ quase não se distinguem hoje; não cobrar por áudio.
- ㅇ é mudo no começo da sílaba e nasal velar no fim.

## 받침 e mudanças de som

A escrita guarda a forma; a fala muda. No ditado, cobrar a **grafia**. Em leitura, cobrar o **som**. Guardar o som em `reading`, entre colchetes nas explicações.

| Regra | Quando | Exemplo | Nível |
| --- | --- | --- | --- |
| Neutralização | 받침 em fim de palavra ou antes de consoante vira um de 7 sons: ㄱㄴㄷㄹㅁㅂㅇ | 옷 [옫] | 1 |
| 연음 (ligação) | 받침 + partícula ou terminação que começa com vogal | 옷이 [오시], 한국어 [한구거] | 1 |
| 비음화 (nasalização) | ㄱㄷㅂ antes de ㄴ ou ㅁ | 감사합니다 [감사함니다], 작년 [장년] | 2 |
| 경음화 (tensão) | simples depois de ㄱㄷㅂ | 학생 [학쌩], 식당 [식땅] | 2 |
| 격음화 (aspiração) | ㅎ junto de ㄱㄷㅂㅈ | 좋다 [조타], 축하 [추카] | 2 |
| Queda do ㅎ | ㅎ final + vogal | 좋아요 [조아요] | 2 |
| 유음화 (ㄹ) | ㄴ junto de ㄹ | 연락 [열락], 신라 [실라] | 3 |
| 구개음화 (palatalização) | ㄷㅌ final + 이 | 같이 [가치] | 3 |
| Inserção de ㄴ | certos compostos | 십육 [심뉵] | caso a caso |

Há exceções lexicais nas quatro últimas. Não transformar a tabela em regra absoluta; cada palavra registra o próprio som.

## Partículas

| Par | Ponto que confunde |
| --- | --- |
| 은/는 · 이/가 | Tópico e contraste × sujeito e informação nova. 아니다 e 되다 pedem 이/가 |
| 을/를 | 만나다, 타다 e 좋아하다 pedem objeto (친구를 만나요) |
| 에 · 에서 | Destino, tempo e existência × lugar da ação e origem |
| 에게·한테 · 께 | 한테 na fala, 에게 na escrita, 께 para quem se honra |
| (으)로 | Sem 으 depois de vogal **e de ㄹ**: 서울로, 연필로 |
| 와/과 · 하고 · (이)랑 | Escrita → neutra → informal. 와 vai depois de vogal, 과 depois de consoante (o inverso do padrão intuitivo) |

Na conversa, partículas caem com frequência (학생 아니에요). Omissão natural não é erro de partícula: ver [quality.md](quality.md).

## Terminações e irregulares

- Harmonia em -아/어: ㅏ ou ㅗ no radical → 아; o resto → 어; 하다 → 해.
- Cópula: 이에요 depois de consoante, 예요 depois de vogal. A grafia negativa é 아니에요, nunca ✗아니예요. Se a forma plena depois de vogal (의사이에요) é erro ou só incomum: **divergência aberta** (`nikl-ieyo-yeyo`); manter o gabarito atual até o revisor decidir.
- Irregulares por grupo, com um regular ao lado: ㅂ (덥다→더워요 × 입다→입어요), ㄷ (듣다→들어요 × 닫다→닫아요), ㅅ (낫다→나아요 × 웃다→웃어요), 르 (모르다→몰라요), 으 (쓰다→써요), ㄹ (살다→사세요), ㅎ (그렇다→그래요).
- Pares que o aluno traduz igual: -아/어서 × -(으)니까 (só 니까 aceita ordem ou convite depois), 안 × 못, -고 × -아/어서.

## Formalidade: são dois eixos

1. **Com quem falo** (상대 높임): 합쇼체 · 해요체 · 해체(반말), mais 해라체, usada também em texto impessoal. 하오체 e 하게체 só por reconhecimento, em nível alto.
2. **De quem falo** (주체 높임): -(으)시-, 께서, 계시다, 드시다, 주무시다, 성함, 연세. Há ainda formas humildes: 드리다, 뵙다, 여쭙다.

Os eixos se combinam: 할머니께서 주무셔 é 반말 com honorífico. O campo `register` do conteúdo (`polite`, `casual`, `formal`, `honorific`) mistura os dois. Enquanto não mudar, usar `honorific` só quando o foco da aula é o eixo 2 e explicar o eixo 1 no texto.

Erros graves: -(으)시- para si mesmo; 반말 com desconhecido; honrar objeto do cliente (✗커피 나오셨습니다, comum no comércio e criticado).

## Pragmática

- Evitar 너 e 당신 com desconhecidos: usar título, nome + 씨 ou omitir. 씨 depois de sobrenome sozinho pode soar rude.
- 안녕히 가세요 (para quem sai) × 안녕히 계세요 (para quem fica).
- Pedido: 주세요 → -아/어 주세요 → -아/어 주시겠어요? Recusa costuma vir com desculpa e motivo, não com 아니요 seco.
- 네 também é "estou ouvindo".

## Escrita e fala

| Fala | Escrita |
| --- | --- |
| 거, 뭐, 이건, 근데 | 것, 무엇, 이것은, 그런데 |
| 한테, 하고, 랑 | 에게, 와/과 |
| -아/어 가지고, -거든요 | -아/어서, -기 때문에 |
| 해요체, 반말 | -(ㄴ/는)다 em texto, -(스)ㅂ니다 em aviso |

Espaçamento (띄어쓰기) faz parte da escrita: o corretor aceita o desvio e mostra uma observação.
