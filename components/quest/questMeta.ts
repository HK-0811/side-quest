import {
  Brain,
  Compass,
  Dumbbell,
  Paintbrush2,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { QuestCategory, QuestDifficulty } from "@/store/filters";

export const bodyFont = "var(--font-body), sans-serif";
export const displayFont = "var(--font-display), sans-serif";

export const pixelPanelClass = "cabinet-panel";

export const pixelButtonClass =
  "border-[3px] border-black bg-[var(--accent-red)] px-4 py-3 text-sm uppercase tracking-[0.2em] text-white shadow-[0_4px_0_0_var(--accent-red-dark)] transition duration-150 hover:translate-y-[2px] hover:shadow-[0_2px_0_0_var(--accent-red-dark)] active:translate-y-[4px] active:shadow-none";

export const difficultyMeta: Record<
  QuestDifficulty,
  { label: string; badgeClass: string; pulseClass: string }
> = {
  easy: {
    label: "Easy",
    badgeClass: "border-black bg-[var(--surface-3)] text-[var(--text)]",
    pulseClass: "shadow-[0_0_0_2px_rgba(0,0,0,0.08)]",
  },
  medium: {
    label: "Medium",
    badgeClass: "border-black bg-[var(--accent-yellow)] text-black",
    pulseClass: "shadow-[0_0_0_2px_rgba(252,212,0,0.25)]",
  },
  hard: {
    label: "Hard",
    badgeClass: "border-black bg-[var(--accent-red)] text-white",
    pulseClass: "shadow-[0_0_0_2px_rgba(229,37,33,0.24)]",
  },
};

export const categoryMeta: Record<
  QuestCategory,
  { label: string; icon: LucideIcon; badgeClass: string; accentClass: string }
> = {
  mental: {
    label: "Mental",
    icon: Brain,
    badgeClass: "border-black bg-[var(--accent-blue)] text-white",
    accentClass: "text-[var(--accent-blue-dark)]",
  },
  creative: {
    label: "Creative",
    icon: Paintbrush2,
    badgeClass: "border-black bg-[var(--accent-yellow)] text-black",
    accentClass: "text-[var(--accent-yellow-dark)]",
  },
  adventure: {
    label: "Adventure",
    icon: Compass,
    badgeClass: "border-black bg-[var(--accent-red)] text-white",
    accentClass: "text-[var(--accent-red-dark)]",
  },
  social: {
    label: "Social",
    icon: Users,
    badgeClass: "border-black bg-[var(--surface-4)] text-[var(--text)]",
    accentClass: "text-[var(--text)]",
  },
  physical: {
    label: "Physical",
    icon: Dumbbell,
    badgeClass: "border-black bg-[var(--accent-yellow)] text-black",
    accentClass: "text-[var(--accent-yellow-dark)]",
  },
};

export const statusMeta = {
  live: {
    label: "LIVE DROP",
    className: "border-black bg-[var(--accent-blue)] text-white",
    icon: Sparkles,
  },
  saved: {
    label: "LOCAL CACHE",
    className: "border-black bg-[var(--accent-yellow)] text-black",
    icon: Sparkles,
  },
};
