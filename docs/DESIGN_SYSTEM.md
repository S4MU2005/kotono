# Design system — Kotono

## 1. Ideia

**"Papel, tinta e carimbo"**, aprovada no mockup híbrido de 2026-12-12 (identidade da direção C com a experiência da B). O caractere é o protagonista, sobre papel creme com a grade de caligrafia. Cada acerto ganha um **carimbo** vermelho: redondo 正 no japonês (hanko) e quadrado 맞아 no coreano (도장). Os carimbos das aulas formam o **passaporte** da unidade.

Cada idioma tem sua cor de destaque, usada no cabeçalho das aulas e nos botões principais: japonês índigo, coreano celadon. O resto é sóbrio: papel, tinta e muito respiro. Público: jovens e adultos. Nada infantil, nada acadêmico demais.

## 2. Cor

| Token | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| `paper` | `#F7F3E9` | `#161A22` | Fundo (com textura de pontos) |
| `sheet` | `#FFFDF8` | `#1F242E` | Cartões de papel, palco, painéis |
| `ink` | `#19212E` | `#EDE8DC` | Texto principal, caracteres |
| `ink-muted` | `#5E5A52` | `#A9A396` | Texto secundário, romanização |
| `ai` (índigo) | `#243B64` | `#9DB2E0` | Destaque do japonês; foco; ações gerais |
| `celadon` | `#8CB5A2` | `#3B5F52` | Destaque do coreano. **Só fundo**: o texto sobre ele é `ink` (contraste do celadon como texto é 2,05:1) |
| `grid` | `#E3DAC7` | `#323845` | Grade de escrita, divisores, bordas |
| `success` | `#3F6E5E` | `#8FC5AE` | Texto de acerto ("Muito bem!") |
| `stamp` (carimbo) | `#BA4939` | `#E58C7B` | Carimbo de acerto e conquistas; erros de formulário |
| `review` | `#805F07` | `#E3B84A` | Revisões, observações, itens "aprendendo" |
| `miss` | `#4A5468` | `#B3BACB` | "Ainda não": erro neutro, nunca vermelho, nunca punitivo |

Regras:
- O vermelho do carimbo significa **conquista**. Erro em exercício usa `miss` (tinta neutra), coerente com a pedagogia sem punição.
- Acerto e erro nunca dependem só da cor: sempre há texto e, no acerto, o carimbo.
- Contraste AA verificado por teste automático (`tests/unit/design/contrast.test.ts`), incluindo texto sobre os destaques.
- Sem gradientes decorativos.

## 3. Tipografia

| Papel | Fonte | Por quê |
| --- | --- | --- |
| Interface em latim | **Atkinson Hyperlegible Next** | Criada para máxima legibilidade (distingue I, l, 1 e O, 0), boa para quem lê muitas explicações |
| Japonês para aprender (palco, exemplos) | **Klee One** | Forma de livro didático escrita à mão: mostra os traços como o aluno deve escrever (き, さ e そ em forma separada, como na escrita à mão) |
| Coreano para aprender | **Gowun Dodum** | Forma clara e próxima da escrita, com bom espaçamento entre jamo |
| Japonês e coreano na interface (textos longos) | **Noto Sans JP** / **Noto Sans KR** | Cobertura completa e boa leitura em tamanho pequeno |

Todas são do Google Fonts (licença OFL), carregadas com `next/font` e subsets.

**Obrigatório:** todo texto na língua-alvo leva `lang="ja"` ou `lang="ko"`. Sem isso, o navegador pode desenhar kanji com a forma chinesa (unificação Han).

### Escala (base 16px, razão 1,25)

| Token | Tamanho / altura de linha | Uso |
| --- | --- | --- |
| `stage` | 96–160px / 1 | Caractere no palco |
| `display` | 39px / 1,15 | Título de unidade |
| `h1` | 31px / 1,2 | Título de página |
| `h2` | 25px / 1,25 | Seção |
| `target-lg` | 28px / 1,6 | Frase na língua-alvo em exercício |
| `body` | 16px / 1,55 | Explicações (latim) |
| `body-cjk` | 17px / 1,8 | Texto japonês ou coreano corrido (precisa de mais altura de linha) |
| `small` | 13px / 1,45 | Romanização, furigana, metadados |

O furigana usa `<ruby>` nativo. As linhas de explicação ficam com no máximo cerca de 70 caracteres.

## 4. Espaço, forma e profundidade

- Espaçamento em base 4: `1=4px, 2=8, 3=12, 4=16, 6=24, 8=32, 12=48, 16=64`.
- O raio segue a hierarquia: controles 8px, painéis 14px, palco do caractere 20px e chips totalmente arredondados. Nem tudo tem o mesmo raio.
- Sombra só no palco e em sobreposições (modais, sheets). Os painéis são separados por fundo (`sheet` sobre `paper`), não por sombra.
- Nada de cards por padrão. Listas e seções usam espaço e divisores finos (`grid`).

## 5. Layout

**Aula (mobile-first, coluna única, conteúdo alinhado à esquerda, palco centralizado):**

