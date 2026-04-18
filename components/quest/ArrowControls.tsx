"use client";

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, RotateCcw } from "lucide-react";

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
      className={`grid place-items-center border-4 border-[#2D3675] bg-[#1A2252] text-white shadow-[4px_4px_0_0_#050816] transition hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#050816] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:cursor-not-allowed disabled:border-[#243066] disabled:bg-[#0F1538] disabled:text-[#5E6697] disabled:shadow-none ${className}`}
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
          className="text-[10px] uppercase tracking-[0.3em] text-[#8A92C4]"
          style={{ fontFamily: displayFont }}
        >
          Generator Pad
        </p>
        <h2 className="mt-2 text-base text-white" style={{ fontFamily: displayFont }}>
          D-pad controls
        </h2>
        <p className="mt-3 text-[1.1rem] leading-[0.95] text-[#C7CDF5] sm:text-[1.45rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
          Up/down changes difficulty. Left/right move through your local quest history. Center rerolls.
        </p>
      </div>

      <div className="mx-auto grid w-full max-w-[16rem] grid-cols-3 gap-3">
        <div />
        <PadButton label="Increase difficulty" onClick={onCycleDifficultyUp} className="h-16">
          <ChevronUp className="h-7 w-7" />
        </PadButton>
        <div />

        <PadButton label="Previous quest" onClick={onPrevious} disabled={!canGoBack || isLoading} className="h-16">
          <ChevronLeft className="h-7 w-7" />
        </PadButton>
        <PadButton label="Refresh quest" onClick={onRefresh} disabled={isLoading} className="h-16 bg-[#FFD700] text-[#050816]">
          <RotateCcw className={`h-6 w-6 ${isLoading ? "animate-spin" : ""}`} />
        </PadButton>
        <PadButton label="Next quest" onClick={onNext} disabled={!canGoForward || isLoading} className="h-16">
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
