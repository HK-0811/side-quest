"use client";

import { create } from "zustand";

export type QuestDifficulty = "easy" | "medium" | "hard";
export type QuestDifficultyFilter = QuestDifficulty | "all";

export type QuestCategory =
  | "mental"
  | "creative"
  | "adventure"
  | "social"
  | "physical";

export type QuestCategoryFilter = QuestCategory | "all";

type DifficultyOption = {
  value: QuestDifficultyFilter;
  label: string;
  tone: string;
};

type CategoryOption = {
  value: QuestCategoryFilter;
  label: string;
  icon: string;
  tone: string;
};

type FilterState = {
  difficulty: QuestDifficultyFilter;
  category: QuestCategoryFilter;
  setDifficulty: (difficulty: QuestDifficultyFilter) => void;
  setCategory: (category: QuestCategoryFilter) => void;
  cycleDifficulty: (direction: "up" | "down") => void;
  reset: () => void;
};

export const difficultyOptions: DifficultyOption[] = [
  { value: "all", label: "Any", tone: "border-black bg-[var(--surface)] text-[var(--text)]" },
  { value: "easy", label: "Easy", tone: "border-black bg-[var(--surface-3)] text-[var(--text)]" },
  { value: "medium", label: "Medium", tone: "border-black bg-[var(--accent-yellow)] text-black" },
  { value: "hard", label: "Hard", tone: "border-black bg-[var(--accent-red)] text-white" },
];

export const categoryOptions: CategoryOption[] = [
  { value: "all", label: "Any Zone", icon: "??", tone: "border-black bg-[var(--surface)] text-[var(--text)]" },
  { value: "mental", label: "Mental", icon: "??", tone: "border-black bg-[var(--accent-blue)] text-white" },
  { value: "creative", label: "Creative", icon: "??", tone: "border-black bg-[var(--accent-yellow)] text-black" },
  { value: "adventure", label: "Adventure", icon: "??", tone: "border-black bg-[var(--accent-red)] text-white" },
  { value: "social", label: "Social", icon: "??", tone: "border-black bg-[var(--surface-4)] text-[var(--text)]" },
  { value: "physical", label: "Physical", icon: "??", tone: "border-black bg-[var(--accent-yellow)] text-black" },
];

const cycleableDifficulties: QuestDifficultyFilter[] = ["all", "easy", "medium", "hard"];

export const useQuestFilters = create<FilterState>((set) => ({
  difficulty: "all",
  category: "all",
  setDifficulty: (difficulty) => set({ difficulty }),
  setCategory: (category) => set({ category }),
  cycleDifficulty: (direction) =>
    set((state) => {
      const currentIndex = cycleableDifficulties.indexOf(state.difficulty);
      const step = direction === "up" ? 1 : -1;
      const nextIndex =
        (currentIndex + step + cycleableDifficulties.length) % cycleableDifficulties.length;

      return { difficulty: cycleableDifficulties[nextIndex] };
    }),
  reset: () => set({ difficulty: "all", category: "all" }),
}));
