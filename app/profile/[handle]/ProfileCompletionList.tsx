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
      <div className="border-4 border-dashed border-[#34418b] bg-[#10163a] p-10 text-center shadow-[6px_6px_0_0_#020817]">
        <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
          No Runs Yet
        </p>
        <p className="mt-4 text-lg leading-8 text-[#ced8ff]">
          This profile will populate as soon as verified completions start landing.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {completions.map((completion) => (
        <article
          key={completion.id}
          className="border-4 border-black bg-[#151a3d] p-5 text-white shadow-[6px_6px_0_0_#020817]"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <Link
                href={`/quest/${completion.questId}`}
                className="text-xl font-black uppercase tracking-[0.1em] text-white transition-colors hover:text-[#00f5d4]"
              >
                {completion.questTitle}
              </Link>
              <p className="mt-3 text-base leading-7 text-[#ced8ff]">
                {completion.note}
              </p>
            </div>
            <span className="border-2 border-[#ffd84d] bg-[#43340d] px-3 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#fff5c2]">
              +{formatXp(completion.xpAwarded)} XP
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span
              className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${difficultyMeta[completion.difficulty].className}`}
            >
              {difficultyMeta[completion.difficulty].label}
            </span>
            <span
              className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${categoryMeta[completion.category].className}`}
            >
              {categoryMeta[completion.category].emoji}{" "}
              {categoryMeta[completion.category].label}
            </span>
            <span
              className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${statusMeta[completion.status].className}`}
            >
              {statusMeta[completion.status].label}
            </span>
            <span className="border-2 border-[#2c3674] bg-[#0d1230] px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-[#eff3ff]">
              {formatDateLabel(completion.submittedAt)}
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}
