import Link from "next/link";

import { CompletionActions } from "@/components/feed/CompletionActions";
import { VoteButtons } from "@/components/feed/VoteButtons";
import {
  categoryMeta,
  difficultyMeta,
  proofVerdictMeta,
  type CompletionCardData,
} from "@/components/feed/types";

type CompletionCardProps = {
  completion: CompletionCardData;
};

function formatRelativeTime(isoTimestamp: string) {
  const milliseconds = Date.now() - new Date(isoTimestamp).getTime();
  const minutes = Math.max(1, Math.floor(milliseconds / 60000));

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatXp(xpReward: number) {
  return new Intl.NumberFormat("en-US").format(xpReward);
}

export function CompletionCard({ completion }: CompletionCardProps) {
  const category = categoryMeta[completion.category];
  const difficulty = difficultyMeta[completion.difficulty];
  const proofVerdict = proofVerdictMeta[completion.proofVerdict];
  const evidenceBackground = completion.evidenceUrl
    ? `linear-gradient(180deg, rgba(41,23,21,0.08) 0%, rgba(41,23,21,0.62) 100%), url("${completion.evidenceUrl}")`
    : `linear-gradient(135deg, ${completion.evidenceTint} 0%, var(--surface-2) 56%, ${completion.evidenceHighlight} 100%)`;

  return (
    <article className="cabinet-panel grid gap-5 p-5 text-[var(--text)] lg:grid-cols-[1.15fr_0.85fr]">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <Link
              href={`/profile/${completion.handle}`}
              className="inline-flex max-w-full min-w-0 items-center gap-3 text-sm font-display uppercase tracking-[0.18em] text-[var(--text)]"
            >
              <span className="grid h-11 w-11 place-items-center border-[3px] border-black bg-[var(--accent-blue)] text-2xl text-white shadow-[3px_3px_0_0_#000000]">
                {completion.emoji}
              </span>
              <span className="truncate [overflow-wrap:anywhere]">{completion.handle}</span>
            </Link>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              {formatRelativeTime(completion.submittedAt)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`border-[3px] px-3 py-1 text-xs font-display uppercase tracking-[0.14em] shadow-[3px_3px_0_0_#000] ${difficulty.className}`}
            >
              {difficulty.label}
            </span>
            <span
              className={`border-[3px] px-3 py-1 text-xs font-display uppercase tracking-[0.14em] shadow-[3px_3px_0_0_#000] ${category.className}`}
            >
              <span className="mr-2">{category.emoji}</span>
              {category.label}
            </span>
            <span
              className={`border-[3px] px-3 py-1 text-xs font-display uppercase tracking-[0.14em] shadow-[3px_3px_0_0_#000] ${proofVerdict.className}`}
            >
              {proofVerdict.label}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            href={`/quest/${completion.questId}`}
            className="text-xl font-display uppercase tracking-[0.08em] text-[var(--text)] transition-colors hover:text-[var(--accent-red)]"
          >
            {completion.questTitle}
          </Link>
          <p className="text-base leading-7 text-[var(--text-muted)]">
            {completion.questDescription}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-sm font-display uppercase tracking-[0.12em] text-[var(--text)]">
            <span className="border-[3px] border-black bg-[var(--accent-yellow)] px-3 py-2 text-black shadow-[3px_3px_0_0_#000]">
              +{formatXp(completion.xpReward)} XP
            </span>
            <span>{completion.legitVotes + completion.susVotes} votes</span>
          </div>
        </div>

        <div className="border-[3px] border-black bg-[var(--surface-2)] p-4 text-base leading-7 text-[var(--text)]">
          &ldquo;{completion.caption}&rdquo;
        </div>
        {completion.proofReason && completion.proofVerdict !== "unchecked" ? (
          <div className="border-[3px] border-black bg-[var(--surface-3)] p-4 text-sm leading-6 text-[var(--text-muted)]">
            <span className="font-display uppercase tracking-[0.16em] text-[var(--accent-red-dark)]">
              Proof Note:
            </span>{" "}
            {completion.proofReason}
          </div>
        ) : null}

        <CompletionActions
          completionId={completion.id}
          questId={completion.questId}
          questTitle={completion.questTitle}
          handle={completion.handle}
          initialCommentCount={completion.commentCount}
        />
      </div>

      <div className="flex flex-col gap-4">
        <div
          role="img"
          aria-label={completion.evidenceLabel}
          className="relative flex aspect-[4/3] items-end overflow-hidden border-[4px] border-black p-4 shadow-[6px_6px_0_0_#000000]"
          style={{
            backgroundImage: evidenceBackground,
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,transparent_65%,rgba(0,0,0,0.45)_100%)]" />
          <div className="relative flex w-full items-end justify-between gap-3">
            <p className="max-w-[14rem] text-sm font-display uppercase tracking-[0.14em] text-white">
              {completion.evidenceLabel}
            </p>
            <span className="text-4xl">{completion.emoji}</span>
          </div>
        </div>

        <VoteButtons
          completionId={completion.id}
          initialLegit={completion.legitVotes}
          initialSus={completion.susVotes}
          status={completion.status}
          initialVote={completion.userVote ?? null}
        />
      </div>
    </article>
  );
}
