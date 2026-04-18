import Link from "next/link";

import { VoteButtons } from "@/components/feed/VoteButtons";
import {
  categoryMeta,
  difficultyMeta,
  statusMeta,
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
  const status = statusMeta[completion.status];
  const evidenceBackground = completion.evidenceUrl
    ? `linear-gradient(180deg, rgba(10,14,39,0.18) 0%, rgba(10,14,39,0.76) 100%), url("${completion.evidenceUrl}")`
    : `linear-gradient(135deg, ${completion.evidenceTint} 0%, #0b1028 56%, ${completion.evidenceHighlight} 100%)`;

  return (
    <article className="grid gap-5 border-4 border-black bg-[#151a3d] p-5 text-white shadow-[6px_6px_0_0_#020817] lg:grid-cols-[1.15fr_0.85fr]">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <Link
              href={`/profile/${completion.handle}`}
              className="inline-flex max-w-full min-w-0 items-center gap-3 text-sm font-black uppercase tracking-[0.18em] text-[#dfe5ff]"
            >
              <span className="grid h-11 w-11 place-items-center border-2 border-black bg-[#202a66] text-2xl shadow-[3px_3px_0_0_#000000]">
                {completion.emoji}
              </span>
              <span className="truncate [overflow-wrap:anywhere]">{completion.handle}</span>
            </Link>
            <p className="mt-2 text-sm text-[#aab9f7]">
              {formatRelativeTime(completion.submittedAt)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${difficulty.className}`}
            >
              {difficulty.label}
            </span>
            <span
              className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${category.className}`}
            >
              <span className="mr-2">{category.emoji}</span>
              {category.label}
            </span>
            <span
              className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${status.className}`}
            >
              {status.label}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            href={`/quest/${completion.questId}`}
            className="text-xl font-black uppercase tracking-[0.1em] text-[#ffffff] transition-colors hover:text-[#00f5d4]"
          >
            {completion.questTitle}
          </Link>
          <p className="text-base leading-7 text-[#d0d9ff]">
            {completion.questDescription}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-sm font-black uppercase tracking-[0.12em] text-[#c0cbff]">
            <span className="border-2 border-[#ffd84d] bg-[#43340d] px-3 py-2 text-[#fff5c2]">
              +{formatXp(completion.xpReward)} XP
            </span>
            <span>{completion.commentCount} comments</span>
            <span>{completion.legitVotes + completion.susVotes} crowd checks</span>
          </div>
        </div>

        <div className="border-2 border-[#2c3674] bg-[#0e1332] p-4 text-base leading-7 text-[#edf1ff]">
          &ldquo;{completion.caption}&rdquo;
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="border-2 border-[#34418b] bg-[#1b2150] px-4 py-2 text-sm font-black uppercase tracking-[0.14em] text-[#e3e7ff]"
          >
            Drop Comment
          </button>
          <button
            type="button"
            className="border-2 border-[#34418b] bg-[#1b2150] px-4 py-2 text-sm font-black uppercase tracking-[0.14em] text-[#e3e7ff]"
          >
            Share Replay
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div
          role="img"
          aria-label={completion.evidenceLabel}
          className="relative flex aspect-[4/3] items-end overflow-hidden border-4 border-black p-4 shadow-[6px_6px_0_0_#000000]"
          style={{
            backgroundImage: evidenceBackground,
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,transparent_72%,rgba(0,0,0,0.45)_100%)]" />
          <div className="relative flex w-full items-end justify-between gap-3">
            <p className="max-w-[14rem] text-sm font-black uppercase tracking-[0.14em] text-white">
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
