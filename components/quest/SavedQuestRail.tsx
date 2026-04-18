"use client";

import { Trash2 } from "lucide-react";

import type { SavedQuest } from "@/hooks/useSavedQuests";

import { bodyFont, categoryMeta, difficultyMeta, displayFont, pixelPanelClass } from "./questMeta";

export function SavedQuestRail({
  savedQuests,
  onRemove,
}: {
  savedQuests: SavedQuest[];
  onRemove: (questId: string) => void;
}) {
  return (
    <section className={`${pixelPanelClass} p-4`}>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.3em] text-[#8A92C4]"
            style={{ fontFamily: displayFont }}
          >
            Local Cache
          </p>
          <h2 className="mt-2 text-lg text-white" style={{ fontFamily: displayFont }}>
            Saved quests
          </h2>
        </div>
        <p className="text-[1.1rem] leading-[0.95] text-[#D6DBFF] sm:text-[1.45rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
          Stored in this browser only.
        </p>
      </div>

      {savedQuests.length === 0 ? (
        <div className="border-4 border-dashed border-[#2D3675] bg-[#0C1330] p-4">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
            Empty Slot
          </p>
          <p className="mt-3 text-[1.15rem] leading-[0.95] text-[#D6DBFF] sm:text-[1.5rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
            Save a quest to keep it around while you reroll the generator.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {savedQuests.slice(0, 4).map((quest) => {
            const difficultyStyle = difficultyMeta[quest.difficulty];
            const categoryStyle = categoryMeta[quest.category];

            return (
              <article key={quest.id} className="border-4 border-[#2D3675] bg-[#0C1330] p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`inline-flex border-2 px-2 py-1 text-[10px] uppercase tracking-[0.2em] ${difficultyStyle.badgeClass}`}
                        style={{ fontFamily: displayFont }}
                      >
                        {difficultyStyle.label}
                      </span>
                      <span
                        className={`inline-flex border-2 px-2 py-1 text-[10px] uppercase tracking-[0.2em] ${categoryStyle.badgeClass}`}
                        style={{ fontFamily: displayFont }}
                      >
                        {categoryStyle.label}
                      </span>
                    </div>
                    <h3 className="mt-3 truncate text-base text-white" style={{ fontFamily: displayFont }}>
                      {quest.title}
                    </h3>
                    <p className="mt-3 line-clamp-2 text-[1.3rem] leading-none text-[#D6DBFF]" style={{ fontFamily: bodyFont }}>
                      {quest.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(quest.id)}
                    className="grid h-12 w-12 shrink-0 place-items-center border-4 border-[#FF5A7A] bg-[#3C1322] text-[#FFB5C5] transition hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#050816]"
                    aria-label={`Remove ${quest.title}`}
                    title={`Remove ${quest.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
