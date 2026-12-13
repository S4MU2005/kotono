import { notFound } from "next/navigation";
import { CharacterStage } from "@/components/learning/character-stage";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { COLOR_TOKENS } from "@/modules/design/tokens";
import { DemoButtons } from "./demo-buttons";

export const metadata = { title: "Design system — Kotono" };

const TYPE_SCALE = [
  { className: "text-display", label: "Display · título de unidade" },
  { className: "text-h1", label: "H1 · título de página" },
  { className: "text-h2", label: "H2 · seção" },
  { className: "text-body", label: "Corpo · explicações em português" },
  { className: "text-small", label: "Pequeno · romanização e metadados" },
];

export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-12 px-6 py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h1 font-semibold">Design system</h1>
        <ThemeToggle />
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-h2">Palco do caractere</h2>
        <div className="flex flex-wrap gap-6">
          <CharacterStage text="さ" lang="ja" reading="sa" />
          <CharacterStage text="한" lang="ko" reading="han" />
        </div>
        <p className="text-body-cjk" lang="ja">
          はじめまして。わたしは がくせいです。
        </p>
        <p className="text-body-cjk" lang="ko">
          처음 뵙겠습니다. 저는 학생이에요.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-h2">Cores</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {COLOR_TOKENS.map((token) => (
            <li key={token} className="flex items-center gap-3">
              <span
                aria-hidden
                className="size-10 rounded-[var(--radius-control)] border border-grid"
                style={{ background: `var(--${token})` }}
              />
              <code className="text-small">{token}</code>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-h2">Tipografia</h2>
        {TYPE_SCALE.map((item) => (
          <p key={item.className} className={item.className}>
            {item.label}
          </p>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-h2">Botões</h2>
        <DemoButtons />
      </section>
    </main>
  );
}
