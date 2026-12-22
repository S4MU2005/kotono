# Regras do design system para implementar designs (Figma → código)

Guia para quem (pessoa ou agente) transforma um design do Figma em código do Kotono. A intenção visual vive em `docs/DESIGN_SYSTEM.md`; este arquivo diz **onde e como** ela está implementada. Em conflito, o código e os testes (`tests/unit/design/contrast.test.ts`) mandam.

## 1. Tokens

| Onde | O quê |
| --- | --- |
| `src/app/globals.css` | **Fonte de runtime.** Variáveis CSS por tema (`:root`, `prefers-color-scheme: dark` sem `data-theme="light"`, `[data-theme="dark"]`), tema por idioma (`[data-lang-theme="ja" \| "ko"]` → `--accent`/`--on-accent`) e o mapeamento para o Tailwind em `@theme inline` |
| `src/modules/design/tokens.ts` | Os mesmos valores em TypeScript (`tokens.light` / `tokens.dark`, `TEXT_TOKENS`, `SURFACE_TOKENS`, `ACCENT_PAIRS`) para o teste de contraste |
| `tests/unit/design/contrast.test.ts` | Garante contraste AA de todo token de texto sobre as superfícies e dos pares de destaque |

Não há ferramenta de transformação (Style Dictionary etc.): os dois arquivos são mantidos à mão e **precisam mudar juntos**. Mudou uma cor → atualize `globals.css`, `tokens.ts`, `DESIGN_SYSTEM.md` e rode `npx vitest run tests/unit/design`.

**Cores** (classes Tailwind geradas pelos tokens):

| Token | Classe | Uso |
| --- | --- | --- |
| `paper` / `sheet` | `bg-paper`, `bg-sheet` | Fundo (com textura de pontos) / cartões |
| `ink` / `ink-muted` | `text-ink`, `text-ink-muted` | Texto principal / secundário |
| `ai` (índigo), `on-ai` | `bg-ai text-on-ai`, `text-ai` | Destaque do japonês, foco, links |
| `celadon` | `bg-celadon` | Destaque do coreano. **Só fundo**; texto sobre ele é `ink` |
| `accent`, `on-accent` | `bg-accent text-on-accent` | Destaque do idioma atual (resolve para `ai` ou `celadon` dentro de `data-lang-theme`) |
| `grid` | `border-grid`, `bg-grid` | Grade de escrita, bordas, divisores |
| `success` | `text-success` | "Muito bem!" |
| `stamp` | `text-stamp`, `border-stamp` | Carimbo e conquistas; erros de formulário |
| `review` | `text-review`, `border-review` | Revisões, observações, avisos |
| `miss` | `text-miss` | "Ainda não" (erro neutro: **nunca vermelho**) |

Ao receber um design: mapeie cada cor do Figma para um token acima. **Não use hex no código.** Cor nova exige token novo nos três arquivos e passar no teste de contraste.

**Tipografia** (`@theme inline` em `globals.css`; fontes em `src/app/fonts.ts` via `next/font/google`):

```css
--text-small: 0.8125rem;  --text-body: 1rem;  --text-body-cjk: 1.0625rem;
--text-h2: 1.5625rem;     --text-target-lg: 1.75rem;  --text-h1: 1.9375rem;
--text-display: 2.4375rem; --text-stage: clamp(6rem, 22vw, 9rem);
```

Classes: `text-small`, `text-body`, `text-h2`, `text-target-lg` (texto na língua-alvo), `text-h1`, `text-display`, `text-stage` (caractere do palco). Famílias: `font-sans` (Atkinson Hyperlegible Next), `font-ja` (Klee One), `font-ko` (Gowun Dodum), `font-ja-ui`/`font-ko-ui` (Noto). Japonês e coreano ganham a fonte certa automaticamente pelo atributo `lang` (`:lang(ja)`, `:lang(ko)`), então **sempre ponha `lang="ja"`/`lang="ko"`** em vez de escolher a fonte à mão.

**Forma:** raios `--radius-control` (12px, botões/campos), `--radius-panel` (14px, painéis), `--radius-stage` (8px, palco), usados como `rounded-[var(--radius-control)]`. Espaçamento: escala padrão do Tailwind (múltiplos de 4px); áreas de toque com `min-h-11` (44px) ou mais.

**Superfícies e movimento** (classes utilitárias em `globals.css`): `paper-card` (cartão de papel com sombra), `animate-stamp`, `animate-settle`, `animate-sheet`. `prefers-reduced-motion` desliga as animações globalmente.

## 2. Componentes

