import Link from "next/link";

import { categoryMeta } from "@/components/feed/types";
import type { LeaderboardEntry } from "@/components/leaderboard/types";

type LeaderboardRowProps = {
  entry: LeaderboardEntry;
};

function formatXp(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function LeaderboardRow({ entry }: LeaderboardRowProps) {
  return (
    <article className="cabinet-panel grid gap-4 p-5 text-[var(--text)] md:grid-cols-[72px_1.2fr_0.9fr_0.9fr] md:items-center">
      <div className="grid h-14 w-14 place-items-center border-[3px] border-black bg-[var(--accent-red)] font-display text-lg text-white shadow-[3px_3px_0_0_#000000]">
        #{entry.rank}
      </div>

      <div className="flex min-w-0 items-center gap-4">
        <div className="grid h-14 w-14 place-items-center border-[3px] border-black bg-[var(--accent-blue)] text-3xl text-white shadow-[3px_3px_0_0_#000000]">
          {entry.emoji}
        </div>
        <div className="min-w-0">
          <Link
            href={`/profile/${entry.handle}`}
            className="block truncate font-display text-lg uppercase tracking-[0.12em] text-[var(--text)] transition-colors hover:text-[var(--accent-red)] [overflow-wrap:anywhere]"
          >
            {entry.handle}
          </Link>
          <p className="mt-2 text-sm text-[var(--text-muted)]">{entry.title}</p>
        </div>
      </div>

      <div>
        <p className="text-xs font-display uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
          XP Bank
        </p>
        <p className="mt-2 font-display text-2xl text-[var(--accent-red)]">
          {formatXp(entry.totalXp)}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="border-[3px] border-black bg-[var(--surface-2)] px-3 py-2 text-xs font-display uppercase tracking-[0.14em] text-[var(--text)] shadow-[3px_3px_0_0_#000]">
          {entry.verifiedQuests} clears
        </span>
        <span className="border-[3px] border-black bg-[var(--surface-3)] px-3 py-2 text-xs font-display uppercase tracking-[0.14em] text-[var(--text)] shadow-[3px_3px_0_0_#000]">
          {entry.streakDays} day streak
        </span>
        <span
          className={`border-[3px] px-3 py-2 text-xs font-display uppercase tracking-[0.14em] shadow-[3px_3px_0_0_#000] ${categoryMeta[entry.favoriteCategory].className}`}
        >
          {categoryMeta[entry.favoriteCategory].emoji}{" "}
          {categoryMeta[entry.favoriteCategory].label}
        </span>
      </div>
    </article>
  );
}
