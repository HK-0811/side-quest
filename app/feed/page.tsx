import Link from "next/link";

import { CompletionCard } from "@/components/feed/CompletionCard";
import { FeedFilters } from "@/components/feed/FeedFilters";
import { getFeedOverview, getFeedSnapshot } from "@/components/feed/mock-feed-data";
import {
  categoryMeta,
  feedCategories,
  feedSortModes,
  type CompletionCardData,
  type FeedCategory,
  type FeedCategoryFilter,
  type FeedSortMode,
} from "@/components/feed/types";
import {
  COMPLETION_FEED_SELECT,
  type RawCompletionFeedRow,
  mapCompletionFeedRow,
} from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase";
import type { CompletionFeedItem } from "@/lib/types";

export const dynamic = "force-dynamic";

type FeedPageProps = {
  searchParams?: Promise<{
    category?: string | string[];
    sort?: string | string[];
  }>;
};

type FeedOverview = ReturnType<typeof getFeedOverview>;

type FeedPageData = {
  completions: CompletionCardData[];
  overview: FeedOverview;
  isPreview: boolean;
};

const evidencePalette: Record<FeedCategory, { tint: string; highlight: string }> = {
  adventure: { tint: "#123645", highlight: "#00f5d4" },
  creative: { tint: "#4b1d29", highlight: "#ff7a59" },
  mental: { tint: "#17285b", highlight: "#7c89ff" },
  physical: { tint: "#12264d", highlight: "#ffd84d" },
  social: { tint: "#35184d", highlight: "#ff4fd8" },
};

function readQueryValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function coerceCategory(value?: string): FeedCategoryFilter {
  if (value && feedCategories.includes(value as FeedCategoryFilter)) {
    return value as FeedCategoryFilter;
  }

  return "all";
}

function coerceSort(value?: string): FeedSortMode {
  if (value && feedSortModes.includes(value as FeedSortMode)) {
    return value as FeedSortMode;
  }

  return "newest";
}

function formatCount(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function toCompletionCardData(item: CompletionFeedItem): CompletionCardData {
  const palette = evidencePalette[item.quest.category];
  const evidenceUrl = item.evidence_urls[0] ?? null;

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
    caption: item.caption ?? "No caption. Just proof.",
    submittedAt: item.created_at,
    legitVotes: item.legit_votes,
    susVotes: item.sus_votes,
    commentCount: item.comments_count,
    status: item.status,
    evidenceLabel: evidenceUrl ? "Uploaded proof image" : "Proof image pending",
    evidenceTint: palette.tint,
    evidenceHighlight: palette.highlight,
    evidenceUrl,
    userVote: item.user_vote,
  };
}

function sortCards(cards: CompletionCardData[], sort: FeedSortMode) {
  const cloned = [...cards];

  if (sort === "random") {
    return cloned.sort(() => Math.random() - 0.5);
  }

  if (sort === "trending") {
    return cloned.sort((left, right) => {
      const rightScore = right.legitVotes * 3 + right.commentCount * 2 - right.susVotes;
      const leftScore = left.legitVotes * 3 + left.commentCount * 2 - left.susVotes;

      return rightScore - leftScore;
    });
  }

  return cloned.sort(
    (left, right) =>
      new Date(right.submittedAt).getTime() - new Date(left.submittedAt).getTime(),
  );
}

async function loadLiveFeed(
  activeCategory: FeedCategoryFilter,
  activeSort: FeedSortMode,
): Promise<FeedPageData> {
  const supabase = createSupabaseServerClient();
  let questIdsForCategory: string[] | null = null;

  if (activeCategory !== "all") {
    const { data: questRows, error: questFilterError } = await supabase
      .from("quests")
      .select("id")
      .eq("category", activeCategory);

    if (questFilterError) {
      throw questFilterError;
    }

    questIdsForCategory = (questRows ?? []).map((row) => row.id);
  }

  if (questIdsForCategory && questIdsForCategory.length === 0) {
    return {
      completions: [],
      overview: { total: 0, verifiedRate: 0, hotRun: [] },
      isPreview: false,
    };
  }

  let builder = supabase
    .from("completions")
    .select(COMPLETION_FEED_SELECT)
    .order("created_at", { ascending: false })
    .limit(24);

  if (questIdsForCategory) {
    builder = builder.in("quest_id", questIdsForCategory);
  }

  const { data, error } = await builder;

  if (error) {
    throw error;
  }

  let totalCountQuery = supabase.from("completions").select("id", { count: "exact", head: true });
  let verifiedCountQuery = supabase
    .from("completions")
    .select("id", { count: "exact", head: true })
    .eq("status", "verified");

  if (questIdsForCategory) {
    totalCountQuery = totalCountQuery.in("quest_id", questIdsForCategory);
    verifiedCountQuery = verifiedCountQuery.in("quest_id", questIdsForCategory);
  }

  const [{ count: totalCount, error: totalError }, { count: verifiedCount, error: verifiedError }] =
    await Promise.all([totalCountQuery, verifiedCountQuery]);

  if (totalError) {
    throw totalError;
  }

  if (verifiedError) {
    throw verifiedError;
  }

  const cards = sortCards(
    ((data ?? []) as RawCompletionFeedRow[]).map((row) => toCompletionCardData(mapCompletionFeedRow(row))),
    activeSort,
  );

  const hotRun = [...cards]
    .sort(
      (left, right) =>
        right.legitVotes + right.commentCount - (left.legitVotes + left.commentCount),
    )
    .slice(0, 2);

  return {
    completions: cards,
    overview: {
      total: totalCount ?? cards.length,
      verifiedRate:
        !totalCount || totalCount === 0
          ? 0
          : Math.round(((verifiedCount ?? 0) / totalCount) * 100),
      hotRun,
    },
    isPreview: false,
  };
}

