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

export const displayFont = "'Press Start 2P', var(--font-geist-mono), monospace";
export const bodyFont = "'VT323', var(--font-geist-mono), monospace";

export const pixelPanelClass =
  "border-4 border-[#2D3675] bg-[#12183A] shadow-[6px_6px_0_0_#050816]";

export const pixelButtonClass =
  "border-4 border-[#2D3675] bg-[#1A2252] px-4 py-3 text-sm uppercase tracking-[0.2em] text-white transition duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_0_#050816] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none";

export const difficultyMeta: Record<
  QuestDifficulty,
  { label: string; badgeClass: string; pulseClass: string }
> = {
  easy: {
    label: "Easy",
    badgeClass: "border-[#4ADE80] bg-[#10341C] text-[#6EF39A]",
    pulseClass: "shadow-[0_0_0_2px_rgba(74,222,128,0.2)]",
  },
  medium: {
    label: "Medium",
    badgeClass: "border-[#FBBF24] bg-[#3B2707] text-[#FFD86D]",
    pulseClass: "shadow-[0_0_0_2px_rgba(251,191,36,0.2)]",
  },
  hard: {
    label: "Hard",
    badgeClass: "border-[#FF5A7A] bg-[#401220] text-[#FF9FB3]",
    pulseClass: "shadow-[0_0_0_2px_rgba(255,90,122,0.2)]",
  },
};

export const categoryMeta: Record<
  QuestCategory,
  { label: string; icon: LucideIcon; badgeClass: string; accentClass: string }
> = {
  mental: {
    label: "Mental",
    icon: Brain,
    badgeClass: "border-[#00E7FF] bg-[#062E36] text-[#8DF6FF]",
    accentClass: "text-[#00E7FF]",
  },
  creative: {
    label: "Creative",
    icon: Paintbrush2,
    badgeClass: "border-[#FF9F1C] bg-[#3D2404] text-[#FFD18B]",
    accentClass: "text-[#FF9F1C]",
  },
  adventure: {
    label: "Adventure",
    icon: Compass,
    badgeClass: "border-[#FF4FD8] bg-[#3B1034] text-[#FFB7F0]",
    accentClass: "text-[#FF4FD8]",
  },
  social: {
    label: "Social",
    icon: Users,
    badgeClass: "border-[#4ADE80] bg-[#10341C] text-[#B5FFD0]",
    accentClass: "text-[#4ADE80]",
  },
  physical: {
    label: "Physical",
    icon: Dumbbell,
    badgeClass: "border-[#FFD700] bg-[#3C3203] text-[#FFF0A8]",
    accentClass: "text-[#FFD700]",
  },
};

export const statusMeta = {
  live: {
    label: "LIVE DROP",
    className: "border-[#00E7FF] bg-[#082E48] text-[#8FEFFF]",
    icon: Sparkles,
  },
  saved: {
    label: "LOCAL CACHE",
    className: "border-[#FFD700] bg-[#3C3203] text-[#FFF0A8]",
    icon: Sparkles,
  },
};
