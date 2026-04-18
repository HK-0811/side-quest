"use client";

import { useState, useTransition } from "react";

import { apiPost } from "@/lib/api";

import type { CompletionStatus } from "@/components/feed/types";

type VoteButtonsProps = {
  completionId?: string;
  initialLegit: number;
  initialSus: number;
  initialVote?: VoteChoice;
  status: CompletionStatus;
};

type VoteChoice = "legit" | "sus" | null;

export function VoteButtons({
  completionId,
  initialLegit,
  initialSus,
  initialVote = null,
  status,
}: VoteButtonsProps) {
  const [legitVotes, setLegitVotes] = useState(initialLegit);
  const [susVotes, setSusVotes] = useState(initialSus);
  const [selection, setSelection] = useState<VoteChoice>(initialVote);
  const [currentStatus, setCurrentStatus] = useState(status);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function castVote(nextVote: Exclude<VoteChoice, null>) {
    if (selection) {
      return;
    }

    startTransition(async () => {
      setFeedback(null);

      if (!completionId) {
        setSelection(nextVote);

        if (nextVote === "legit") {
          setLegitVotes((current) => current + 1);
          return;
        }

        setSusVotes((current) => current + 1);
        return;
      }

      try {
        const response = await apiPost<{
          legit_votes: number;
          sus_votes: number;
          status: CompletionStatus;
        }>(`/api/completions/${completionId}/vote`, { vote: nextVote });

        setSelection(nextVote);
        setLegitVotes(response.legit_votes);
        setSusVotes(response.sus_votes);
        setCurrentStatus(response.status);
      } catch (error) {
        setFeedback(error instanceof Error ? error.message : "Vote failed. Try again.");
      }
    });
  }

  const controlsDisabled = isPending || currentStatus === "rejected" || currentStatus === "verified";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => castVote("legit")}
          disabled={controlsDisabled}
          aria-pressed={selection === "legit"}
          className={`flex-1 border-2 px-4 py-3 text-sm font-black uppercase tracking-[0.14em] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${
            selection === "legit"
              ? "border-[#44ff8b] bg-[#103723] text-[#e5ffef]"
              : "border-[#2eaa5f] bg-[#0d281a] text-[#d1ffe1]"
          }`}
        >
          Legit? <span className="ml-2 text-base">{legitVotes}</span>
        </button>
        <button
          type="button"
          onClick={() => castVote("sus")}
          disabled={controlsDisabled}
          aria-pressed={selection === "sus"}
          className={`flex-1 border-2 px-4 py-3 text-sm font-black uppercase tracking-[0.14em] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${
            selection === "sus"
              ? "border-[#ff627a] bg-[#42131c] text-[#fff0f2]"
              : "border-[#c74159] bg-[#2d1117] text-[#ffdfe6]"
          }`}
        >
          Sus <span className="ml-2 text-base">{susVotes}</span>
        </button>
      </div>
      <p className="text-xs uppercase tracking-[0.16em] text-[#98a8e8]">
        {selection === "legit" && "Vote locked. You called it legit."}
        {selection === "sus" && "Vote locked. You called it suspicious."}
        {!selection &&
          currentStatus === "verified" &&
          "This run already cleared the five-legit threshold."}
        {!selection &&
          currentStatus === "pending" &&
          "Five legit votes with a 70% ratio verifies the run."}
        {!selection &&
          currentStatus === "rejected" &&
          "Rejected runs stay visible, but votes are closed here."}
      </p>
      {feedback ? <p className="text-xs uppercase tracking-[0.16em] text-[#ffb9c6]">{feedback}</p> : null}
    </div>
  );
}
