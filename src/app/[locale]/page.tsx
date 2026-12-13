import { LocalLink as Link } from "@/components/nav/local-link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-10 px-6 py-20">
      <div className="flex items-end gap-4" aria-hidden>
        <span lang="ja" className="paper-card grid size-28 place-items-center rounded-[8px] text-7xl">言</span>
        <span lang="ko" className="paper-card grid size-28 place-items-center rounded-[8px] text-7xl">말</span>
        <span lang="ja" className="grid size-20 -rotate-12 place-items-center rounded-full border-4 border-stamp text-4xl text-stamp">正</span>
      </div>
      <div className="flex flex-col gap-4">
        <h1 className="text-display font-bold">
          Kotono<span className="text-stamp">.</span>
        </h1>
        <p className="max-w-xl text-lg leading-relaxed">
          Japonês e coreano do zero à conversa, num caminho só: escrita, vocabulário, gramática e escuta, com revisões no momento certo e explicações
          em português.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Link href="/login" className="min-h-12 rounded-[var(--radius-control)] bg-ai px-7 py-3 font-semibold text-on-ai">
          Começar
        </Link>
        <Link href="/login" className="text-ai underline-offset-4 hover:underline">
          Já tenho conta
        </Link>
      </div>
      <p className="text-small text-ink-muted">Versão Alpha: unidade 1 de japonês e de coreano. O conteúdo ainda não foi revisado por falantes nativos.</p>
    </main>
  );
}
