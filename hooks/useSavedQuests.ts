"use client";

import { useEffect, useState } from "react";

import type { QuestCategory, QuestDifficulty } from "@/store/filters";

const SAVED_QUESTS_STORAGE_KEY = "sq_saved_quests";

export type SavedQuest = {
  id: string;
  title: string;
  description: string;
  difficulty: QuestDifficulty;
  category: QuestCategory;
  xp_reward: number;
  rules?: string | null;
  proof_required?: string | null;
  submitter_handle?: string | null;
  savedAt: string;
};

function persistSavedQuests(nextSavedQuests: SavedQuest[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(SAVED_QUESTS_STORAGE_KEY, JSON.stringify(nextSavedQuests));
}

export function useSavedQuests() {
  const [savedQuests, setSavedQuests] = useState<SavedQuest[]>([]);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const hydrationTimer = window.setTimeout(() => {
      try {
        const savedValue = window.localStorage.getItem(SAVED_QUESTS_STORAGE_KEY);

        if (!savedValue) {
          setHasHydrated(true);
          return;
        }

        const parsedValue = JSON.parse(savedValue) as SavedQuest[];

        if (Array.isArray(parsedValue)) {
          setSavedQuests(parsedValue);
        }
      } catch {
        window.localStorage.removeItem(SAVED_QUESTS_STORAGE_KEY);
      } finally {
        setHasHydrated(true);
      }
    }, 0);

    return () => {
      window.clearTimeout(hydrationTimer);
    };
  }, []);

  function isSaved(questId: string) {
    return savedQuests.some((quest) => quest.id === questId);
  }

  function saveQuest(quest: Omit<SavedQuest, "savedAt">) {
    setSavedQuests((currentSavedQuests) => {
      if (currentSavedQuests.some((savedQuest) => savedQuest.id === quest.id)) {
        return currentSavedQuests;
      }

      const nextSavedQuests = [{ ...quest, savedAt: new Date().toISOString() }, ...currentSavedQuests];
      persistSavedQuests(nextSavedQuests);
      return nextSavedQuests;
    });
  }

  function removeQuest(questId: string) {
    setSavedQuests((currentSavedQuests) => {
      const nextSavedQuests = currentSavedQuests.filter((quest) => quest.id !== questId);
      persistSavedQuests(nextSavedQuests);
      return nextSavedQuests;
    });
  }

  function toggleQuest(quest: Omit<SavedQuest, "savedAt">) {
    if (isSaved(quest.id)) {
      removeQuest(quest.id);
      return;
    }

    saveQuest(quest);
  }

  return {
    savedQuests,
    hasHydrated,
    savedCount: savedQuests.length,
    isSaved,
    saveQuest,
    removeQuest,
    toggleQuest,
  };
}
