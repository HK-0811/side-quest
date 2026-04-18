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
    <section className="border-4 border-black bg-[#151a3d] p-5 text-white shadow-[6px_6px_0_0_#020817]">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
            Sort Broadcast
          </p>
          <div className="flex flex-wrap gap-3">
            {feedSortModes.map((sort) => {
              const isActive = sort === activeSort;

              return (
                <Link
                  key={sort}
                  href={buildFeedHref(activeCategory, sort)}
                  className={`border-2 px-4 py-2 text-sm font-black uppercase tracking-[0.18em] transition-transform hover:-translate-y-0.5 ${
                    isActive
                      ? "border-[#00f5d4] bg-[#082f37] text-[#e4fffb]"
                      : "border-[#34418b] bg-[#1b2150] text-[#d3dbff]"
                  }`}
                >
                  {sortMeta[sort].label}
                </Link>
              );
            })}
          </div>
          <p className="text-sm text-[#c0cbff]">{sortMeta[activeSort].hint}</p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
            Zone Filter
          </p>
          <div className="flex flex-wrap gap-3">
            {feedCategories.map((category) => {
              const isActive = category === activeCategory;
              const meta = categoryMeta[category];

              return (
                <Link
                  key={category}
                  href={buildFeedHref(category, activeSort)}
                  className={`border-2 px-4 py-2 text-sm font-black uppercase tracking-[0.14em] transition-transform hover:-translate-y-0.5 ${meta.className} ${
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
