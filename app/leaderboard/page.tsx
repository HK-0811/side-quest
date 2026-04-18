import Link from "next/link";

import { categoryMeta } from "@/components/feed/types";
import {
  getLeaderboard,
  leaderboardEntries as previewEntries,
} from "@/components/leaderboard/mock-leaderboard-data";
import { LeaderboardRow } from "@/components/leaderboard/LeaderboardRow";
import { TopThreePodium } from "@/components/leaderboard/TopThreePodium";
import type { LeaderboardEntry } from "@/components/leaderboard/types";
import { createSupabaseServerClient } from "@/lib/supabase";
import type { QuestCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

type VerifiedCompletionRow = {
  user_id: string;
  created_at: string;
  quest: { category: QuestCategory | null } | Array<{ category: QuestCategory | null }> | null;
};

type LeaderboardPageData = {
  rankings: LeaderboardEntry[];
  isPreview: boolean;
};

function formatXp(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function deriveTitle(totalXp: number): string {
  if (totalXp >= 20000) {
    return "Arcade Overlord";
  }

  if (totalXp >= 10000) {
    return "Quest Crusher";
  }

  if (totalXp >= 5000) {
    return "Combo Chaser";
  }

  return "Fresh Challenger";
}

function computeStreakDays(rows: VerifiedCompletionRow[], userId: string): number {
  const uniqueDates = [...new Set(
    rows
      .filter((row) => row.user_id === userId)
      .map((row) => new Date(row.created_at).toISOString().slice(0, 10)),
  )].sort((left, right) => right.localeCompare(left));

  if (uniqueDates.length === 0) {
    return 0;
  }

  let streak = 1;

  for (let index = 0; index < uniqueDates.length - 1; index += 1) {
    const current = new Date(`${uniqueDates[index]}T00:00:00Z`);
    const next = new Date(`${uniqueDates[index + 1]}T00:00:00Z`);
    const diffDays = (current.getTime() - next.getTime()) / 86_400_000;

    if (diffDays === 1) {
      streak += 1;
      continue;
    }

    break;
  }

  return streak;
}

function unwrapCategory(
  relation: VerifiedCompletionRow["quest"],
): QuestCategory | null {
  if (Array.isArray(relation)) {
    return relation[0]?.category ?? null;
  }

  return relation?.category ?? null;
}

function deriveFavoriteCategory(rows: VerifiedCompletionRow[], userId: string): QuestCategory {
  const counts = new Map<QuestCategory, number>();

  for (const row of rows) {
    if (row.user_id !== userId) {
      continue;
    }

    const category = unwrapCategory(row.quest);

    if (!category) {
      continue;
    }

    counts.set(category, (counts.get(category) ?? 0) + 1);
  }

  const winner = [...counts.entries()].sort((left, right) => right[1] - left[1])[0]?.[0];

  return winner ?? "adventure";
}

async function loadLiveLeaderboard(): Promise<LeaderboardPageData> {
  const supabase = createSupabaseServerClient();
  const { data: leaderboardRows, error: leaderboardError } = await supabase
    .from("leaderboard")
    .select("*")
    .order("total_xp", { ascending: false })
    .range(0, 99);

  if (leaderboardError) {
    throw leaderboardError;
  }

  const normalizedRows = (leaderboardRows ?? []).filter(
    (row) => row.id && row.handle && row.emoji && row.total_xp !== null,
  );
  const userIds = normalizedRows.map((row) => row.id as string);

  let verifiedCompletionRows: VerifiedCompletionRow[] = [];

  if (userIds.length > 0) {
    const { data: completionRows, error: completionError } = await supabase
      .from("completions")
      .select("user_id, created_at, quest:quests!completions_quest_id_fkey(category)")
      .eq("status", "verified")
      .in("user_id", userIds);

    if (completionError) {
      throw completionError;
    }

    verifiedCompletionRows = (completionRows ?? []) as VerifiedCompletionRow[];
  }

  const rankings: LeaderboardEntry[] = normalizedRows.map((row, index) => {
    const userId = row.id as string;

    return {
      rank: row.rank ?? index + 1,
      handle: row.handle as string,
      emoji: row.emoji as string,
      title: deriveTitle(row.total_xp ?? 0),
      totalXp: row.total_xp ?? 0,
      verifiedQuests: row.completed_quests ?? 0,
      streakDays: computeStreakDays(verifiedCompletionRows, userId),
      favoriteCategory: deriveFavoriteCategory(verifiedCompletionRows, userId),
      spotlight: "Live leaderboard entry powered by verified quest clears.",
    };
  });

  return {
    rankings,
    isPreview: false,
  };
}

function loadPreviewLeaderboard(): LeaderboardPageData {
  return {
    rankings: getLeaderboard(),
    isPreview: true,
  };
}

export default async function LeaderboardPage() {
  let pageData: LeaderboardPageData;

  try {
    pageData = await loadLiveLeaderboard();
  } catch {
    pageData = loadPreviewLeaderboard();
  }

  const rankings = pageData.rankings;
  const topPlayers = rankings.slice(0, 3);
  const averageXp =
    rankings.length === 0
      ? 0
      : Math.round(rankings.reduce((total, player) => total + player.totalXp, 0) / rankings.length);
  const topCategory = rankings[0]?.favoriteCategory ?? previewEntries[0].favoriteCategory;

  return (
    <main className="min-h-screen bg-[#0a0e27] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        {pageData.isPreview ? (
          <section className="border-4 border-[#ffd84d] bg-[#43340d] p-4 text-[#fff5c2] shadow-[6px_6px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.28em]">Preview Mode</p>
            <p className="mt-2 text-base leading-7">
              The leaderboard view is ready, but Supabase still needs the schema and seed data.
              You&apos;re seeing preview rankings until the `leaderboard` view exists.
            </p>
          </section>
        ) : null}

        <section className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="border-4 border-black bg-[#151a3d] p-6 shadow-[8px_8px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.32em] text-[#ffd84d]">
              Leaderboard
            </p>
            <h1 className="mt-4 text-3xl font-black uppercase tracking-[0.12em] text-white sm:text-5xl">
              XP Hoarders And Chaos Specialists.
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#ced8ff]">
              Verified runs move the board. Pending proof does not. If you want a
              title here, ship something real and let the crowd call it legit.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/feed"
                className="border-2 border-[#00f5d4] bg-[#0c3840] px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-[#ddfffa] shadow-[4px_4px_0_0_#000000]"
              >
                Watch The Feed
              </Link>
              <Link
                href="/submit"
                className="border-2 border-[#ffd84d] bg-[#4b3a0e] px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-[#fff4c2] shadow-[4px_4px_0_0_#000000]"
              >
                Submit A Quest
              </Link>
            </div>
          </div>

          <aside className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Players Tracked
              </p>
              <p className="mt-3 text-4xl font-black text-white">
                {rankings.length}
              </p>
            </div>
            <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Average XP
              </p>
              <p className="mt-3 text-4xl font-black text-[#ffd84d]">
                {formatXp(averageXp)}
              </p>
            </div>
            <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Dominant Zone
              </p>
              <p
                className={`mt-3 inline-flex w-fit items-center gap-2 border-2 px-3 py-2 text-sm font-black uppercase tracking-[0.14em] ${categoryMeta[topCategory].className}`}
              >
                <span>{categoryMeta[topCategory].emoji}</span>
                <span>{categoryMeta[topCategory].label}</span>
              </p>
            </div>
          </aside>
        </section>

        <TopThreePodium entries={topPlayers} />

        <section className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
              Ranked Board
            </p>
            <h2 className="text-2xl font-black uppercase tracking-[0.12em] text-white">
              Current Top Players
            </h2>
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
