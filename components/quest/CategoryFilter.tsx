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
            className="text-[10px] uppercase tracking-[0.3em] text-[var(--accent-red-dark)]"
            style={{ fontFamily: displayFont }}
          >
            Zone Picker
          </p>
          <h2 className="mt-2 text-lg text-[var(--text)]" style={{ fontFamily: displayFont }}>
            Choose the vibe
          </h2>
        </div>
        <p
          className="max-w-[20rem] text-left text-[1rem] leading-7 text-[var(--text-muted)] sm:text-right sm:text-[1.08rem]"
          style={{ fontFamily: bodyFont }}
        >
          Pick the kind of trouble you want the cabinet to deal you.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {categoryOptions.map((option) => {
          const isActive = option.value === value;
          const iconClass =
            option.value === "all" ? "text-[var(--text)]" : categoryMeta[option.value].accentClass;
          const Icon = option.value === "all" ? null : categoryMeta[option.value].icon;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`flex items-center gap-3 border-[4px] px-4 py-3 text-left transition ${
                isActive
                  ? `${option.tone} shadow-[4px_4px_0_0_#000]`
                  : "border-black bg-[var(--surface-2)] text-[var(--text)] hover:bg-[var(--surface-3)]"
              }`}
            >
              <div className={`grid h-10 w-10 place-items-center border-[3px] border-current ${iconClass}`}>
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
                  className="mt-1 block truncate text-[1rem] leading-7 text-[var(--text-muted)] sm:text-[1.08rem]"
                  style={{ fontFamily: bodyFont }}
                >
                  {option.value === "all"
                    ? "Dealer's choice. Let the cabinet surprise you."
                    : `Lean hard into ${option.label.toLowerCase()} energy.`}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
