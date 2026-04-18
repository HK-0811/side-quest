"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck, CircleAlert, ShieldCheck, Sparkles } from "lucide-react";

import type { QuestRecord } from "@/hooks/useRandomQuest";

import { bodyFont, categoryMeta, difficultyMeta, displayFont, pixelButtonClass, pixelPanelClass } from "./questMeta";

function InfoBadge({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 border-2 px-3 py-2 text-[10px] uppercase tracking-[0.25em] ${className}`}
      style={{ fontFamily: displayFont }}
    >
      {children}
    </span>
  );
}

export function QuestCard({
  quest,
  isLoading,
  isSaved,
  onToggleSave,
  error,
}: {
  quest: QuestRecord | null;
  isLoading: boolean;
  isSaved: boolean;
  onToggleSave: () => void;
  error: string | null;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  if (error) {
    return (
      <article className={`${pixelPanelClass} flex min-h-[32rem] flex-col justify-center p-6`}>
        <div className="mx-auto max-w-lg text-center">
          <CircleAlert className="mx-auto h-14 w-14 text-[#FF5A7A]" />
          <p className="mt-6 text-[10px] uppercase tracking-[0.35em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
            Generator Fault
          </p>
          <h3 className="mt-4 text-xl text-white" style={{ fontFamily: displayFont }}>
            The quest board did not load.
          </h3>
          <p className="mt-6 text-[1.25rem] leading-[0.95] text-[#D6DBFF] sm:text-[1.6rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
            {error}
          </p>
        </div>
      </article>
    );
  }

  if (!quest) {
    return (
      <article className={`${pixelPanelClass} flex min-h-[32rem] flex-col justify-center p-6`}>
        <div className="mx-auto max-w-xl text-center">
          <Sparkles className={`mx-auto h-14 w-14 text-[#00E7FF] ${isLoading ? "animate-pulse" : ""}`} />
          <p className="mt-6 text-[10px] uppercase tracking-[0.35em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
            {isLoading ? "Loading Drop" : "No Match Found"}
          </p>
          <h3 className="mt-4 text-xl text-white" style={{ fontFamily: displayFont }}>
            {isLoading ? "Spinning the arcade wheel..." : "No approved quest matches the active filters."}
          </h3>
          <p className="mt-6 text-[1.25rem] leading-[0.95] text-[#D6DBFF] sm:text-[1.6rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
            {isLoading
              ? "Pulling a fresh challenge from /api/quests/random."
              : "Try broadening category or difficulty to reopen the pool."}
          </p>
        </div>
      </article>
    );
  }

  const difficultyStyle = difficultyMeta[quest.difficulty];
  const categoryStyle = categoryMeta[quest.category];
  const CategoryIcon = categoryStyle.icon;

  return (
    <article className={`${pixelPanelClass} relative overflow-hidden p-6`}>
      <div className="absolute right-0 top-0 h-28 w-28 translate-x-10 -translate-y-8 border-8 border-[#1E2C72] opacity-50" />
      <div className="absolute bottom-4 right-4 h-20 w-20 border-4 border-[#102050] opacity-40" />

      <header className="relative z-10 flex flex-wrap items-start justify-between gap-3">
        <InfoBadge className={difficultyStyle.badgeClass}>
          <ShieldCheck className="h-3.5 w-3.5" />
          {difficultyStyle.label}
        </InfoBadge>
        <InfoBadge className={categoryStyle.badgeClass}>
          <CategoryIcon className="h-3.5 w-3.5" />
          {categoryStyle.label}
        </InfoBadge>
      </header>

      <div className="relative z-10 mt-8">
        <p className="text-[10px] uppercase tracking-[0.35em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
          Approved quest drop
        </p>
        <h3 className="mt-4 text-xl leading-relaxed text-white sm:text-2xl md:text-3xl" style={{ fontFamily: displayFont }}>
          {quest.title}
        </h3>
        <p className="mt-6 max-w-2xl text-[1.35rem] leading-[0.95] text-[#E4E8FF] sm:text-[1.8rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
          {quest.description}
        </p>
      </div>

      <div className="relative z-10 mt-8 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <div className="border-4 border-[#2D3675] bg-[#0C1330] p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.35em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
                  Reward
                </p>
                <p className="mt-3 text-4xl text-[#FFD700]" style={{ fontFamily: displayFont }}>
                  {quest.xp_reward.toLocaleString()}
                </p>
              </div>
              <p className="text-left text-[1.2rem] leading-[0.95] text-[#D8DEFF] sm:text-right sm:text-[1.55rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
                Banked after the community confirms the run.
              </p>
            </div>
          </div>

          <div className="border-4 border-[#2D3675] bg-[#0C1330] p-4">
            <button
              type="button"
              onClick={() => setDetailsOpen((open) => !open)}
              className="flex w-full flex-col items-start gap-4 text-left sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.35em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
                  Rules & Proof
                </p>
                <p className="mt-3 text-[1.2rem] leading-[0.95] text-[#D8DEFF] sm:text-[1.55rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
                  {detailsOpen ? "Collapse the brief." : "See the mission rules before you commit."}
                </p>
              </div>
              <span
                className="border-2 border-[#00E7FF] px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-[#8FEFFF]"
                style={{ fontFamily: displayFont }}
              >
                {detailsOpen ? "Hide" : "Reveal"}
              </span>
            </button>

            {detailsOpen ? (
              <div className="mt-4 grid gap-4 border-t-2 border-dashed border-[#2D3675] pt-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.35em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
                    Rules
                  </p>
                  <p className="mt-3 text-[1.15rem] leading-[0.95] text-[#E4E8FF] sm:text-[1.45rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
                    {quest.rules ?? "No extra rules provided. Use common sense and keep it legit."}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.35em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
                    Proof Required
                  </p>
                  <p className="mt-3 text-[1.15rem] leading-[0.95] text-[#E4E8FF] sm:text-[1.45rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
                    {quest.proof_required ?? "Snap a photo or short write-up that proves the quest happened."}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-4 border-[#2D3675] bg-[#0C1330] p-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
              Dispatch
            </p>
            <p className="mt-3 text-[1.25rem] leading-[0.95] text-[#D8DEFF] sm:text-[1.6rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
              Submitted by {quest.submitter_handle ?? "SYSTEM"} and ready for your proof run.
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleSave}
            className={`${pixelButtonClass} flex items-center justify-center gap-3 ${
              isSaved ? "bg-[#FFD700] text-[#050816]" : ""
            }`}
            style={{ fontFamily: displayFont }}
          >
            {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            {isSaved ? "Saved Local" : "Save Quest"}
          </button>
        </div>
      </div>
    </article>
  );
}
