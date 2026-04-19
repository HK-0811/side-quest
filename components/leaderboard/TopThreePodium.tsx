import Link from "next/link";

import { categoryMeta } from "@/components/feed/types";
import type { LeaderboardEntry } from "@/components/leaderboard/types";

type TopThreePodiumProps = {
  entries: LeaderboardEntry[];
};

const podiumLayout = [
  {
    rank: 2,
    heightClassName: "lg:h-56",
    accent: "bg-[var(--accent-blue)] text-white",
    base: "bg-[var(--surface-2)]",
  },
  {
    rank: 1,
    heightClassName: "lg:h-72",
    accent: "bg-[var(--accent-yellow)] text-black",
    base: "bg-[var(--surface)]",
  },
  {
    rank: 3,
    heightClassName: "lg:h-48",
    accent: "bg-[var(--accent-red)] text-white",
    base: "bg-[var(--surface-3)]",
  },
] as const;

export function TopThreePodium({ entries }: TopThreePodiumProps) {
  const rankMap = new Map(entries.map((entry) => [entry.rank, entry]));

  return (
    <section className="grid gap-4 lg:grid-cols-3 lg:items-end">
      {podiumLayout.map((slot) => {
        const entry = rankMap.get(slot.rank);

        if (!entry) {
          return null;
        }

        return (
          <article
            key={entry.rank}
            className={`cabinet-panel flex flex-col justify-between p-5 text-[var(--text)] ${slot.base} ${slot.heightClassName}`}
          >
            <div>
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Rank #{entry.rank}
              </p>
              <div className="mt-4 flex items-center gap-4">
                <div
                  className={`grid h-16 w-16 place-items-center border-[4px] border-black text-4xl shadow-[4px_4px_0_0_#000000] ${slot.accent}`}
                >
                  {entry.emoji}
                </div>
                <div className="min-w-0">
                  <Link
                    href={`/profile/${entry.handle}`}
                    className="block truncate font-display text-[1rem] uppercase tracking-[0.12em] text-[var(--text)] transition-colors hover:text-[var(--accent-red)] [overflow-wrap:anywhere]"
                  >
                    {entry.handle}
                  </Link>
                  <p className="mt-2 font-body text-[1rem] leading-6 text-[var(--text-muted)]">
                    {entry.title}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              <p className="font-display text-3xl text-[var(--text)]">
                {new Intl.NumberFormat("en-US").format(entry.totalXp)} XP
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="border-[3px] border-black bg-[var(--surface-2)] px-3 py-1 font-display text-[0.58rem] uppercase tracking-[0.14em] text-[var(--text)] shadow-[3px_3px_0_0_#000]">
                  {entry.verifiedQuests} clears
                </span>
                <span
                  className={`border-[3px] px-3 py-1 font-display text-[0.58rem] uppercase tracking-[0.14em] shadow-[3px_3px_0_0_#000] ${categoryMeta[entry.favoriteCategory].className}`}
                >
                  {categoryMeta[entry.favoriteCategory].emoji}{" "}
                  {categoryMeta[entry.favoriteCategory].label}
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