function loadPreviewFeed(
  activeCategory: FeedCategoryFilter,
  activeSort: FeedSortMode,
): FeedPageData {
  return {
    completions: getFeedSnapshot({
      category: activeCategory,
      sort: activeSort,
    }),
    overview: getFeedOverview(),
    isPreview: true,
  };
}

export default async function FeedPage({ searchParams }: FeedPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const activeCategory = coerceCategory(readQueryValue(resolvedSearchParams?.category));
  const activeSort = coerceSort(readQueryValue(resolvedSearchParams?.sort));

  let pageData: FeedPageData;

  try {
    pageData = await loadLiveFeed(activeCategory, activeSort);
  } catch {
    pageData = loadPreviewFeed(activeCategory, activeSort);
  }

  const { completions, overview, isPreview } = pageData;

  return (
    <main className="min-h-screen bg-[#0a0e27] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        {isPreview ? (
          <section className="border-4 border-[#ffd84d] bg-[#43340d] p-4 text-[#fff5c2] shadow-[6px_6px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.28em]">Preview Mode</p>
            <p className="mt-2 text-base leading-7">
              Supabase is connected, but the project still needs `001_init.sql` and `002_seed.sql`.
              This feed is rendering from local preview data until the schema exists.
            </p>
          </section>
        ) : null}

        <section className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="border-4 border-black bg-[#151a3d] p-6 shadow-[8px_8px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.32em] text-[#00f5d4]">
              Community Feed
            </p>
            <h1 className="mt-4 text-3xl font-black uppercase tracking-[0.12em] text-white sm:text-5xl">
              Legit Runs, Loud Receipts.
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#ced8ff]">
              Scan what the guild actually finished, crowd-check the photo proof,
              and steal a little courage for your own next run.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/submit"
                className="border-2 border-[#ffd84d] bg-[#4b3a0e] px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-[#fff4c2] shadow-[4px_4px_0_0_#000000]"
              >
                Submit New Quest
              </Link>
              <Link
                href="/leaderboard"
                className="border-2 border-[#00f5d4] bg-[#0c3840] px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-[#ddfffa] shadow-[4px_4px_0_0_#000000]"
              >
                See Top Players
              </Link>
            </div>
          </div>

          <aside className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Total Drops
              </p>
              <p className="mt-3 text-4xl font-black text-white">
                {formatCount(overview.total)}
              </p>
            </div>
            <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Verified Rate
              </p>
              <p className="mt-3 text-4xl font-black text-[#44ff8b]">
                {overview.verifiedRate}%
              </p>
            </div>
            <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Hot Right Now
              </p>
              <div className="mt-3 space-y-3">
                {overview.hotRun.map((item) => (
                  <Link
                    key={item.id}
                    href={`/quest/${item.questId}`}
                    className="block border-2 border-[#2c3674] bg-[#0d1230] p-3 text-sm text-[#d9e2ff] transition-transform hover:-translate-y-0.5"
                  >
                    <div className="font-black uppercase tracking-[0.12em] text-white">
                      {item.questTitle}
                    </div>
                    <div className="mt-2 text-[#b8c5ff]">
                      {item.legitVotes} legit • {item.commentCount} comments
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </section>

        <FeedFilters activeCategory={activeCategory} activeSort={activeSort} />

        <section className="grid gap-4 md:grid-cols-3">
          <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
              Live Filter
            </p>
            <p className="mt-3 text-lg font-black uppercase tracking-[0.12em] text-white">
              {categoryMeta[activeCategory].emoji} {categoryMeta[activeCategory].label}
            </p>
          </div>
          <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
              Visible Cards
            </p>
            <p className="mt-3 text-lg font-black uppercase tracking-[0.12em] text-white">
              {formatCount(completions.length)} active broadcasts
            </p>
          </div>
          <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
              Crowd Rule
            </p>
            <p className="mt-3 text-lg font-black uppercase tracking-[0.12em] text-white">
              5 legit votes unlock the XP vault.
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-5">
          {completions.length === 0 ? (
            <div className="border-4 border-dashed border-[#34418b] bg-[#10163a] p-10 text-center shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Empty Channel
              </p>
              <h2 className="mt-4 text-2xl font-black uppercase tracking-[0.1em] text-white">
                No proof packets in this zone yet.
              </h2>
              <p className="mt-3 text-lg text-[#c9d4ff]">
                Switch the zone filter or be the first one to post a run.
              </p>
            </div>
          ) : (
            completions.map((completion) => (
              <CompletionCard key={completion.id} completion={completion} />
            ))
          )}
        </section>
      </div>
    </main>
  );
}
