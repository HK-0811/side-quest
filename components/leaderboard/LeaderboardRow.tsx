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
    <article className="grid gap-4 border-4 border-black bg-[#151a3d] p-5 text-white shadow-[6px_6px_0_0_#020817] md:grid-cols-[72px_1.2fr_0.9fr_0.9fr] md:items-center">
      <div className="grid h-14 w-14 place-items-center border-2 border-black bg-[#202a66] text-lg font-black shadow-[3px_3px_0_0_#000000]">
        #{entry.rank}
      </div>

      <div className="flex min-w-0 items-center gap-4">
        <div className="grid h-14 w-14 place-items-center border-2 border-black bg-[#0f1332] text-3xl shadow-[3px_3px_0_0_#000000]">
          {entry.emoji}
        </div>
        <div className="min-w-0">
          <Link
            href={`/profile/${entry.handle}`}
            className="block truncate text-lg font-black uppercase tracking-[0.12em] text-white transition-colors hover:text-[#00f5d4] [overflow-wrap:anywhere]"
          >
            {entry.handle}
          </Link>
          <p className="mt-2 text-sm text-[#bfd0ff]">{entry.title}</p>
        </div>
      </div>

      <div>
        <p className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]">
          XP Bank
        </p>
        <p className="mt-2 text-2xl font-black text-[#ffd84d]">
          {formatXp(entry.totalXp)}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="border-2 border-[#2c3674] bg-[#0d1230] px-3 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#eff3ff]">
          {entry.verifiedQuests} clears
        </span>
        <span className="border-2 border-[#2c3674] bg-[#0d1230] px-3 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#eff3ff]">
          {entry.streakDays} day streak
        </span>
        <span
          className={`border-2 px-3 py-2 text-xs font-black uppercase tracking-[0.14em] ${categoryMeta[entry.favoriteCategory].className}`}
        >
          {categoryMeta[entry.favoriteCategory].emoji}{" "}
          {categoryMeta[entry.favoriteCategory].label}
        </span>
      </div>
    </article>
  );
}
