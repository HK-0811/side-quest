import type { ProofVerdict } from "@/lib/types";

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
  proofVerdict: ProofVerdict;
  proofReason?: string | null;
};

export const categoryMeta: Record<
  FeedCategoryFilter,
  { label: string; emoji: string; className: string }
> = {
  all: {
    label: "All Zones",
    emoji: "\u{1F3AE}",
    className: "border-black bg-[var(--accent-blue)] text-white",
  },
  adventure: {
    label: "Adventure",
    emoji: "\u{1F5FA}\u{FE0F}",
    className: "border-black bg-[var(--accent-red)] text-white",
  },
  creative: {
    label: "Creative",
    emoji: "\u{1F3A8}",
    className: "border-black bg-[var(--accent-yellow)] text-black",
  },
  mental: {
    label: "Mental",
    emoji: "\u{1F9E0}",
    className: "border-black bg-[var(--accent-blue)] text-white",
  },
  physical: {
    label: "Physical",
    emoji: "\u{1F4A5}",
    className: "border-black bg-[var(--accent-yellow)] text-black",
  },
  social: {
    label: "Social",
    emoji: "\u{1F3A4}",
    className: "border-black bg-[var(--surface-4)] text-[var(--text)]",
  },
};

export const difficultyMeta: Record<
  QuestDifficulty,
  { label: string; className: string }
> = {
  easy: {
    label: "Easy",
    className: "border-black bg-[var(--surface-3)] text-[var(--text)]",
  },
  medium: {
    label: "Medium",
    className: "border-black bg-[var(--accent-yellow)] text-black",
  },
  hard: {
    label: "Hard",
    className: "border-black bg-[var(--accent-red)] text-white",
  },
};

export const statusMeta: Record<
  CompletionStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "border-black bg-[var(--accent-blue)] text-white",
  },
  verified: {
    label: "Verified",
    className: "border-black bg-[var(--accent-yellow)] text-black",
  },
  rejected: {
    label: "Rejected",
    className: "border-black bg-[var(--accent-red)] text-white",
  },
};

export const proofVerdictMeta: Record<
  ProofVerdict,
  { label: string; className: string }
> = {
  unchecked: {
    label: "Community Review",
    className: "border-black bg-[var(--surface-3)] text-[var(--text)]",
  },
  match: {
    label: "Strong Match",
    className: "border-black bg-[var(--accent-yellow)] text-black",
  },
  unclear: {
    label: "Needs Clearer Proof",
    className: "border-black bg-[var(--surface-4)] text-[var(--text)]",
  },
  mismatch: {
    label: "Weak Match",
    className: "border-black bg-[var(--accent-red)] text-white",
  },
};

export const sortMeta: Record<
  FeedSortMode,
  { label: string; hint: string }
> = {
  newest: {
    label: "Newest",
    hint: "Latest proof photos first.",
  },
  trending: {
    label: "Trending",
    hint: "Most active clears and community chatter.",
  },
  random: {
    label: "Wildcard",
    hint: "Shuffle the wall for a surprise run.",
  },
};
