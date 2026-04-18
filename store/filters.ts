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
  { value: "all", label: "Any", tone: "border-white/30 text-white" },
  { value: "easy", label: "Easy", tone: "border-[#4ADE80] text-[#4ADE80]" },
  { value: "medium", label: "Medium", tone: "border-[#FBBF24] text-[#FBBF24]" },
  { value: "hard", label: "Hard", tone: "border-[#FF5A7A] text-[#FF5A7A]" },
];

export const categoryOptions: CategoryOption[] = [
  { value: "all", label: "Any Zone", icon: "??", tone: "border-[#8A92C4] text-[#DCE1FF]" },
  { value: "mental", label: "Mental", icon: "??", tone: "border-[#00E7FF] text-[#B6FBFF]" },
  { value: "creative", label: "Creative", icon: "??", tone: "border-[#FF9F1C] text-[#FFE0AE]" },
  { value: "adventure", label: "Adventure", icon: "??", tone: "border-[#FF4FD8] text-[#FFD0F5]" },
  { value: "social", label: "Social", icon: "??", tone: "border-[#4ADE80] text-[#D8FFE8]" },
  { value: "physical", label: "Physical", icon: "??", tone: "border-[#FFD700] text-[#FFF3A8]" },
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
