import Link from "next/link";

import {
  categoryMeta,
  feedCategories,
  feedSortModes,
  sortMeta,
  type FeedCategoryFilter,
  type FeedSortMode,
} from "@/components/feed/types";

type FeedFiltersProps = {
  activeCategory: FeedCategoryFilter;
  activeSort: FeedSortMode;
};

function buildFeedHref(category: FeedCategoryFilter, sort: FeedSortMode) {
  const params = new URLSearchParams();
  params.set("category", category);
  params.set("sort", sort);

  return `/feed?${params.toString()}`;
}

export function FeedFilters({
  activeCategory,
  activeSort,
}: FeedFiltersProps) {
  return (
    <section className="cabinet-panel p-5 text-[var(--text)]">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
            Sort
          </p>
          <div className="flex flex-wrap gap-3">
            {feedSortModes.map((sort) => {
              const isActive = sort === activeSort;

              return (
                <Link
                  key={sort}
                  href={buildFeedHref(activeCategory, sort)}
                  className={`border-[3px] px-4 py-2 text-sm font-display uppercase tracking-[0.18em] transition-transform hover:-translate-y-0.5 ${
                    isActive
                      ? "border-black bg-[var(--accent-red)] text-white shadow-[4px_4px_0_0_#000]"
                      : "border-black bg-[var(--surface-2)] text-[var(--text)]"
                  }`}
                >
                  {sortMeta[sort].label}
                </Link>
              );
            })}
          </div>
          <p className="text-[1rem] leading-7 text-[var(--text-muted)]">{sortMeta[activeSort].hint}</p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
            Category
          </p>
          <div className="flex flex-wrap gap-3">
            {feedCategories.map((category) => {
              const isActive = category === activeCategory;
              const meta = categoryMeta[category];

              return (
                <Link
                  key={category}
                  href={buildFeedHref(category, activeSort)}
                  className={`border-[3px] px-4 py-2 text-sm font-display uppercase tracking-[0.14em] transition-transform hover:-translate-y-0.5 ${meta.className} ${
                    isActive ? "shadow-[4px_4px_0_0_#000000]" : ""
                  }`}
                >
                  <span className="mr-2">{meta.emoji}</span>
                  {meta.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