```
┌───────────────────────────────┐
│ ×   ▓▓▓▓▓▓▓░░░░░░  6/14        │  ← sair + progresso da aula
│                               │
│ Como se lê?                   │  ← instrução (h2)
│ ┌─────────────────────────┐   │
│ │ ┼───┼───┼               │   │
│ │       さ                 │   │  ← palco com a grade
│ │ ┼───┼───┼               │   │
│ └─────────────────────────┘   │
│  [ sa ]  [ chi ]  [ ki ]      │  ← opções (alvos de 48px ou mais)
│                               │
│ ┌ Correto ─────────────────┐  │  ← feedback sobe de baixo
│ │ さ = sa. Não confunda com │  │
│ │ ち (chi): o traço curva…  │  │
│ │              [Continuar] │  │
│ └──────────────────────────┘  │
└───────────────────────────────┘
```

**Painel "Hoje" (desktop em 2 colunas; mobile empilhado).** Revisão de 2026-12-20: o painel deixou de ser uma lista de tarefas numerada (1, 2, 3 com "~6 min" por linha) e passou a ser uma página de estudo. O protagonista é o caractere da próxima aula; a revisão mostra as próprias palavras vencidas, não um número.

```
Hoje                                        日本語 | 한국어
──────────────────────────────────────────────────────────
┌──────────────────────────────────────┐   Passaporte da unidade
│ ┌─────┐  Prazer, eu sou… (unidade)    │    (あ)(か)(た)( は )
│ │ は  │  Hiragana: は, ま, わ…          │   Sequência: 4 dias
│ └─────┘  Ao final você consegue: …    │   Sua meta: 15 min por dia
│          [Continuar a aula]           │   Competências ████░
└──────────────────────────────────────┘
Para não esquecer
 [あ a] [え e] [すし sushi] …   [Revisar agora]
```

Com revisões acumuladas (`plan.overloaded`), "Para não esquecer" vem antes da aula.

**Trilha:** cada curso abre com o nome no próprio sistema de escrita (日本語, 한국어); cada unidade é um caminho de carimbos ligados por um fio. O selo de cada aula traz o caractere dela: carimbado em vermelho quando concluída, na cor do idioma quando é a aula atual (com o botão "Continuar"), tracejado quando bloqueada. Sem botões em todas as linhas: a linha inteira abre a aula.

Breakpoints: `sm 640`, `md 768`, `lg 1024`, `xl 1280`. A largura máxima da aula é 640px; a do dashboard é 1120px.

## 6. Movimento e som

- **Carimbo** no acerto: entra grande e "bate" no papel (cerca de 380ms), com som de carimbo.
- **Fim de aula**: os itens aprendidos "assentam" na tela, o carimbo da aula entra no passaporte, som de três notas leves.
- **Erro**: dois tons suaves descendo; sem tremor de tela.
- Sons gerados no navegador (Web Audio), sem arquivos de terceiros; podem ser desligados ("Som: ligado/desligado"), preferência salva no aparelho.

## 6b. Movimento (detalhes)

- Um único momento orquestrado: ao concluir uma aula, os caracteres aprendidos se "assentam" na grade (cerca de 600ms).
- Feedback de resposta: o painel sobe em 180ms; nenhum tremor de tela em erro.
- Animação da ordem dos traços: cada traço desenhado na velocidade de escrita, com controle de pausar e repetir.
- Tudo respeita `prefers-reduced-motion`. Com movimento reduzido, os traços aparecem em sequência, sem animação.

## 7. Componentes base (shadcn/ui adaptados)

Button (primário, secundário, fantasma), Input com IME (não converter durante a composição), ChoiceGroup, ProgressBar, Sheet de feedback, Dialog, Tabs, Tooltip, Toast, Skeleton.

**Componentes próprios:** `CharacterStage`, `StrokeOrderPlayer`, `Ruby` (furigana com mostrar e ocultar), `AudioButton` (com velocidade 0,75x e 1x), `RegisterTag` ([です・ます], [해요체]), `CompetencyMeter`, `DueBadge`, `LessonBlock`.

## 8. Gamificação moderada

- **Sim:** sequência de dias com "dia de pausa" planejado, meta diária em minutos, marco can-do ao terminar uma unidade ("Você já consegue se apresentar em japonês").
- **Não:** vidas, punição por erro, ranking público no MVP, moedas, mascote e confete.

## 9. Escrita da interface

Português direto e cordial, em frases curtas, tratando o aluno por "você". Os botões dizem a ação ("Começar revisão", "Verificar"). O erro é "Ainda não", seguido da explicação, nunca "Errado!". Estados vazios orientam: "Nenhuma revisão agora. A próxima vence às 18h."

## 10. Acessibilidade

WCAG 2.2 AA: foco visível (anel `ai` de 2px), navegação completa por teclado nos exercícios (1–4 para as opções, Enter para verificar), alvos de 44px ou mais, áudio sempre com texto alternativo (exceto nos exercícios de escuta, que avisam isso), `aria-live` no feedback e textos na língua-alvo marcados com `lang`.
