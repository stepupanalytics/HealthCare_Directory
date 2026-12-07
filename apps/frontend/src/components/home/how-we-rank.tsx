import { ButtonLink } from "@/components/ui/button";
import { ScoreBadge } from "@/components/ui/score-badge";
import { getI18n } from "@/i18n/server";
import { cn } from "@/lib/cn";

/** Example scores: the low-volume practice is muted, the high-volume one highlighted. */
const exampleScores = [
  { score: "8.9", highlight: false },
  { score: "9.4", highlight: true },
];

export async function HowWeRank() {
  const { t, routes } = await getI18n();
  const r = t.rank;

  return (
    <section
      id="rank"
      aria-labelledby="rank-title"
      className="scroll-mt-4 bg-surface-alt py-18"
    >
      <div className="container-page flex flex-wrap items-center gap-12">
        <div className="flex flex-[1_1_420px] flex-col gap-4">
          <span className="text-[13px] font-bold tracking-[0.08em] text-brand uppercase">
            {r.eyebrow}
          </span>
          <h2 id="rank-title" className="text-[34px] leading-[1.15]">
            {r.title}
          </h2>
          <p className="text-[17px] leading-relaxed text-ink-muted">{r.body}</p>
          <ButtonLink href={routes.rankingMethod} variant="outline" className="self-start">
            {r.cta}
          </ButtonLink>
        </div>

        <ul className="flex flex-[1_1_420px] flex-col gap-3.5" aria-label={r.exampleLabel}>
          {r.examples.map((ex, i) => {
            const { score, highlight } = exampleScores[i];
            return (
              <li
                key={ex.name}
                className={cn(
                  "flex items-center gap-4 rounded-2xl bg-surface p-5",
                  highlight ? "border-2 border-brand" : "border border-line",
                )}
              >
                <ScoreBadge
                  score={score}
                  label={t.topClinics.scoreLabel(score)}
                  muted={!highlight}
                />
                <div className="flex-1">
                  <b>{ex.name}</b>
                  <p className="text-sm text-ink-muted">{ex.detail}</p>
                </div>
                <span
                  className={cn(
                    "text-[13px]",
                    highlight ? "font-semibold text-brand" : "text-ink-muted",
                  )}
                >
                  {ex.note}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
