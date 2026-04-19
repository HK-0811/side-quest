import Link from "next/link";

import { categoryMeta } from "@/components/feed/types";
import { getLeaderboard } from "@/components/leaderboard/mock-leaderboard-data";
import { LeaderboardRow } from "@/components/leaderboard/LeaderboardRow";
import { TopThreePodium } from "@/components/leaderboard/TopThreePodium";

function formatXp(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export default async function LeaderboardPage() {
  const rankings = await getLeaderboard();
  const topPlayers = rankings.slice(0, 3);
  const averageXp =
    rankings.length === 0
      ? 0
      : Math.round(rankings.reduce((total, player) => total + player.totalXp, 0) / rankings.length);
  const topCategory = rankings[0]?.favoriteCategory ?? "adventure";

  return (
    <main className="min-h-screen bg-transparent px-4 py-8 text-[var(--text)] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <section className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="cabinet-panel overflow-hidden p-0">
            <div className="brick-pattern px-6 py-4 text-white">
              <p className="font-display text-[0.6rem] uppercase tracking-[0.28em]">
                Leaderboard
              </p>
            </div>
            <div className="p-6">
              <h1 className="max-w-4xl font-display text-3xl leading-tight sm:text-5xl">
                See who has stacked the most XP and cleared the most quests.
              </h1>
              <p className="mt-4 max-w-2xl text-[1.05rem] leading-7 text-[var(--text-muted)] sm:text-[1.18rem]">
                This is the live standings board for the app. It is simple: more completed quests,
                more XP, higher rank.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="btn-3d btn-secondary px-4 py-3 font-display text-[0.62rem] uppercase tracking-[0.16em]"
                >
                  Back Home
                </Link>
                <Link
                  href="/feed"
                  className="btn-3d btn-primary px-4 py-3 font-display text-[0.62rem] uppercase tracking-[0.16em]"
                >
                  Community Wall
                </Link>
              </div>
            </div>
          </div>

          <aside className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <div className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Players
              </p>
              <p className="mt-3 font-display text-4xl text-[var(--text)]">{rankings.length}</p>
            </div>
            <div className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Average XP
              </p>
              <p className="mt-3 font-display text-4xl text-[var(--accent-red)]">
                {formatXp(averageXp)}
              </p>
            </div>
            <div className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Top Category
              </p>
              <p
                className={`mt-3 inline-flex w-fit items-center gap-2 border-[3px] px-3 py-2 text-xs font-display uppercase tracking-[0.16em] shadow-[4px_4px_0_0_#000] ${categoryMeta[topCategory].className}`}
              >
                <span>{categoryMeta[topCategory].emoji}</span>
                <span>{categoryMeta[topCategory].label}</span>
              </p>
            </div>
          </aside>
        </section>

        <TopThreePodium entries={topPlayers} />

        <section className="cabinet-panel p-5">
          <div className="flex flex-col gap-2">
            <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
              Full Board
            </p>
            <h2 className="font-display text-2xl text-[var(--text)]">Current standings.</h2>
          </div>
          <div className="mt-5 flex flex-col gap-4">
            {rankings.map((entry) => (
              <LeaderboardRow key={`${entry.rank}-${entry.handle}`} entry={entry} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
