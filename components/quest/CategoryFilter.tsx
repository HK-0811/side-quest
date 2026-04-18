"use client";

import { categoryOptions, type QuestCategoryFilter } from "@/store/filters";

import { bodyFont, categoryMeta, displayFont, pixelPanelClass } from "./questMeta";

export function CategoryFilter({
  value,
  onChange,
}: {
  value: QuestCategoryFilter;
  onChange: (category: QuestCategoryFilter) => void;
}) {
  return (
    <section className={`${pixelPanelClass} p-4`}>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.3em] text-[#8A92C4]"
            style={{ fontFamily: displayFont }}
          >
            Quest Type
          </p>
          <h2 className="mt-2 text-lg text-white" style={{ fontFamily: displayFont }}>
            Narrow the generator
          </h2>
        </div>
        <p
          className="max-w-[20rem] text-left text-[1.1rem] leading-[0.95] text-[#C7CDF5] sm:text-right sm:text-[1.45rem] sm:leading-none"
          style={{ fontFamily: bodyFont }}
        >
          No auth, no sync. Your filters stay on-device for this session only.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {categoryOptions.map((option) => {
          const isActive = option.value === value;
          const iconClass =
            option.value === "all" ? "text-[#DCE1FF]" : categoryMeta[option.value].accentClass;
          const Icon = option.value === "all" ? null : categoryMeta[option.value].icon;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`flex items-center gap-3 border-4 px-4 py-3 text-left transition ${
                isActive
                  ? `${option.tone} bg-[#1B2351] shadow-[4px_4px_0_0_#050816]`
                  : "border-[#2D3675] bg-[#0D1334] text-[#BFC6F8] hover:bg-[#17204A]"
              }`}
            >
              <div className={`grid h-10 w-10 place-items-center border-2 border-current ${iconClass}`}>
                {Icon ? <Icon className="h-5 w-5" /> : <span className="text-xs">ALL</span>}
              </div>
              <div className="min-w-0">
                <span
                  className="block text-[10px] uppercase tracking-[0.25em]"
                  style={{ fontFamily: displayFont }}
                >
                  {option.label}
                </span>
                <span
                  className="mt-1 block truncate text-[1.1rem] leading-[0.95] text-[#DCE1FF] sm:text-[1.35rem] sm:leading-none"
                  style={{ fontFamily: bodyFont }}
                >
                  {option.value === "all" ? "Anything approved in the pool." : `Focus on ${option.label.toLowerCase()} quests.`}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
