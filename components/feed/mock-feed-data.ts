import { COMPLETION_FEED_SELECT, type RawCompletionFeedRow, mapCompletionFeedRow } from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase";

import type {
  CompletionCardData,
  FeedCategoryFilter,
  FeedSortMode,
} from "@/components/feed/types";

const categoryVisuals = {
  adventure: { tint: "#e52521", highlight: "#ffdad5" },
  creative: { tint: "#fcd400", highlight: "#fff8f7" },
  mental: { tint: "#3673d9", highlight: "#fff0ee" },
  physical: { tint: "#705d00", highlight: "#fcd400" },
  social: { tint: "#fddbd6", highlight: "#fff8f7" },
} as const;

function toCompletionCardData(row: RawCompletionFeedRow): CompletionCardData {
  const item = mapCompletionFeedRow(row);
  const visuals = categoryVisuals[item.quest.category];

  return {
    id: item.id,
    questId: item.quest.id,
    questTitle: item.quest.title,
    questDescription: item.quest.description,
    difficulty: item.quest.difficulty,
    category: item.quest.category,
    xpReward: item.quest.xp_reward,
    handle: item.user.handle,
    emoji: item.user.emoji,
    caption: item.caption ?? "Replay posted without a caption.",
    submittedAt: item.created_at,
    legitVotes: item.legit_votes,
    susVotes: item.sus_votes,
    commentCount: item.comments_count,
    status: item.status,
    evidenceLabel:
      item.evidence_urls.length > 1
        ? `${item.evidence_urls.length} uploaded proof photos`
        : "Uploaded proof photo",
    evidenceTint: visuals.tint,
    evidenceHighlight: visuals.highlight,
    evidenceUrl: item.evidence_urls[0] ?? null,
    userVote: item.user_vote ?? null,
    proofVerdict: item.proof_verdict,
    proofReason: item.proof_reason,
  };
}

type FeedSnapshotOptions = {
  category: FeedCategoryFilter;
  sort: FeedSortMode;
};

export async function getFeedSnapshot({
  category,
  sort,
}: FeedSnapshotOptions): Promise<CompletionCardData[]> {
  const supabase = createSupabaseServerClient();

  let questIdsForCategory: string[] | null = null;

  if (category !== "all") {
    const { data: questRows, error: questError } = await supabase
      .from("quests")
      .select("id")
      .eq("category", category);

    if (questError) {
      throw new Error(questError.message);
    }

    questIdsForCategory = (questRows ?? []).map((row) => row.id);

    if (questIdsForCategory.length === 0) {
      return [];
    }
  }

  let builder = supabase
    .from("completions")
    .select(COMPLETION_FEED_SELECT)
    .order("created_at", { ascending: false })
    .range(0, sort === "random" ? 59 : 19);

  if (questIdsForCategory) {
    builder = builder.in("quest_id", questIdsForCategory);
  }

  if (sort === "trending") {
    builder = builder.order("legit_votes", { ascending: false }).order("created_at", { ascending: false });
  }

  const { data, error } = await builder;

  if (error) {
    throw new Error(error.message);
  }

  let cards = ((data ?? []) as RawCompletionFeedRow[]).map(toCompletionCardData);

  if (sort === "random") {
    cards = [...cards]
      .sort(() => Math.random() - 0.5)
      .slice(0, 20);
  }

  return cards;
}

export async function getFeedOverview() {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("completions")
    .select(COMPLETION_FEED_SELECT)
    .order("created_at", { ascending: false })
    .range(0, 99);

  if (error) {
    throw new Error(error.message);
  }

  const cards = ((data ?? []) as RawCompletionFeedRow[]).map(toCompletionCardData);
  const verified = cards.filter((item) => item.status === "verified");
  const hotRun = [...cards]
    .sort(
      (left, right) =>
        right.legitVotes + right.commentCount - left.legitVotes - left.commentCount,
    )
    .slice(0, 2);

  return {
    total: cards.length,
    verifiedRate: cards.length === 0 ? 0 : Math.round((verified.length / cards.length) * 100),
    hotRun,
  };
}
