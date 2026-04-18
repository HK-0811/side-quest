import type {
  CompletionStatus,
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

const profiles: Record<string, ProfileData> = {
  rocket_ritu: {
    handle: "rocket_ritu",
    emoji: "🚀",
    title: "Stairwell Destroyer",
    rank: 1,
    totalXp: 28420,
    verifiedQuests: 19,
    pendingQuests: 2,
    streakDays: 12,
    legitRate: 86,
    favoriteCategory: "physical",
    bio: "Collects elevation changes, skyline photos, and self-inflicted cardio quests.",
    nextMilestone: "30,000 XP and the city-night legend badge.",
    badges: [
      {
        label: "Night Runner",
        description: "Five verified quests completed after dark.",
      },
      {
        label: "Proof Pack Pro",
        description: "Average of 8+ legit votes across recent runs.",
      },
      {
        label: "Boss Fight Energy",
        description: "Hard quests make up most of this profile's XP.",
      },
    ],
    recentCompletions: [
      {
        id: "cmp_neon_stairs",
        questId: "midnight-stair-sprint",
        questTitle: "Midnight Stair Sprint",
        category: "physical",
        difficulty: "hard",
        xpAwarded: 3200,
        status: "verified",
        submittedAt: "2026-04-18T17:10:00.000Z",
        note: "Destroyed the second lap and still smiled in the photo.",
      },
      {
        id: "cmp_rooftop_loop",
        questId: "rooftop-loop-dare",
        questTitle: "Rooftop Loop Dare",
        category: "adventure",
        difficulty: "hard",
        xpAwarded: 2800,
        status: "verified",
        submittedAt: "2026-04-16T19:00:00.000Z",
        note: "Wind nearly stole the paper checklist.",
      },
      {
        id: "cmp_breakfast_burpees",
        questId: "sunrise-burpee-broadcast",
        questTitle: "Sunrise Burpee Broadcast",
        category: "physical",
        difficulty: "medium",
        xpAwarded: 960,
        status: "pending",
        submittedAt: "2026-04-15T01:50:00.000Z",
        note: "Still waiting on enough legit votes to cash out.",
      },
    ],
  },
  foxmode: {
    handle: "foxmode",
    emoji: "🦊",
    title: "Street Charisma Unit",
    rank: 2,
    totalXp: 25110,
    verifiedQuests: 23,
    pendingQuests: 1,
    streakDays: 9,
    legitRate: 89,
    favoriteCategory: "social",
    bio: "Finds conversation starters in places most people avoid eye contact.",
    nextMilestone: "Unlock the silver megaphone title at 26,000 XP.",
    badges: [
      {
        label: "Cold Open",
        description: "Started ten conversations from zero context.",
      },
      {
        label: "Crowd Favorite",
        description: "Top comment magnet for three weeks running.",
      },
      {
        label: "No Script Needed",
        description: "Completed five social quests without repeat prompts.",
      },
    ],
    recentCompletions: [
      {
        id: "cmp_bus_stop_chat",
        questId: "compliment-stranger-shoes",
        questTitle: "Compliment Stranger Shoes",
        category: "social",
        difficulty: "medium",
        xpAwarded: 870,
        status: "verified",
        submittedAt: "2026-04-18T11:25:00.000Z",
        note: "Pulled coffee recommendations out of a shoe compliment.",
      },
      {
        id: "cmp_station_interview",
        questId: "ask-for-local-secret",
        questTitle: "Ask For A Local Secret",
        category: "social",
        difficulty: "hard",
        xpAwarded: 1900,
        status: "verified",
        submittedAt: "2026-04-14T18:10:00.000Z",
        note: "Got directions to a hidden tea stall.",
      },
    ],
  },
};

function humanizeHandle(handle: string) {
  return handle
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function getProfileData(handle: string): ProfileData {
  const existing = profiles[handle];

  if (existing) {
    return existing;
  }

  return {
    handle,
    emoji: "🧩",
    title: "Unranked Challenger",
    rank: 999,
    totalXp: 0,
    verifiedQuests: 0,
    pendingQuests: 0,
    streakDays: 0,
    legitRate: 0,
    favoriteCategory: "adventure",
    bio: `${humanizeHandle(
      handle,
    )} has not been synced from the real profile API yet.`,
    nextMilestone: "First verified quest unlocks the board.",
    badges: [
      {
        label: "Fresh Save",
        description: "Profile shell is live and waiting for real completions.",
      },
    ],
    recentCompletions: [],
  };
}
