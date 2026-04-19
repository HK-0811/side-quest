"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { apiGet } from "@/lib/api";
import type { QuestCategory, QuestCategoryFilter, QuestDifficulty, QuestDifficultyFilter } from "@/store/filters";

type QuestTimeline = {
  items: QuestRecord[];
  index: number;
};

export type QuestRecord = {
  id: string;
  title: string;
  description: string;
  difficulty: QuestDifficulty;
  category: QuestCategory;
  xp_reward: number;
  rules?: string | null;
  proof_required?: string | null;
  submitter_handle?: string | null;
  submitter_emoji?: string | null;
};

type RequestMode = "append" | "reset";

export function useRandomQuest({
  difficulty,
  category,
}: {
  difficulty: QuestDifficultyFilter;
  category: QuestCategoryFilter;
}) {
  const [timeline, setTimeline] = useState<QuestTimeline>({ items: [], index: -1 });
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);

  const loadQuest = useCallback(async (mode: RequestMode) => {
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;

    setIsLoading(true);
    setError(null);

    try {
      const searchParams = new URLSearchParams();

      if (difficulty !== "all") {
        searchParams.set("difficulty", difficulty);
      }

      if (category !== "all") {
        searchParams.set("category", category);
      }

      const search = searchParams.toString();
      const { quest } = await apiGet<{
        quest: {
          id: string;
          title: string;
          description: string;
          difficulty: QuestDifficulty;
          category: QuestCategory;
          xp_reward: number;
          rules: string | null;
          proof_required: string | null;
          submitted_by_user?: {
            handle: string;
            emoji: string;
          } | null;
        } | null;
      }>(`/api/quests/random${search ? `?${search}` : ""}`);

      if (requestRef.current !== requestId) {
        return;
      }

      if (!quest) {
        setTimeline({ items: [], index: -1 });
        setHasLoaded(true);
        return;
      }

      const mappedQuest: QuestRecord = {
        id: quest.id,
        title: quest.title,
        description: quest.description,
        difficulty: quest.difficulty,
        category: quest.category,
        xp_reward: quest.xp_reward,
        rules: quest.rules ?? null,
        proof_required: quest.proof_required ?? null,
        submitter_handle: quest.submitted_by_user?.handle ?? "SYSTEM",
        submitter_emoji: quest.submitted_by_user?.emoji ?? null,
      };

      setTimeline((currentTimeline) => {
        if (mode === "reset") {
          return { items: [mappedQuest], index: 0 };
        }

        const historyPrefix = currentTimeline.items.slice(0, currentTimeline.index + 1);
        const currentQuestId = historyPrefix[historyPrefix.length - 1]?.id;
        const shouldReplaceLast = currentQuestId === mappedQuest.id;

        if (shouldReplaceLast && historyPrefix.length > 0) {
          return {
            items: [...historyPrefix.slice(0, -1), mappedQuest],
            index: historyPrefix.length - 1,
          };
        }

        return {
          items: [...historyPrefix, mappedQuest],
          index: historyPrefix.length,
        };
      });
      setHasLoaded(true);
    } catch {
      if (requestRef.current !== requestId) {
        return;
      }

      setError("The cabinet jammed. Kick the filters and reroll.");
      setHasLoaded(true);
    } finally {
      if (requestRef.current === requestId) {
        setIsLoading(false);
      }
    }
  }, [category, difficulty]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadQuest("reset");
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [difficulty, category, loadQuest]);

  function previousQuest() {
    setTimeline((currentTimeline) => {
      if (currentTimeline.index <= 0) {
        return currentTimeline;
      }

      return {
        ...currentTimeline,
        index: currentTimeline.index - 1,
      };
    });
  }

  function nextQuest() {
    const canAdvanceInHistory = timeline.index < timeline.items.length - 1;

    if (canAdvanceInHistory) {
      setTimeline((currentTimeline) => ({
        ...currentTimeline,
        index: currentTimeline.index + 1,
      }));
      return;
    }

    void loadQuest("append");
  }

  function refreshQuest() {
    void loadQuest("append");
  }

  const currentQuest = useMemo(() => timeline.items[timeline.index] ?? null, [timeline]);

  return {
    currentQuest,
    history: timeline.items,
    historyIndex: timeline.index,
    hasLoaded,
    isLoading,
    error,
    previousQuest,
    nextQuest,
    refreshQuest,
    canGoBack: timeline.index > 0,
    canGoForward: timeline.index < timeline.items.length - 1 || !isLoading,
  };
}