- `src/components/ui/` — primitivos. Hoje só `button.tsx` (`variant`: `primary` | `secondary` | `ghost`). shadcn/ui está aprovado para componentes complexos (Dialog, Sheet, Tabs, Tooltip, Toast, Select), instalado **quando houver uso** e adaptado aos tokens acima.
- `src/components/learning/` — peças do domínio: `CharacterStage` (palco do caractere com grade), `Stamp` (carimbo 正/맞아), `AudioButton` + `VoiceNotice`, `TargetInput` (romaji→kana / teclado de Hangul), `HangulKeyboard`, toggles de som e romanização, hooks `use-sound`, `use-speech`, `use-romanization`, `use-sequence` (diálogo linha a linha) e `use-study-keys` (teclado).
- `src/components/exercises/` — um componente por família de exercício, todos com a mesma interface `ExerciseViewProps` (`types.ts`); `exercise-runner.tsx` cuida de verificar, feedback, carimbo e tentar de novo; `comparison.tsx` mostra o que mudou e `missed-review.tsx` reúne os erros para refazer.
- `src/components/lesson/` — `LessonPlayer`, blocos da aula (`blocks.tsx`) e `LessonComplete` (passaporte).
- `src/components/nav/` — `AppNav` (lateral no desktop, barra inferior no celular), `LanguageSwitcher`, `LocalLink`.
- `src/components/landing/` (início), `dashboard/` (Hoje), `path/` (Trilha), `notes/` (Caderno) e `library/` (Vocabulário e Escrita: tabelas, quadro de traçado, montador de sílabas).
- `src/components/theme/`, `src/components/i18n/` — tema claro/escuro e textos da interface.

Não há Storybook. As vitrines são as páginas de desenvolvimento (só em `npm run dev`): `/pt/design` (tokens e componentes), `/pt/design/lesson/<id>?track=&explain=` (aula sem login), `/pt/design/onboarding`, `/pt/design/landing`, `/pt/design/today`, `/pt/design/study` e `/pt/design/library`. Os parâmetros estão no topo de cada `page.tsx`.

Padrão de componente (Server Component por padrão; `"use client"` só quando há estado ou evento):

```tsx
"use client";
import { useI18n } from "@/components/i18n/i18n-provider";
import { Button } from "@/components/ui/button";

export function Example({ onNext }: { onNext: () => void }) {
  const { t } = useI18n(); // textos de interface vêm do dicionário, nunca fixos
  return (
    <section className="paper-card flex flex-col gap-3 rounded-[var(--radius-panel)] p-5">
      <h2 className="text-h2">{t.lesson.learned}</h2>
      <p lang="ja" className="text-target-lg">すし</p>
      <Button onClick={onNext}>{t.common.continue}</Button>
    </section>
  );
}
```

## 3. Frameworks e build

Next.js 16 (App Router, Turbopack, `cacheComponents` e `partialPrefetching` ligados: leitura de cookies/sessão dentro de `<Suspense>`), React 19, TypeScript strict, Tailwind CSS 4 (`@import "tailwindcss"` + `@theme inline`, sem `tailwind.config`), Zod 4. Antes de escrever Next.js, leia `node_modules/next/dist/docs/`.

## 4. Assets

Não há imagens de design no projeto: a identidade é tipográfica (caracteres, carimbos, textura de pontos em CSS). Fontes vêm por `next/font/google` (auto-hospedadas no build, fontes CJK com `preload: false`). Se um design trouxer imagem, use `next/image` com arquivo em `public/` e registre a licença em `THIRD_PARTY.md`. Sem CDN próprio (a hospedagem serve os estáticos).

## 5. Ícones

A navegação usa kanji como glifo (今 道 記 復 語 書, em `app-nav.tsx`), com `aria-hidden` e rótulo ao lado. O resto usa Lucide (`lucide-react`), importando só o ícone necessário. Ícones do Figma → componente Lucide equivalente; ícone decorativo com `aria-hidden`, botão só com ícone com `aria-label`.

## 6. Estilo

- Utilitários do Tailwind direto no JSX; sem CSS Modules nem styled-components. Estilos globais só em `globals.css`.
- Responsivo mobile-first com os breakpoints do Tailwind (`sm:`, `lg:`). Layout do app: menu lateral a partir de `lg`, barra inferior abaixo disso.
- Tema escuro por variáveis CSS: nunca escreva cores condicionais ao tema nos componentes; use os tokens.
- Tema por idioma: envolva a área com `data-lang-theme={language}` e use `bg-accent`/`text-on-accent`.
- Acessibilidade: contraste AA testado, `:focus-visible` global, alvos de 44px, `lang` correto, `aria-live` nos feedbacks.

## 7. Estrutura do projeto

```
src/app/[locale]/      páginas (pt, en): (app) com menu · (focus) aula/revisão/onboarding sem menu · (auth) login · design (só dev)
src/app/auth/          route handlers fora do idioma (callback do login)
src/components/        UI (seção 2)
src/modules/           lógica pura e testada (conteúdo, exercícios, aprendizagem, i18n, design tokens)
src/server/            só servidor: actions, banco, conteúdo, i18n
content/               conteúdo pedagógico (fonte da verdade)
tests/unit|integration|e2e
```

## 8. Checklist ao implementar um design do Figma

1. Cores e tipos mapeados para tokens existentes (seção 1); nada de hex ou px de fonte soltos.
2. Componentes existentes reaproveitados (`Button`, `CharacterStage`, `Stamp`, `paper-card`…) antes de criar novos.
3. Todo texto de interface em `src/modules/i18n/messages/pt.ts` **e** `en.ts` (ou em `areas/*.ts`, com os dois idiomas no mesmo arquivo); texto na língua-alvo com `lang`.
4. Links com `LocalLink`; telas novas dentro de `src/app/[locale]/`.
5. Funciona no tema escuro, no celular (390px) e por teclado.
6. Rodar `npm run lint`, `npm run typecheck`, `npm test`; telas com login: `TOUR=1 npx playwright test tour --project=setup --project=chromium` gera capturas em `screenshots/` para comparar com o design.
