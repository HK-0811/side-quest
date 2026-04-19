"use client";

import { useState, useTransition } from "react";

import { ApiClientError, apiPost } from "@/lib/api";
import { clearStoredIdentity } from "@/lib/identity";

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
  const [voteState, setVoteState] = useState(() => ({
    legitVotes: initialLegit,
    susVotes: initialSus,
    selection: initialVote,
    currentStatus: status,
  }));
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { legitVotes, susVotes, selection, currentStatus } = voteState;

  function castVote(nextVote: Exclude<VoteChoice, null>) {
    if (selection) {
      return;
    }

    startTransition(async () => {
      setFeedback(null);

      if (!completionId) {
        setFeedback("This replay is missing its vote route.");
        return;
      }

      try {
        const result = await apiPost<{
          legit_votes: number;
          sus_votes: number;
          status: CompletionStatus;
        }>(`/api/completions/${completionId}/vote`, {
          vote: nextVote,
        });

        setVoteState({
          legitVotes: result.legit_votes,
          susVotes: result.sus_votes,
          selection: nextVote,
          currentStatus: result.status,
        });
        setFeedback("Crowd call locked in.");
      } catch (error) {
        if (error instanceof ApiClientError) {
          if (error.code === "UNKNOWN_USER" || error.code === "USER_REQUIRED") {
            clearStoredIdentity();
            setFeedback("Your player tag expired from an older build. Pick a fresh tag before voting.");
            return;
          }

          setFeedback(error.message);
          return;
        }

        setFeedback("Vote failed. Try again.");
      }
    });
  }

  const controlsDisabled = isPending || Boolean(selection);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => castVote("legit")}
          disabled={controlsDisabled}
          aria-pressed={selection === "legit"}
          className={`flex-1 border-[3px] px-4 py-3 text-sm font-display uppercase tracking-[0.14em] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${
            selection === "legit"
              ? "border-black bg-[var(--accent-yellow)] text-black shadow-[4px_4px_0_0_#000]"
              : "border-black bg-[var(--surface-2)] text-[var(--text)]"
          }`}
        >
          Legit? <span className="ml-2 text-base">{legitVotes}</span>
        </button>
        <button
          type="button"
          onClick={() => castVote("sus")}
          disabled={controlsDisabled}
          aria-pressed={selection === "sus"}
          className={`flex-1 border-[3px] px-4 py-3 text-sm font-display uppercase tracking-[0.14em] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${
            selection === "sus"
              ? "border-black bg-[var(--accent-red)] text-white shadow-[4px_4px_0_0_#000]"
              : "border-black bg-[var(--surface-3)] text-[var(--text)]"
          }`}
        >
          Sus <span className="ml-2 text-base">{susVotes}</span>
        </button>
      </div>
      <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
        {selection === "legit" && "Vote locked. You called it legit."}
        {selection === "sus" && "Vote locked. You called it suspicious."}
        {!selection &&
          currentStatus === "verified" &&
          "This replay is already verified, but you can still add your vote."}
        {!selection &&
          currentStatus === "pending" &&
          "Add your call to the crowd vote."}
        {!selection &&
          currentStatus === "rejected" &&
          "This replay is currently rejected, but you can still add your vote."}
      </p>
      {feedback ? (
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent-red-dark)]">{feedback}</p>
      ) : null}
    </div>
  );
}
