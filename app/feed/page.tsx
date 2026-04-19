import Link from "next/link";

import { CompletionCard } from "@/components/feed/CompletionCard";
import { FeedFilters } from "@/components/feed/FeedFilters";
import { getFeedOverview, getFeedSnapshot } from "@/components/feed/mock-feed-data";
import {
  categoryMeta,
  feedCategories,
  feedSortModes,
  type FeedCategoryFilter,
  type FeedSortMode,
} from "@/components/feed/types";

type FeedPageProps = {
  searchParams?: Promise<{
    category?: string | string[];
    sort?: string | string[];
  }>;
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

export default async function FeedPage({ searchParams }: FeedPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const activeCategory = coerceCategory(readQueryValue(resolvedSearchParams?.category));
  const activeSort = coerceSort(readQueryValue(resolvedSearchParams?.sort));
  const completions = await getFeedSnapshot({
    category: activeCategory,
    sort: activeSort,
  });
  const overview = await getFeedOverview();

  return (
    <main className="min-h-screen bg-transparent px-4 py-8 text-[var(--text)] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <section className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="cabinet-panel overflow-hidden p-0">
            <div className="brick-pattern px-6 py-4 text-white">
              <p className="font-display text-[0.6rem] uppercase tracking-[0.26em]">
                Community Wall
              </p>
            </div>
            <div className="p-6">
              <h1 className="max-w-4xl font-display text-3xl leading-tight sm:text-5xl">
                See the proof photos from players who already cleared a quest.
              </h1>
              <p className="mt-4 max-w-2xl text-[1.05rem] leading-7 text-[var(--text-muted)] sm:text-[1.18rem]">
                Each card shows who did the quest, what they posted, and how the community reacted.
                It is the replay room, but kept clean and readable.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="btn-3d btn-secondary px-4 py-3 font-display text-[0.62rem] uppercase tracking-[0.16em]"
                >
                  Back Home
                </Link>
                <Link
                  href="/leaderboard"
                  className="btn-3d btn-primary px-4 py-3 font-display text-[0.62rem] uppercase tracking-[0.16em]"
                >
                  Leaderboard
                </Link>
              </div>
            </div>
          </div>

          <aside className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <div className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Total Posts
              </p>
              <p className="mt-3 font-display text-4xl text-[var(--text)]">
                {formatCount(overview.total)}
              </p>
            </div>
            <div className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Legit Rate
              </p>
              <p className="mt-3 font-display text-4xl text-[var(--accent-red)]">
                {overview.verifiedRate}%
              </p>
            </div>
            <div className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Active Filter
              </p>
              <p
                className={`mt-3 inline-flex w-fit items-center gap-2 border-[3px] px-3 py-2 text-xs font-display uppercase tracking-[0.16em] shadow-[4px_4px_0_0_#000] ${categoryMeta[activeCategory].className}`}
              >
                <span>{categoryMeta[activeCategory].emoji}</span>
                <span>{categoryMeta[activeCategory].label}</span>
              </p>
            </div>
          </aside>
        </section>

        <FeedFilters activeCategory={activeCategory} activeSort={activeSort} />

        <section className="grid gap-4 md:grid-cols-3">
          <div className="cabinet-panel-soft p-5">
            <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
              What You See
            </p>
            <p className="mt-3 text-[1.25rem] leading-7 text-[var(--text)]">
              Fresh clears with photo proof and short player notes.
            </p>
          </div>
          <div className="cabinet-panel-soft p-5">
            <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
              On Screen
            </p>
            <p className="mt-3 text-[1.25rem] leading-7 text-[var(--text)]">
              {formatCount(completions.length)} replays on screen.
            </p>
          </div>
          <div className="cabinet-panel-soft p-5">
            <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
              Community Rule
            </p>
            <p className="mt-3 text-[1.25rem] leading-7 text-[var(--text)]">
              If the proof feels solid, players call it legit.
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-5">
          {completions.length === 0 ? (
            <div className="cabinet-panel-soft p-10 text-center">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Empty Screen
              </p>
              <h2 className="mt-4 font-display text-2xl text-[var(--text)]">
                Nothing has been posted for this filter yet.
              </h2>
              <p className="mt-3 text-[1.05rem] leading-7 text-[var(--text-muted)]">
                Change the filter or upload a proof photo from a new clear.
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
