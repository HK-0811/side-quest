import type { FeedCategory, QuestDifficulty } from "@/components/feed/types";

export type QuestDetail = {
  id: string;
  title: string;
  description: string;
  difficulty: QuestDifficulty;
  category: FeedCategory;
  xpReward: number;
  rules: string[];
  proofIdeas: string[];
  status: "approved" | "pending";
  submitter: {
    handle: string;
    emoji: string;
  };
  timeEstimate: string;
  completions: number;
  legitRate: number;
  rumor: string;
};

const knownQuests: Record<string, QuestDetail> = {
  "midnight-stair-sprint": {
    id: "midnight-stair-sprint",
    title: "Midnight Stair Sprint",
    description:
      "Find a public staircase after dark, climb it twice, and stay off your phone the entire run.",
    difficulty: "hard",
    category: "physical",
    xpReward: 3200,
    rules: [
      "The run has to happen in one continuous attempt.",
      "You cannot pause music, texting, or maps once you start moving.",
      "Top-of-stairs proof must show both your face and the surrounding location.",
    ],
    proofIdeas: [
      "A sweaty top-platform selfie with visible stairs behind you.",
      "One wide photo showing the staircase entry or city context.",
      "Caption with your split time and what nearly broke you.",
    ],
    status: "approved",
    submitter: {
      handle: "rocket_ritu",
      emoji: "🚀",
    },
    timeEstimate: "20-30 min",
    completions: 31,
    legitRate: 86,
    rumor: "Most players underestimate how brutal the second climb feels.",
  },
  "map-your-mood": {
    id: "map-your-mood",
    title: "Map Your Mood",
    description:
      "Draw your current mood as a city map with zones, hazards, and one safe place.",
    difficulty: "easy",
    category: "mental",
    xpReward: 240,
    rules: [
      "The map must be hand-drawn or drawn in a single sitting on tablet.",
      "Include at least three named districts and one route between them.",
      "Add a legend so strangers can decode your brain-cartography.",
    ],
    proofIdeas: [
      "Photo of the final map in daylight or on a desk.",
      "Close-up of one labeled district that tells the story.",
      "Caption explaining why the safe place ended up where it did.",
    ],
    status: "approved",
    submitter: {
      handle: "glitch_guru",
      emoji: "👾",
    },
    timeEstimate: "10-15 min",
    completions: 12,
    legitRate: 92,
    rumor: "The best submissions tend to feel weirdly honest and funny.",
  },
};

function humanizeId(id: string) {
  return id
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function getQuestDetail(id: string): QuestDetail {
  const existing = knownQuests[id];

  if (existing) {
    return existing;
  }

  return {
    id,
    title: humanizeId(id),
    description:
      "A locally staged quest detail page. Plug a real quest record into this shape and the route will render it without structural changes.",
    difficulty: "medium",
    category: "adventure",
    xpReward: 900,
    rules: [
      "Complete the prompt in one outing.",
      "Leave a visible proof clue in the final photo.",
      "Write one line about what went sideways.",
    ],
    proofIdeas: [
      "Wide establishing shot with the environment.",
      "Close-up proof shot with the result.",
      "Short caption describing the best moment.",
    ],
    status: "pending",
    submitter: {
      handle: "sidequest_ops",
      emoji: "🛠️",
    },
    timeEstimate: "15-25 min",
    completions: 0,
    legitRate: 0,
    rumor:
      "Freshly generated record: this is where the real quest API response can slot in.",
  };
}
