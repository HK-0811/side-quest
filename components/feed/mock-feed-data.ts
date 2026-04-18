import type {
  CompletionCardData,
  FeedCategoryFilter,
  FeedSortMode,
} from "@/components/feed/types";

export const mockCompletions: CompletionCardData[] = [
  {
    id: "cmp_neon_stairs",
    questId: "midnight-stair-sprint",
    questTitle: "Midnight Stair Sprint",
    questDescription:
      "Find the tallest public staircase nearby and climb it twice without touching your phone.",
    difficulty: "hard",
    category: "physical",
    xpReward: 3200,
    handle: "rocket_ritu",
    emoji: "🚀",
    caption:
      "Legs are ash but the skyline at the top was worth the pain penalty.",
    submittedAt: "2026-04-18T17:10:00.000Z",
    legitVotes: 14,
    susVotes: 2,
    commentCount: 7,
    status: "verified",
    evidenceLabel: "Neon staircase selfie with city lights",
    evidenceTint: "#12264d",
    evidenceHighlight: "#2ee6ff",
  },
  {
    id: "cmp_library_poem",
    questId: "pocket-library-poem",
    questTitle: "Pocket Library Poem",
    questDescription:
      "Write a four-line poem inspired by the first random book cover you see in a library.",
    difficulty: "easy",
    category: "creative",
    xpReward: 180,
    handle: "inkbyte",
    emoji: "🖋️",
    caption:
      "Found a brutalist architecture book and somehow ended up writing about rain.",
    submittedAt: "2026-04-18T14:35:00.000Z",
    legitVotes: 8,
    susVotes: 1,
    commentCount: 5,
    status: "verified",
    evidenceLabel: "Notebook page beside library stack",
    evidenceTint: "#4b1d29",
    evidenceHighlight: "#ff7a59",
  },
  {
    id: "cmp_bus_stop_chat",
    questId: "compliment-stranger-shoes",
    questTitle: "Compliment Stranger Shoes",
    questDescription:
      "Start a short, kind conversation with a stranger by complimenting their shoes.",
    difficulty: "medium",
    category: "social",
    xpReward: 870,
    handle: "foxmode",
    emoji: "🦊",
    caption:
      "Talked to a guy in fluorescent runners and got coffee recommendations in return.",
    submittedAt: "2026-04-18T11:25:00.000Z",
    legitVotes: 6,
    susVotes: 0,
    commentCount: 12,
    status: "verified",
    evidenceLabel: "Street photo with bright shoes in frame",
    evidenceTint: "#35184d",
    evidenceHighlight: "#ff4fd8",
  },
  {
    id: "cmp_map_doodle",
    questId: "map-your-mood",
    questTitle: "Map Your Mood",
    questDescription:
      "Sketch your current mood as a fake city map with districts and landmarks.",
    difficulty: "easy",
    category: "mental",
    xpReward: 240,
    handle: "glitch_guru",
    emoji: "👾",
    caption:
      "My brain apparently contains a district named Deadline Canyon and one calm lake.",
    submittedAt: "2026-04-17T20:05:00.000Z",
    legitVotes: 4,
    susVotes: 0,
    commentCount: 3,
    status: "pending",
    evidenceLabel: "Hand-drawn map with labeled districts",
    evidenceTint: "#17285b",
    evidenceHighlight: "#7c89ff",
  },
  {
    id: "cmp_park_route",
    questId: "random-park-route",
    questTitle: "Random Park Route",
    questDescription:
      "Let a coin flip decide every turn during a fifteen-minute walk through a park.",
    difficulty: "medium",
    category: "adventure",
    xpReward: 1120,
    handle: "mossboss",
    emoji: "🌿",
    caption:
      "Ended up at a tiny pond I have somehow ignored for two years.",
    submittedAt: "2026-04-17T08:45:00.000Z",
    legitVotes: 10,
    susVotes: 1,
    commentCount: 4,
    status: "verified",
    evidenceLabel: "Park path photo with hand-drawn arrows",
    evidenceTint: "#123645",
    evidenceHighlight: "#00f5d4",
  },
  {
    id: "cmp_train_math",
    questId: "train-window-equations",
    questTitle: "Train Window Equations",
    questDescription:
      "Invent math equations from shapes you spot outside a moving train or bus window.",
    difficulty: "hard",
    category: "mental",
    xpReward: 2600,
    handle: "solar_sid",
    emoji: "☀️",
    caption:
      "The billboard triangles turned into a geometry boss fight almost immediately.",
    submittedAt: "2026-04-16T15:20:00.000Z",
    legitVotes: 3,
    susVotes: 5,
    commentCount: 8,
    status: "rejected",
    evidenceLabel: "Transit window with marker equations",
    evidenceTint: "#1d254f",
    evidenceHighlight: "#ffd84d",
  },
];

type FeedSnapshotOptions = {
  category: FeedCategoryFilter;
  sort: FeedSortMode;
};

export function getFeedSnapshot({
  category,
  sort,
}: FeedSnapshotOptions): CompletionCardData[] {
  const filtered =
    category === "all"
      ? mockCompletions
      : mockCompletions.filter((item) => item.category === category);

  return [...filtered].sort((left, right) => {
    if (sort === "newest") {
      return (
        new Date(right.submittedAt).getTime() -
        new Date(left.submittedAt).getTime()
      );
    }

    if (sort === "trending") {
      const rightScore =
        right.legitVotes * 3 + right.commentCount * 2 - right.susVotes;
      const leftScore =
        left.legitVotes * 3 + left.commentCount * 2 - left.susVotes;

      return rightScore - leftScore;
    }

    return (
      right.xpReward +
      right.commentCount * 40 +
      right.legitVotes * 20 -
      (left.xpReward + left.commentCount * 40 + left.legitVotes * 20)
    );
  });
}

export function getFeedOverview() {
  const total = mockCompletions.length;
  const verified = mockCompletions.filter((item) => item.status === "verified");
  const hotRun = [...mockCompletions]
    .sort(
      (left, right) =>
        right.legitVotes + right.commentCount - (left.legitVotes + left.commentCount),
    )
    .slice(0, 2);

  return {
    total,
    verifiedRate:
      total === 0 ? 0 : Math.round((verified.length / total) * 100),
    hotRun,
  };
}
