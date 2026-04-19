"use client";

import Link from "next/link";
import { CircleAlert, Compass, Dumbbell, Palette, Sparkles, Users, Brain } from "lucide-react";

import type { QuestRecord } from "@/hooks/useRandomQuest";

import { bodyFont, displayFont } from "./questMeta";

const categoryVisuals = {
  adventure: { icon: Compass, tile: "bg-[var(--accent-red)] text-white", label: "Adventure" },
  creative: { icon: Palette, tile: "bg-[var(--accent-yellow)] text-black", label: "Creative" },
  mental: { icon: Brain, tile: "bg-[var(--accent-blue)] text-white", label: "Mental" },
  physical: { icon: Dumbbell, tile: "bg-[var(--accent-yellow)] text-black", label: "Physical" },
  social: { icon: Users, tile: "bg-[var(--surface-4)] text-[var(--text)]", label: "Social" },
} as const;

function StatusCard({
  eyebrow,
  title,
  description,
  icon,
}: {
  eyebrow: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <article className="cabinet-panel flex min-h-[34rem] flex-col items-center justify-center p-6 text-center sm:min-h-[38rem]">
      <div className="grid gap-4">
        <div className="mx-auto flex h-20 w-20 items-center justify-center border-[4px] border-black bg-[var(--accent-yellow)] shadow-[6px_6px_0_0_#000]">
          {icon}
        </div>
        <p className="font-display text-[0.7rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
          {eyebrow}
        </p>
        <h3 className="font-display text-3xl uppercase tracking-[0.08em] text-[var(--text)] sm:text-4xl">
          {title}
        </h3>
        <p
          className="mx-auto max-w-xl text-[1.1rem] leading-8 text-[var(--text-muted)] sm:text-[1.2rem]"
          style={{ fontFamily: bodyFont }}
        >
          {description}
        </p>
      </div>
    </article>
  );
}

export function QuestCard({
  quest,
  isLoading,
  questHref,
  error,
}: {
  quest: QuestRecord | null;
  isLoading: boolean;
  isSaved?: boolean;
  questHref: string;
  onToggleSave?: () => void;
  error: string | null;
}) {
  if (error) {
    return (
      <StatusCard
        eyebrow="Warp Pipe Error"
        title="Quest Board Jammed"
        description={error}
        icon={<CircleAlert className="h-10 w-10" />}
      />
    );
  }

  if (!quest) {
    return (
      <StatusCard
        eyebrow={isLoading ? "Loading World" : "No Match"}
        title={isLoading ? "Rolling A New Quest" : "Nothing Fits Yet"}
        description={
          isLoading
            ? "The cabinet is shuffling through the live quest deck."
            : "Switch the difficulty and the next card should land."
        }
        icon={<Sparkles className={`h-10 w-10 ${isLoading ? "animate-pulse" : ""}`} />}
      />
    );
  }

  const visual = categoryVisuals[quest.category];
  const CategoryIcon = visual.icon;

  return (
    <article className="cabinet-panel overflow-hidden">
      <div className="brick-pattern border-b-[4px] border-black px-4 py-5 text-center">
        <h2 className="font-display text-[1.15rem] uppercase tracking-[0.16em] text-white text-stroke sm:text-[1.4rem]">
          Current Quest
        </h2>
      </div>

      <div className="grid gap-6 bg-[var(--surface)] px-5 py-8 text-center sm:px-8 sm:py-10">
        <div className={`mx-auto flex h-20 w-20 -rotate-12 items-center justify-center border-[4px] border-black shadow-[6px_6px_0_0_#000] ${visual.tile}`}>
          <CategoryIcon className="h-9 w-9" />
        </div>

        <div className="grid gap-4">
          <p className="font-display text-[0.7rem] uppercase tracking-[0.22em] text-[var(--accent-red-dark)]">
            {visual.label}
          </p>
          <h3
            className="font-display text-3xl uppercase leading-[1.05] tracking-[0.06em] text-[var(--text)] sm:text-5xl"
            style={{ fontFamily: displayFont }}
          >
            {quest.title}
          </h3>
          <div className="mx-auto w-full max-w-2xl border-[3px] border-dashed border-[color:var(--text-muted)] bg-[var(--surface-2)] px-5 py-5">
            <p
              className="text-[1.15rem] leading-8 text-[var(--text-muted)] sm:text-[1.2rem]"
              style={{ fontFamily: bodyFont }}
            >
              {quest.description}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="border-[3px] border-black bg-[var(--accent-blue-strong)] px-4 py-4 text-white shadow-[4px_4px_0_0_#000]">
            <span className="block text-xs font-bold uppercase tracking-[0.22em] opacity-80">Reward</span>
            <span className="mt-2 block font-display text-2xl uppercase text-[var(--accent-yellow)] text-stroke">
              +{quest.xp_reward.toLocaleString()} XP
            </span>
          </div>
          <div className="border-[3px] border-black bg-[var(--surface-4)] px-4 py-4 text-[var(--text)] shadow-[4px_4px_0_0_#000]">
            <span className="block text-xs font-bold uppercase tracking-[0.22em] opacity-70">Difficulty</span>
            <span className="mt-2 block font-display text-2xl uppercase text-[var(--accent-red)]">
              {quest.difficulty}
            </span>
          </div>
        </div>
      </div>

      <div className="border-t-[4px] border-black bg-[var(--surface-2)] p-5">
        <Link
          href={questHref}
          className="btn-3d btn-primary flex w-full items-center justify-center px-6 py-4 font-display text-2xl uppercase tracking-[0.12em] text-white"
        >
          Start Quest
        </Link>
      </div>
    </article>
  );
}
