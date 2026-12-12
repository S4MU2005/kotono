# Design system — Kotono

## 1. Ideia

**"O caderno de caligrafia."** O personagem principal da interface é o próprio caractere: grande, nítido, desenhado com a forma correta de livro didático, sobre uma folha limpa com a grade de quadrados usada para treinar escrita (原稿用紙 / 원고지). Todo o resto fica quieto, para o caractere aparecer.

A ousadia está num lugar só: **o palco do caractere**, presente nas aulas, no Writing Lab e nas revisões. Dashboard, trilha e configurações são sóbrios.

Inspiração: produtos digitais japoneses e coreanos atuais, com muito respiro, hierarquia firme e pouca decoração. Não usar referência visual do Duolingo nem mascote.

## 2. Cor

Uma paleta fria, de papel e tinta índigo. Os nomes são de pigmentos tradicionais.

| Token | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| `paper` | `#F6F7F9` | `#14171F` | Fundo |
| `sheet` | `#FFFFFF` | `#1C2029` | Superfícies (palco, painéis) |
| `ink` | `#1B2233` | `#E8EBF2` | Texto principal, caracteres |
| `ink-muted` | `#5B6478` | `#9AA3B5` | Texto secundário, romanização, furigana |
| `ai` (藍, índigo) | `#2F4A8A` | `#8FA8E8` | Ação principal, foco, progresso |
| `grid` | `#D9DEE8` | `#2C3240` | Linhas da grade de escrita, divisores |
| `matcha` (acerto) | `#3E7B4F` | `#7FC08F` | Resposta correta |
| `shu` (朱, erro) | `#B8452F` | `#F0907A` | Resposta incorreta; usado só para erro |
| `yamabuki` (revisão) | `#8F6A08` | `#E3B84A` | Revisões pendentes, itens "aprendendo" |

Regras:
- O acerto e o erro **nunca** dependem só da cor: sempre há também ícone e texto ("Correto", "Ainda não").
- O contraste de texto é no mínimo 4,5:1 (AA) nos dois temas. Os valores acima precisam ser validados com uma ferramenta na implementação.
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

**Dashboard (desktop em 2 colunas: plano de hoje à esquerda e competências à direita; mobile empilhado):**

```
Bom dia                                 日本語 ▾
──────────────────────────────────────────────────
Hoje · 15 min                    Competências
 ◉ 12 revisões        ~6 min      Leitura     ████░ 
 ○ Aula 1.4 はじめまして ~8 min    Escuta      ███░░
 ○ Praticar: は × わ  ~2 min      Vocabulário ██░░░
 [Começar]                        Pronúncia   não medida
──────────────────────────────────────────────────
Esta semana: 48 min · 3 aulas · retenção 91%
```

Breakpoints: `sm 640`, `md 768`, `lg 1024`, `xl 1280`. A largura máxima da aula é 640px; a do dashboard é 1120px.

## 6. Movimento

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
