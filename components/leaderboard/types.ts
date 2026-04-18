import type { FeedCategory } from "@/components/feed/types";

export type LeaderboardEntry = {
  rank: number;
  handle: string;
  emoji: string;
  title: string;
  totalXp: number;
  verifiedQuests: number;
  streakDays: number;
  favoriteCategory: FeedCategory;
  spotlight: string;
};
