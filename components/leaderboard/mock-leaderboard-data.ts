import { createSupabaseServerClient } from "@/lib/supabase";
import type { QuestCategory } from "@/lib/types";

import type { LeaderboardEntry } from "@/components/leaderboard/types";

type CompletionCategoryRow = {
  user_id: string;
  created_at: string;
  quest: {
    category: QuestCategory;
  } | null;
};

function deriveFavoriteCategory(rows: CompletionCategoryRow[]): QuestCategory {
  const counts = new Map<QuestCategory, number>();

  for (const row of rows) {
    const category = row.quest?.category;

    if (!category) {
      continue;
    }

    counts.set(category, (counts.get(category) ?? 0) + 1);
  }

  return (
    [...counts.entries()].sort((left, right) => right[1] - left[1])[0]?.[0] ??
    "adventure"
  );
}

function deriveStreakDays(rows: CompletionCategoryRow[]): number {
  const days = [...new Set(rows.map((row) => row.created_at.slice(0, 10)))].sort().reverse();

  if (days.length === 0) {
    return 0;
  }

  let streak = 0;
  let cursor = new Date(`${days[0]}T00:00:00.000Z`);

  for (const day of days) {
    const current = new Date(`${day}T00:00:00.000Z`);

    if (current.getTime() === cursor.getTime()) {
      streak += 1;
      cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000);
      continue;
    }

    break;
  }

  return streak;
}

function deriveTitle(category: QuestCategory, totalXp: number): string {
  if (totalXp >= 10_000) {
    return {
      adventure: "Route Boss",
      creative: "Cabinet Author",
      mental: "Mind Cartographer",
      physical: "Combo Crusher",
      social: "Crowd Magnet",
    }[category];
  }

  return {
    adventure: "Map Scout",
    creative: "Idea Runner",
    mental: "Puzzle Rookie",
    physical: "Arcade Sprinter",
    social: "Talk Trigger",
  }[category];
}

function deriveSpotlight(category: QuestCategory): string {
  return {
    adventure: "Keeps turning normal routes into fresh maps.",
    creative: "Posts replays that feel hand-made and specific.",
    mental: "Finds weird prompts and makes them readable.",
    physical: "Banks the most obvious proof and the sweatiest clears.",
    social: "Turns awkward little missions into community stories.",
  }[category];
}

export async function getLeaderboard(limit = 100): Promise<LeaderboardEntry[]> {
  const supabase = createSupabaseServerClient();
  const { data: leaderboardRows, error } = await supabase
    .from("leaderboard")
    .select("*")
    .order("total_xp", { ascending: false })
    .range(0, Math.max(0, limit - 1));

  if (error) {
    throw new Error(error.message);
  }

  const rankedRows = leaderboardRows ?? [];
  const userIds = rankedRows.map((row) => row.id).filter((value): value is string => !!value);

  const { data: completionRows, error: completionError } = userIds.length
    ? await supabase
        .from("completions")
        .select("user_id, created_at, quest:quests(category)")
        .in("user_id", userIds)
        .gt("xp_awarded", 0)
        .order("created_at", { ascending: false })
    : { data: [], error: null };

  if (completionError) {
    throw new Error(completionError.message);
  }

  const rowsByUser = new Map<string, CompletionCategoryRow[]>();

  for (const row of (completionRows ?? []) as CompletionCategoryRow[]) {
    const bucket = rowsByUser.get(row.user_id) ?? [];
    bucket.push(row);
    rowsByUser.set(row.user_id, bucket);
  }

  return rankedRows.map((row, index) => {
    const profileRows = row.id ? rowsByUser.get(row.id) ?? [] : [];
    const favoriteCategory = deriveFavoriteCategory(profileRows);

    return {
      rank: row.rank ?? index + 1,
      handle: row.handle ?? `player_${index + 1}`,
      emoji: row.emoji ?? "🎮",
      title: deriveTitle(favoriteCategory, row.total_xp ?? 0),
      totalXp: row.total_xp ?? 0,
      verifiedQuests: row.completed_quests ?? 0,
      streakDays: deriveStreakDays(profileRows),
      favoriteCategory,
      spotlight: deriveSpotlight(favoriteCategory),
    };
  });
}
