import Link from "next/link";

import { categoryMeta } from "@/components/feed/types";
import type { LeaderboardEntry } from "@/components/leaderboard/types";

type TopThreePodiumProps = {
  entries: LeaderboardEntry[];
};

const podiumLayout = [
  { rank: 2, heightClassName: "lg:h-56", accent: "border-[#c4d2ff] bg-[#1a2355]" },
  { rank: 1, heightClassName: "lg:h-72", accent: "border-[#ffd84d] bg-[#43340d]" },
  { rank: 3, heightClassName: "lg:h-48", accent: "border-[#ff7a59] bg-[#4b1f19]" },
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
            className={`flex flex-col justify-between border-4 border-black p-5 text-white shadow-[6px_6px_0_0_#020817] ${slot.accent} ${slot.heightClassName}`}
          >
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-white/75">
                Rank #{entry.rank}
              </p>
              <div className="mt-4 flex items-center gap-4">
                <div className="grid h-16 w-16 place-items-center border-2 border-black bg-[#0a0e27] text-4xl shadow-[4px_4px_0_0_#000000]">
                  {entry.emoji}
                </div>
                <div className="min-w-0">
                  <Link
                    href={`/profile/${entry.handle}`}
                    className="block truncate text-xl font-black uppercase tracking-[0.12em] text-white transition-colors hover:text-[#00f5d4] [overflow-wrap:anywhere]"
                  >
                    {entry.handle}
                  </Link>
                  <p className="mt-2 text-sm text-white/80">{entry.title}</p>
                </div>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              <p className="text-3xl font-black">
                {new Intl.NumberFormat("en-US").format(entry.totalXp)} XP
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="border-2 border-black bg-[#0a0e27] px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-white">
                  {entry.verifiedQuests} verified
                </span>
                <span
                  className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${categoryMeta[entry.favoriteCategory].className}`}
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
