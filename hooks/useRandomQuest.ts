"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type {
  QuestCategory,
  QuestCategoryFilter,
  QuestDifficulty,
  QuestDifficultyFilter,
} from "@/store/filters";

type RandomQuestResponse = {
  quest: QuestRecord | null;
};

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
};

type RequestMode = "append" | "reset";

function normalizeDifficulty(value: string): QuestDifficulty {
  if (value === "easy" || value === "medium" || value === "hard") {
    return value;
  }

  return "easy";
}

function normalizeCategory(value: string): QuestCategory {
  if (
    value === "mental" ||
    value === "creative" ||
    value === "adventure" ||
    value === "social" ||
    value === "physical"
  ) {
    return value;
  }

  return "mental";
}

function normalizeQuestRecord(input: Record<string, unknown>): QuestRecord {
  return {
    id: String(input.id ?? crypto.randomUUID()),
    title: String(input.title ?? "Untitled quest"),
    description: String(input.description ?? "A mystery quest is loading in from the arcade server."),
    difficulty: normalizeDifficulty(String(input.difficulty ?? "easy")),
    category: normalizeCategory(String(input.category ?? "mental")),
    xp_reward: Number(input.xp_reward ?? input.xpReward ?? 100),
    rules: typeof input.rules === "string" ? input.rules : null,
    proof_required: typeof input.proof_required === "string" ? input.proof_required : null,
    submitter_handle:
      typeof input.submitter_handle === "string"
        ? input.submitter_handle
        : typeof input.submitterHandle === "string"
          ? input.submitterHandle
          : input.submitted_by_user &&
              typeof input.submitted_by_user === "object" &&
              "handle" in input.submitted_by_user &&
              typeof input.submitted_by_user.handle === "string"
            ? input.submitted_by_user.handle
          : "SYSTEM",
  };
}

export function useRandomQuest({
  difficulty,
  category,
}: {
  difficulty: QuestDifficultyFilter;
  category: QuestCategoryFilter;
}) {
  const [timeline, setTimeline] = useState<QuestTimeline>({ items: [], index: -1 });
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const requestQuest = useCallback(
    async (mode: RequestMode) => {
      abortControllerRef.current?.abort();

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();

        if (difficulty !== "all") {
          params.set("difficulty", difficulty);
        }

        if (category !== "all") {
          params.set("category", category);
        }

        const querySuffix = params.toString() ? `?${params.toString()}` : "";
        const response = await fetch(`/api/quests/random${querySuffix}`, {
          method: "GET",
          signal: controller.signal,
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Quest generator offline. Try another reroll.");
        }

        const payload = (await response.json()) as RandomQuestResponse;

        if (!payload.quest) {
          setTimeline({ items: [], index: -1 });
          setHasLoaded(true);
          return;
        }

        const nextQuest = normalizeQuestRecord(payload.quest as Record<string, unknown>);

        setTimeline((currentTimeline) => {
          if (mode === "reset") {
            return { items: [nextQuest], index: 0 };
          }

          const historyPrefix = currentTimeline.items.slice(0, currentTimeline.index + 1);
          return {
            items: [...historyPrefix, nextQuest],
            index: historyPrefix.length,
          };
        });
        setHasLoaded(true);
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        setError(requestError instanceof Error ? requestError.message : "Unable to load a quest.");
        setHasLoaded(true);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [category, difficulty],
  );

  useEffect(() => {
    const requestTimer = window.setTimeout(() => {
      void requestQuest("reset");
    }, 0);

    return () => {
      window.clearTimeout(requestTimer);
      abortControllerRef.current?.abort();
    };
  }, [requestQuest]);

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
    setTimeline((currentTimeline) => {
      if (currentTimeline.index < currentTimeline.items.length - 1) {
        return {
          ...currentTimeline,
          index: currentTimeline.index + 1,
        };
      }

      return currentTimeline;
    });

    const canAdvanceInHistory = timeline.index < timeline.items.length - 1;

    if (!canAdvanceInHistory) {
      void requestQuest("append");
    }
  }

  function refreshQuest() {
    void requestQuest("append");
  }

  return {
    currentQuest: timeline.items[timeline.index] ?? null,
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
