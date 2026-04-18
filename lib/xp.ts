import type { CompletionStatus, DifficultyLevel, QuestStatus } from "@/lib/types";

export const XP_RANGES: Record<DifficultyLevel, { min: number; max: number }> = {
  easy: { min: 10, max: 500 },
  medium: { min: 500, max: 2_000 },
  hard: { min: 2_000, max: 10_000 },
};

export function getXpBoundsForDifficulty(difficulty: DifficultyLevel) {
  return XP_RANGES[difficulty];
}

export function isXpRewardWithinDifficultyRange(
  difficulty: DifficultyLevel,
  xpReward: number,
): boolean {
  const { min, max } = getXpBoundsForDifficulty(difficulty);

  return xpReward >= min && xpReward <= max;
}

export function clampXpReward(difficulty: DifficultyLevel, xpReward: number): number {
  const { min, max } = getXpBoundsForDifficulty(difficulty);

  return Math.min(Math.max(xpReward, min), max);
}

export function generateSuggestedXp(difficulty: DifficultyLevel, seed = Math.random()): number {
  const { min, max } = getXpBoundsForDifficulty(difficulty);
  const normalizedSeed = Math.min(Math.max(seed, 0), 1);

  return Math.round(min + (max - min) * normalizedSeed);
}

export function deriveCompletionStatus(
  legitVotes: number,
  susVotes: number,
): CompletionStatus {
  const totalVotes = legitVotes + susVotes;

  if (legitVotes >= 5 && totalVotes > 0 && legitVotes / totalVotes >= 0.7) {
    return "verified";
  }

  if (totalVotes >= 10 && susVotes > legitVotes) {
    return "rejected";
  }

  return "pending";
}

export function deriveQuestStatus(currentStatus: QuestStatus, upvotes: number): QuestStatus {
  if (currentStatus === "pending" && upvotes >= 10) {
    return "approved";
  }

  return currentStatus;
}
