export const feedCategories = [
  "all",
  "adventure",
  "creative",
  "mental",
  "physical",
  "social",
] as const;

export const feedSortModes = ["newest", "trending", "random"] as const;

export type FeedCategoryFilter = (typeof feedCategories)[number];
export type FeedCategory = Exclude<FeedCategoryFilter, "all">;
export type FeedSortMode = (typeof feedSortModes)[number];
export type QuestDifficulty = "easy" | "medium" | "hard";
export type CompletionStatus = "pending" | "verified" | "rejected";

export type CompletionCardData = {
  id: string;
  questId: string;
  questTitle: string;
  questDescription: string;
  difficulty: QuestDifficulty;
  category: FeedCategory;
  xpReward: number;
  handle: string;
  emoji: string;
  caption: string;
  submittedAt: string;
  legitVotes: number;
  susVotes: number;
  commentCount: number;
  status: CompletionStatus;
  evidenceLabel: string;
  evidenceTint: string;
  evidenceHighlight: string;
  evidenceUrl?: string | null;
  userVote?: "legit" | "sus" | null;
};

export const categoryMeta: Record<
  FeedCategoryFilter,
  { label: string; emoji: string; className: string }
> = {
  all: {
    label: "All Zones",
    emoji: "🕹️",
    className: "border-[#5b6cff] bg-[#1d2457] text-[#f8f9ff]",
  },
  adventure: {
    label: "Adventure",
    emoji: "🗺️",
    className: "border-[#00f5d4] bg-[#0f3f48] text-[#d9fff8]",
  },
  creative: {
    label: "Creative",
    emoji: "🎨",
    className: "border-[#ff7a59] bg-[#4a1e2b] text-[#fff0eb]",
  },
  mental: {
    label: "Mental",
    emoji: "🧠",
    className: "border-[#7c89ff] bg-[#222a66] text-[#eef0ff]",
  },
  physical: {
    label: "Physical",
    emoji: "💥",
    className: "border-[#ffd84d] bg-[#4d3a12] text-[#fff9dc]",
  },
  social: {
    label: "Social",
    emoji: "🎤",
    className: "border-[#ff4fd8] bg-[#4d1843] text-[#fff0fb]",
  },
};

export const difficultyMeta: Record<
  QuestDifficulty,
  { label: string; className: string }
> = {
  easy: {
    label: "Easy",
    className: "border-[#44ff8b] bg-[#113724] text-[#d9ffe7]",
  },
  medium: {
    label: "Medium",
    className: "border-[#ffd84d] bg-[#4a390f] text-[#fff9dd]",
  },
  hard: {
    label: "Hard",
    className: "border-[#ff627a] bg-[#4d1823] text-[#ffe7eb]",
  },
};

export const statusMeta: Record<
  CompletionStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "border-[#00f5d4] bg-[#10363d] text-[#dbfffb]",
  },
  verified: {
    label: "Verified",
    className: "border-[#44ff8b] bg-[#113724] text-[#d9ffe7]",
  },
  rejected: {
    label: "Rejected",
    className: "border-[#ff627a] bg-[#4d1823] text-[#ffe7eb]",
  },
};

export const sortMeta: Record<
  FeedSortMode,
  { label: string; hint: string }
> = {
  newest: {
    label: "Newest",
    hint: "Fresh proof drops first.",
  },
  trending: {
    label: "Trending",
    hint: "Most discussion and legit heat.",
  },
  random: {
    label: "Wildcard",
    hint: "A noisy mix weighted toward big XP.",
  },
};
