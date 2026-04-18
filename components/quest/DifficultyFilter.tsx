"use client";

import { difficultyOptions, type QuestDifficultyFilter } from "@/store/filters";

import { bodyFont, displayFont, pixelPanelClass } from "./questMeta";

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
            className="text-[10px] uppercase tracking-[0.3em] text-[#8A92C4]"
            style={{ fontFamily: displayFont }}
          >
            Difficulty Gate
          </p>
          <h2 className="mt-2 text-lg text-white" style={{ fontFamily: displayFont }}>
            Pick your pain level
          </h2>
        </div>
        <p className="max-w-[18rem] text-left text-[1.1rem] leading-[0.95] text-[#C7CDF5] sm:text-right sm:text-[1.45rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
          D-pad up/down also cycles this filter.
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
              className={`border-4 px-4 py-3 text-left transition ${
                isActive
                  ? `${option.tone} bg-[#1B2351] shadow-[4px_4px_0_0_#050816]`
                  : "border-[#2D3675] bg-[#0D1334] text-[#BFC6F8] hover:bg-[#17204A]"
              }`}
            >
              <span
                className="block text-[10px] uppercase tracking-[0.25em]"
                style={{ fontFamily: displayFont }}
              >
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
