"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import {
  SIDEQUEST_USER_EVENT,
  readStoredUser,
  type SideQuestUser,
} from "@/components/shared/local-user";
import { useRandomQuest } from "@/hooks/useRandomQuest";
import type { QuestDifficultyFilter } from "@/store/filters";

import { QuestCard } from "./QuestCard";

type QuestGeneratorClientProps = {
  stats: {
    questCount: number;
    playerCount: number;
    activeCount: number;
  };
};

const difficultyOrder: QuestDifficultyFilter[] = ["all", "easy", "medium", "hard"];

const difficultyChipMeta: Record<QuestDifficultyFilter, string> = {
  all: "Any World",
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

function formatStat(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

type QuestControlsProps = {
  canGoBack: boolean;
  canGoForward: boolean;
  isLoading: boolean;
  nextQuest: () => void;
  previousQuest: () => void;
  refreshQuest: () => void;
  className?: string;
  compact?: boolean;
};

function QuestControls({
  canGoBack,
  canGoForward,
  isLoading,
  nextQuest,
  previousQuest,
  refreshQuest,
  className = "",
  compact = false,
}: QuestControlsProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 ${compact ? "cabinet-panel-soft px-4 py-5" : ""} ${className}`}
    >
      <button
        type="button"
        aria-label="Reroll quest"
        onClick={refreshQuest}
        className={`question-block ${compact ? "h-24 w-24" : "h-32 w-32 md:h-40 md:w-40"}`}
      >
        <span className={`font-display text-black ${compact ? "text-5xl" : "text-6xl md:text-7xl"}`}>
          ?
        </span>
      </button>
      <p className="font-display text-xl uppercase tracking-[0.18em] text-white text-stroke">
        Reroll
      </p>

      <div className={`grid w-full gap-3 ${compact ? "sm:grid-cols-2" : ""}`}>
        <button
          type="button"
          onClick={previousQuest}
          disabled={!canGoBack || isLoading}
          className="btn-3d btn-secondary px-4 py-3 font-display text-[0.72rem] uppercase tracking-[0.16em] disabled:opacity-50"
        >
          <span className="inline-flex items-center gap-2">
            <ChevronLeft className="h-4 w-4" />
            Prev
          </span>
        </button>
        <button
          type="button"
          onClick={nextQuest}
          disabled={!canGoForward || isLoading}
          className="btn-3d btn-secondary px-4 py-3 font-display text-[0.72rem] uppercase tracking-[0.16em] disabled:opacity-50"
        >
          <span className="inline-flex items-center gap-2">
            Next
            <ChevronRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    </div>
  );
}

export function QuestGeneratorClient({ stats }: QuestGeneratorClientProps) {
  const [difficulty, setDifficulty] = useState<QuestDifficultyFilter>("all");
  const [user, setUser] = useState<SideQuestUser | null>(null);

  const {
    currentQuest,
    isLoading,
    error,
    previousQuest,
    nextQuest,
    refreshQuest,
    canGoBack,
    canGoForward,
  } = useRandomQuest({ difficulty, category: "all" });

  useEffect(() => {
    const syncUser = () => {
      setUser(readStoredUser());
    };

    syncUser();
    window.addEventListener("storage", syncUser);
    window.addEventListener(SIDEQUEST_USER_EVENT, syncUser as EventListener);

    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener(SIDEQUEST_USER_EVENT, syncUser as EventListener);
    };
  }, []);

  return (
    <main className="relative min-h-screen w-full overflow-hidden px-4 pb-32 pt-8 text-[var(--text)] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <section className="text-center">
          <p className="font-display text-[0.7rem] uppercase tracking-[0.22em] text-white text-stroke">
            SideQuest Generator
          </p>
          <h1 className="mt-4 font-display text-4xl uppercase tracking-[0.06em] text-white text-stroke-thick sm:text-6xl">
            Power Up Your Day
          </h1>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <span className="cabinet-chip">{formatStat(stats.questCount)} quests</span>
            <span className="cabinet-chip bg-[var(--surface)]">{formatStat(stats.playerCount)} players</span>
            <span className="cabinet-chip">{formatStat(stats.activeCount)} active today</span>
          </div>
          <p className="mt-4 text-base font-medium text-white/95">
            {user ? `${user.emoji} ${user.handle}, pick one card and clear it.` : "Pick a card and clear it."}
          </p>
        </section>

        <section className="grid items-center gap-8 md:grid-cols-[11rem_minmax(0,1fr)]">
          <QuestControls
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            isLoading={isLoading}
            nextQuest={nextQuest}
            previousQuest={previousQuest}
            refreshQuest={refreshQuest}
            className="order-2 hidden md:flex md:order-1"
          />

          <div className="order-1 grid gap-4 md:order-2">
            <div className="cabinet-panel-soft flex flex-wrap items-center justify-between gap-3 px-4 py-4">
              <div>
                <p className="font-display text-[0.58rem] uppercase tracking-[0.18em] text-[var(--accent-red-dark)]">
                  World Filter
                </p>
                <p className="mt-2 text-base font-semibold text-[var(--text-muted)]">
                  Keep it tight: one quest card, one clean next move.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {difficultyOrder.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setDifficulty(option)}
                    className={`border-[3px] px-3 py-2 font-display text-[0.58rem] uppercase tracking-[0.16em] shadow-[3px_3px_0_0_#000] ${
                      difficulty === option
                        ? "border-black bg-[var(--accent-yellow)] text-black"
                        : "border-black bg-[var(--surface)] text-[var(--text)]"
                    }`}
                  >
                    {difficultyChipMeta[option]}
                  </button>
                ))}
              </div>
            </div>

            <QuestCard
              quest={currentQuest}
              isLoading={isLoading}
              questHref={currentQuest ? `/quest/${encodeURIComponent(currentQuest.id)}` : "/"}
              error={error}
            />

            <QuestControls
              canGoBack={canGoBack}
              canGoForward={canGoForward}
              isLoading={isLoading}
              nextQuest={nextQuest}
              previousQuest={previousQuest}
              refreshQuest={refreshQuest}
              compact
              className="md:hidden"
            />

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/submit"
                className="btn-3d btn-primary flex-1 px-5 py-4 text-center font-display text-[0.8rem] uppercase tracking-[0.16em] text-white"
              >
                Submit A Quest
              </Link>
              <Link
                href="/leaderboard"
                className="btn-3d btn-secondary flex-1 px-5 py-4 text-center font-display text-[0.8rem] uppercase tracking-[0.16em]"
              >
                Hall Of Fame
              </Link>
              <Link
                href="/feed"
                className="btn-3d border-[3px] border-black bg-[var(--surface)] px-5 py-4 text-center font-display text-[0.8rem] uppercase tracking-[0.16em] shadow-[0_4px_0_0_#000]"
              >
                Replay Room
              </Link>
            </div>

            <div className="flex items-center justify-center gap-2 font-display text-[0.64rem] uppercase tracking-[0.16em] text-white text-stroke">
              <Sparkles className={`h-4 w-4 ${isLoading ? "animate-pulse" : ""}`} />
              <span>{isLoading ? "Loading live card" : "Live quest board online"}</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
