"use client";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  RotateCcw,
} from "lucide-react";

import { bodyFont, displayFont, pixelPanelClass } from "./questMeta";

function PadButton({
  label,
  onClick,
  disabled = false,
  children,
  className = "",
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`grid place-items-center border-[4px] border-black bg-[var(--accent-blue)] text-white shadow-[4px_4px_0_0_#000] transition hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:cursor-not-allowed disabled:bg-[var(--surface-3)] disabled:text-[var(--text-muted)] disabled:shadow-none ${className}`}
    >
      {children}
    </button>
  );
}

export function ArrowControls({
  onPrevious,
  onNext,
  onRefresh,
  onCycleDifficultyUp,
  onCycleDifficultyDown,
  canGoBack,
  canGoForward,
  isLoading,
}: {
  onPrevious: () => void;
  onNext: () => void;
  onRefresh: () => void;
  onCycleDifficultyUp: () => void;
  onCycleDifficultyDown: () => void;
  canGoBack: boolean;
  canGoForward: boolean;
  isLoading: boolean;
}) {
  return (
    <aside className={`${pixelPanelClass} flex flex-col gap-4 p-4`}>
      <div>
        <p
          className="text-[10px] uppercase tracking-[0.3em] text-[var(--accent-red-dark)]"
          style={{ fontFamily: displayFont }}
        >
          Control Pad
        </p>
        <h2 className="mt-2 text-base text-[var(--text)]" style={{ fontFamily: displayFont }}>
          Cabinet controls
        </h2>
        <p
          className="mt-3 text-[1rem] leading-7 text-[var(--text-muted)] sm:text-[1.08rem]"
          style={{ fontFamily: bodyFont }}
        >
          Up and down twist the difficulty dial. Left and right skim your recent pulls. Hit the
          center for a fresh card immediately.
        </p>
      </div>

      <div className="mx-auto grid w-full max-w-[16rem] grid-cols-3 gap-3">
        <div />
        <PadButton label="Increase difficulty" onClick={onCycleDifficultyUp} className="h-16">
          <ChevronUp className="h-7 w-7" />
        </PadButton>
        <div />

        <PadButton
          label="Previous quest"
          onClick={onPrevious}
          disabled={!canGoBack || isLoading}
          className="h-16"
        >
          <ChevronLeft className="h-7 w-7" />
        </PadButton>
        <PadButton
          label="Refresh quest"
          onClick={onRefresh}
          disabled={isLoading}
          className="h-16 bg-[var(--accent-yellow)] text-black"
        >
          <div className="flex flex-col items-center gap-1">
            <RotateCcw className={`h-5 w-5 ${isLoading ? "animate-spin" : ""}`} />
            <span className="text-[9px] uppercase tracking-[0.22em]">Reroll</span>
          </div>
        </PadButton>
        <PadButton
          label="Next quest"
          onClick={onNext}
          disabled={!canGoForward || isLoading}
          className="h-16"
        >
          <ChevronRight className="h-7 w-7" />
        </PadButton>

        <div />
        <PadButton label="Decrease difficulty" onClick={onCycleDifficultyDown} className="h-16">
          <ChevronDown className="h-7 w-7" />
        </PadButton>
        <div />
      </div>
    </aside>
  );
}
