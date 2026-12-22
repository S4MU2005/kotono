import { LocalLink as Link } from "@/components/nav/local-link";
import { format, type Messages } from "@/modules/i18n/messages";
import type { InstructionLocale } from "@/modules/i18n/locales";
import type { TodayAction } from "@/modules/learning/next-action";
import type { DashboardData } from "@/server/learning/dashboard";
import { MixedText } from "./mixed-text";
import { CharacterSheet, LessonContents } from "./target-sheet";
import { When } from "./when";

type View = { href: string; title: string; why: string; meta: string; button: string };

function describe(action: TodayAction, d: DashboardData, t: Messages): View {
  const { minutes } = action;
  switch (action.kind) {
    case "review":
      return {
        href: "/review",
        title: action.count === 1 ? t.today.reviewOne : format(t.today.reviewMany, { count: action.count }),
        why: d.plan.overloaded ? t.dashboard.overloaded : t.today.reviewWhy,
        meta: format(t.today.reviewMeta, { minutes }),
        button: t.today.startReview,
      };
    case "practice":
      return { href: "/review?mode=practice", title: t.dashboard.weakPractice, why: t.today.practiceWhy, meta: format(t.today.reviewMeta, { minutes }), button: t.today.startPractice };
    case "mission_retry":
      return { href: `/learn/${action.id}`, title: d.missionRetry!.title, why: t.today.missionRetryWhy, meta: format(t.today.missionMeta, { minutes }), button: t.today.redoMission };
    case "lesson": {
      const l = d.nextLesson!;
      return {
        href: `/learn/${l.id}`,
        title: l.title,
        why: l.canDo,
        meta: l.isMission ? format(t.today.missionMeta, { minutes }) : format(t.today.lessonMeta, { number: l.number, minutes }),
        button: l.isMission ? (l.started ? t.today.continueMission : t.today.startMission) : l.started ? t.today.continueLesson : t.today.startLesson,
      };
    }
  }
}

const CTA = "inline-flex min-h-12 w-full items-center justify-center rounded-[var(--radius-control)] bg-sheet px-6 font-semibold text-ink hover:bg-paper sm:w-auto";

/** Itens vencidos que já dá para mostrar: caracteres na folha, palavras em linha. */
function DuePreview({ d, t }: { d: DashboardData; t: Messages }) {
  const characters = d.dueTexts.filter((x) => Array.from(x).length <= 1);
  const words = d.dueTexts.filter((x) => Array.from(x).length > 1);
  return (
    <div className="flex w-full flex-col gap-4">
      {characters.length > 0 ? <CharacterSheet characters={characters} lang={d.language} t={t} /> : null}
      {words.length > 0 ? (
        <ul lang={d.language} className="flex flex-wrap gap-x-6 gap-y-2">
          {words.slice(0, characters.length > 0 ? 4 : 8).map((w) => (
            <li key={w} className={characters.length > 0 ? "text-xl" : "text-h1"}>
              {w}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** A ação do dia: à esquerda o que fazer, à direita o que está em jogo, na língua que o aluno estuda. */
export function TodayHero({ d, t, instruction }: { d: DashboardData; t: Messages; instruction: InstructionLocale }) {
  const [main, ...rest] = d.actions;
  if (!main) {
    return (
      <section data-lang-theme={d.language} aria-labelledby="today-action" className="flex flex-col gap-4 rounded-[var(--radius-panel)] bg-accent p-6 text-on-accent sm:p-8">
        <h2 id="today-action" className="text-h1 font-bold">{t.today.doneTitle}</h2>
        <p className="max-w-prose">
          {t.today.doneText}
          {d.nextDueAt ? (
            <>
              {" "}
              {t.dashboard.nextDue} <When iso={d.nextDueAt} />.
            </>
          ) : null}
        </p>
        <Link href="/learn/notes" className={`${CTA} self-start`}>{t.today.openNotes}</Link>
      </section>
    );
  }
  const view = describe(main, d, t);
  const contents =
    main.kind === "lesson" ? (
      <LessonContents preview={d.nextLesson!.preview} lang={d.language} locale={instruction} t={t} />
    ) : main.kind === "review" && d.dueTexts.length > 0 ? (
      <DuePreview d={d} t={t} />
    ) : main.kind === "practice" ? (
      <WeakList d={d} t={t} />
    ) : null;

  return (
    <div data-lang-theme={d.language} className="flex flex-col gap-3">
      <section aria-labelledby="today-action" className={`paper-card grid overflow-hidden rounded-[var(--radius-panel)] ${contents ? "md:grid-cols-2" : ""}`}>
        <div className="flex flex-col gap-4 bg-accent p-6 text-on-accent sm:p-8">
          <div className="flex flex-col gap-1">
            <h2 id="today-action" className="text-h1 font-bold text-balance">
              <MixedText text={view.title} lang={d.language} />
            </h2>
            <p className="text-small">{view.meta}</p>
          </div>
          <p className="max-w-prose text-lg leading-snug text-balance">
            <MixedText text={view.why} lang={d.language} />
          </p>
          <Link href={view.href} className={`${CTA} mt-auto self-start`}>
            {view.button}
          </Link>
        </div>
        {contents ? <div className="flex items-center p-5 sm:p-7">{contents}</div> : null}
      </section>

      {rest.length > 0 ? (
        <section aria-labelledby="then-today" className="flex flex-col px-1 pt-2">
          <h2 id="then-today" className="text-small text-ink-muted">{t.today.thenToday}</h2>
          <ul className="flex flex-col divide-y divide-grid">
            {rest.map((action) => {
              const v = describe(action, d, t);
              return (
                <li key={action.kind}>
                  <Link href={v.href} className="group flex min-h-14 items-center justify-between gap-4 py-2.5">
                    <span className="flex min-w-0 flex-col">
                      <span className="font-semibold underline-offset-4 group-hover:underline">
                        <MixedText text={v.title} lang={d.language} />
                      </span>
                      <span className="text-small text-ink-muted">
                        <MixedText text={v.why} lang={d.language} />
                      </span>
                    </span>
                    <span className="shrink-0 text-small text-ink-muted">{format(t.today.about, { minutes: action.minutes })}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/** Pontos fracos. A chave "miss:item:habilidade" vira texto na língua-alvo e nome da habilidade separados. */
export function WeakList({ d, t }: { d: DashboardData; t: Messages }) {
  return (
    <ul className="flex w-full flex-col divide-y divide-grid">
      {d.weak.map((w) => (
        <li key={w.key} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
          <span className="text-lg">
            <MixedText text={w.label.replace(" · ", ", ")} lang={d.language} />
          </span>
          <span className="text-small text-ink-muted">{w.count === 1 ? t.today.weakOne : format(t.today.weakMany, { count: w.count })}</span>
        </li>
      ))}
    </ul>
  );
}
