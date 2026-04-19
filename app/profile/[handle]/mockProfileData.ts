import { notFound } from "next/navigation";

import {
  COMPLETION_FEED_SELECT,
  type RawCompletionFeedRow,
  mapCompletionFeedRow,
} from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase";
import type { CompletionStatus, QuestCategory } from "@/lib/types";

import type {
  FeedCategory,
  QuestDifficulty,
} from "@/components/feed/types";

export type ProfileCompletion = {
  id: string;
  questId: string;
  questTitle: string;
  category: FeedCategory;
  difficulty: QuestDifficulty;
  xpAwarded: number;
  status: CompletionStatus;
  submittedAt: string;
  note: string;
};

export type ProfileBadge = {
  label: string;
  description: string;
};

export type ProfileData = {
  handle: string;
  emoji: string;
  title: string;
  rank: number;
  totalXp: number;
  verifiedQuests: number;
  pendingQuests: number;
  streakDays: number;
  legitRate: number;
  favoriteCategory: FeedCategory;
  bio: string;
  nextMilestone: string;
  badges: ProfileBadge[];
  recentCompletions: ProfileCompletion[];
};

function deriveFavoriteCategory(categories: QuestCategory[]): FeedCategory {
  const counts = new Map<QuestCategory, number>();

  for (const category of categories) {
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }

  return (
    [...counts.entries()].sort((left, right) => right[1] - left[1])[0]?.[0] ??
    "adventure"
  );
}

function deriveStreakDays(dates: string[]): number {
  const days = [...new Set(dates.map((value) => value.slice(0, 10)))].sort().reverse();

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

function deriveTitle(category: FeedCategory, totalXp: number): string {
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

function deriveBadges(
  verifiedQuests: number,
  streakDays: number,
  favoriteCategory: FeedCategory,
): ProfileBadge[] {
  const badges: ProfileBadge[] = [];

  if (verifiedQuests >= 1) {
    badges.push({
      label: "First Clear",
      description: "Posted at least one scored replay to the board.",
    });
  }

  if (streakDays >= 3) {
    badges.push({
      label: "On A Run",
      description: "Stacked proof across multiple consecutive days.",
    });
  }

  badges.push({
    label: `${favoriteCategory[0]!.toUpperCase()}${favoriteCategory.slice(1)} Main`,
    description: `Most of this player card leans toward ${favoriteCategory} missions.`,
  });

  return badges;
}

function deriveBio(handle: string, favoriteCategory: FeedCategory): string {
  return {
    adventure: `${handle} treats normal routes like secret map expansions.`,
    creative: `${handle} keeps turning ordinary moments into little artifacts.`,
    mental: `${handle} plays best when the quest gets weird and specific.`,
    physical: `${handle} likes proof that looks sweaty, direct, and undeniable.`,
    social: `${handle} keeps using strangers and stories as part of the game board.`,
  }[favoriteCategory];
}

function deriveNextMilestone(totalXp: number): string {
  const nextStep = Math.ceil((totalXp + 1_000) / 1_000) * 1_000;
  return `Hit ${new Intl.NumberFormat("en-US").format(nextStep)} XP to sharpen this player card further.`;
}

export async function getProfileData(handle: string): Promise<ProfileData> {
  const supabase = createSupabaseServerClient();
  const { data: user, error: userError } = await supabase
    .from("users")
    .select("*")
    .eq("handle", handle)
    .maybeSingle();

  if (userError) {
    throw new Error(userError.message);
  }

  if (!user) {
    notFound();
  }

  const [{ data: leaderboard, error: leaderboardError }, { data: completionRows, error: completionError }] =
    await Promise.all([
      supabase.from("leaderboard").select("*").eq("id", user.id).maybeSingle(),
      supabase
        .from("completions")
        .select(COMPLETION_FEED_SELECT)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .range(0, 19),
    ]);

  if (leaderboardError) {
    throw new Error(leaderboardError.message);
  }

  if (completionError) {
    throw new Error(completionError.message);
  }

  const completions = ((completionRows ?? []) as RawCompletionFeedRow[]).map((row) =>
    mapCompletionFeedRow(row),
  );
  const favoriteCategory = deriveFavoriteCategory(completions.map((item) => item.quest.category));
  const streakDays = deriveStreakDays(completions.map((item) => item.created_at));
  const totalVotes = completions.reduce((total, item) => total + item.legit_votes + item.sus_votes, 0);
  const totalLegitVotes = completions.reduce((total, item) => total + item.legit_votes, 0);
  const legitRate = totalVotes === 0 ? 0 : Math.round((totalLegitVotes / totalVotes) * 100);
  const verifiedQuests = completions.filter((item) => item.xp_awarded > 0).length;
  const pendingQuests = completions.filter((item) => item.status === "pending").length;

  return {
    handle: user.handle,
    emoji: user.emoji,
    title: deriveTitle(favoriteCategory, leaderboard?.total_xp ?? user.total_xp),
    rank: leaderboard?.rank ?? 999,
    totalXp: leaderboard?.total_xp ?? user.total_xp,
    verifiedQuests,
    pendingQuests,
    streakDays,
    legitRate,
    favoriteCategory,
    bio: deriveBio(user.handle, favoriteCategory),
    nextMilestone: deriveNextMilestone(leaderboard?.total_xp ?? user.total_xp),
    badges: deriveBadges(verifiedQuests, streakDays, favoriteCategory),
    recentCompletions: completions.map((item) => ({
      id: item.id,
      questId: item.quest.id,
      questTitle: item.quest.title,
      category: item.quest.category,
      difficulty: item.quest.difficulty,
      xpAwarded: item.xp_awarded || item.quest.xp_reward,
      status: item.status,
      submittedAt: item.created_at,
      note: item.caption ?? "Replay posted without a caption.",
    })),
  };
}
