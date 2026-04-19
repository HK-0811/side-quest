"use client";

import { difficultyOptions, type QuestDifficultyFilter } from "@/store/filters";

import { bodyFont, displayFont, pixelPanelClass } from "./questMeta";

const difficultyFlavor: Record<QuestDifficultyFilter, string> = {
  all: "Dealer's choice.",
  easy: "Loose warm-up energy.",
  medium: "Some spice, still survivable.",
  hard: "Full send. Make it memorable.",
};

export function DifficultyFilter({
  value,
  onChange,
}: {
  value: QuestDifficultyFilter;
  onChange: (difficulty: QuestDifficultyFilter) => void;
}) {
  return (
    <section className={`${pixelPanelClass} p-4`}>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.3em] text-[var(--accent-red-dark)]"
            style={{ fontFamily: displayFont }}
          >
            Heat Dial
          </p>
          <h2 className="mt-2 text-lg text-[var(--text)]" style={{ fontFamily: displayFont }}>
            Set the danger
          </h2>
        </div>
        <p
          className="max-w-[18rem] text-left text-[1rem] leading-7 text-[var(--text-muted)] sm:text-right sm:text-[1.08rem]"
          style={{ fontFamily: bodyFont }}
        >
          Slide from calm to absurdly committed.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {difficultyOptions.map((option) => {
          const isActive = option.value === value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`border-[4px] px-4 py-3 text-left transition ${
                isActive
                  ? `${option.tone} shadow-[4px_4px_0_0_#000]`
                  : "border-black bg-[var(--surface-2)] text-[var(--text)] hover:bg-[var(--surface-3)]"
              }`}
            >
              <span
                className="block text-[10px] uppercase tracking-[0.25em]"
                style={{ fontFamily: displayFont }}
              >
                {option.label}
              </span>
              <span
                className="mt-2 block text-[1rem] leading-7 text-[var(--text-muted)] sm:text-[1.08rem]"
                style={{ fontFamily: bodyFont }}
              >
                {difficultyFlavor[option.value]}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
