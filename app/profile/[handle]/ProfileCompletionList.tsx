import Link from "next/link";

import {
  categoryMeta,
  difficultyMeta,
  statusMeta,
} from "@/components/feed/types";

import type { ProfileCompletion } from "@/app/profile/[handle]/mockProfileData";

type ProfileCompletionListProps = {
  completions: ProfileCompletion[];
};

function formatDateLabel(isoTimestamp: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(isoTimestamp));
}

function formatXp(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function ProfileCompletionList({
  completions,
}: ProfileCompletionListProps) {
  if (completions.length === 0) {
    return (
      <div className="cabinet-panel-soft p-10 text-center">
        <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
          No Replays Yet
        </p>
        <p className="mt-4 text-[1rem] leading-7 text-[var(--text-muted)] sm:text-[1.08rem]">
          One good clear is all it takes to make this card interesting.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {completions.map((completion) => (
        <article
          key={completion.id}
          className="cabinet-panel p-5 text-[var(--text)]"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <Link
                href={`/quest/${completion.questId}`}
                className="font-display text-xl uppercase tracking-[0.08em] text-[var(--text)] transition-colors hover:text-[var(--accent-red)]"
              >
                {completion.questTitle}
              </Link>
              <p className="mt-3 text-base leading-7 text-[var(--text-muted)]">
                {completion.note}
              </p>
            </div>
            <span className="border-[3px] border-black bg-[var(--accent-yellow)] px-3 py-2 text-xs font-display uppercase tracking-[0.14em] text-black shadow-[3px_3px_0_0_#000]">
              +{formatXp(completion.xpAwarded)} XP
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span
              className={`border-[3px] px-3 py-1 text-xs font-display uppercase tracking-[0.14em] shadow-[3px_3px_0_0_#000] ${difficultyMeta[completion.difficulty].className}`}
            >
              {difficultyMeta[completion.difficulty].label}
            </span>
            <span
              className={`border-[3px] px-3 py-1 text-xs font-display uppercase tracking-[0.14em] shadow-[3px_3px_0_0_#000] ${categoryMeta[completion.category].className}`}
            >
              {categoryMeta[completion.category].emoji}{" "}
              {categoryMeta[completion.category].label}
            </span>
            <span
              className={`border-[3px] px-3 py-1 text-xs font-display uppercase tracking-[0.14em] shadow-[3px_3px_0_0_#000] ${statusMeta[completion.status].className}`}
            >
              {statusMeta[completion.status].label}
            </span>
            <span className="border-[3px] border-black bg-[var(--surface-2)] px-3 py-1 text-xs font-display uppercase tracking-[0.14em] text-[var(--text)] shadow-[3px_3px_0_0_#000]">
              {formatDateLabel(completion.submittedAt)}
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}
