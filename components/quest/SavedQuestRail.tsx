"use client";

import { Trash2 } from "lucide-react";

import type { SavedQuest } from "@/hooks/useSavedQuests";

import {
  bodyFont,
  categoryMeta,
  difficultyMeta,
  displayFont,
  pixelPanelClass,
} from "./questMeta";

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
            className="text-[10px] uppercase tracking-[0.3em] text-[var(--accent-red-dark)]"
            style={{ fontFamily: displayFont }}
          >
            Locker
          </p>
          <h2 className="mt-2 text-lg text-[var(--text)]" style={{ fontFamily: displayFont }}>
            Saved cards
          </h2>
        </div>
        <p
          className="text-[1rem] leading-7 text-[var(--text-muted)] sm:text-[1.08rem]"
          style={{ fontFamily: bodyFont }}
        >
          Your favorite rerolls, ready on demand.
        </p>
      </div>

      {savedQuests.length === 0 ? (
        <div className="border-[4px] border-dashed border-black bg-[var(--surface-2)] p-4">
          <p
            className="text-[10px] uppercase tracking-[0.3em] text-[var(--accent-red-dark)]"
            style={{ fontFamily: displayFont }}
          >
            Empty Locker
          </p>
          <p
            className="mt-3 text-[1rem] leading-7 text-[var(--text-muted)] sm:text-[1.08rem]"
            style={{ fontFamily: bodyFont }}
          >
            Save the first card that makes you grin. This drawer should feel slightly dangerous.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {savedQuests.slice(0, 4).map((quest) => {
            const difficultyStyle = difficultyMeta[quest.difficulty];
            const categoryStyle = categoryMeta[quest.category];

            return (
              <article key={quest.id} className="border-[4px] border-black bg-[var(--surface-2)] p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`inline-flex border-[3px] px-2 py-1 text-[10px] uppercase tracking-[0.2em] shadow-[3px_3px_0_0_#000] ${difficultyStyle.badgeClass}`}
                        style={{ fontFamily: displayFont }}
                      >
                        {difficultyStyle.label}
                      </span>
                      <span
                        className={`inline-flex border-[3px] px-2 py-1 text-[10px] uppercase tracking-[0.2em] shadow-[3px_3px_0_0_#000] ${categoryStyle.badgeClass}`}
                        style={{ fontFamily: displayFont }}
                      >
                        {categoryStyle.label}
                      </span>
                    </div>
                    <h3
                      className="mt-3 truncate text-base text-[var(--text)]"
                      style={{ fontFamily: displayFont }}
                    >
                      {quest.title}
                    </h3>
                    <p
                      className="mt-3 line-clamp-2 text-[1rem] leading-7 text-[var(--text-muted)]"
                      style={{ fontFamily: bodyFont }}
                    >
                      {quest.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(quest.id)}
                    className="grid h-12 w-12 shrink-0 place-items-center border-[4px] border-black bg-[var(--accent-red)] text-white transition hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#000]"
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
