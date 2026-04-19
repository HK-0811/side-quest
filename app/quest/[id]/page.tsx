import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { QuestCompletionPanel } from "@/app/quest/[id]/QuestCompletionPanel";
import { categoryMeta, difficultyMeta } from "@/components/feed/types";
import {
  COMPLETION_FEED_SELECT,
  QUEST_WITH_SUBMITTER_SELECT,
  type RawCompletionFeedRow,
  type RawQuestWithSubmitter,
  mapCompletionFeedRow,
  mapQuestWithSubmitter,
} from "@/lib/db";
import { buildAbsoluteUrl } from "@/lib/server";
import { createSupabaseServerClient } from "@/lib/supabase";

type QuestPageProps = {
  params: Promise<{
    id: string;
  }>;
};

function formatXp(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function proofVerdictLabel(verdict: string | null) {
  switch (verdict) {
    case "match":
      return "Strong Match";
    case "unclear":
      return "Needs Clearer Proof";
    case "mismatch":
      return "Weak Match";
    default:
      return "Community Review";
  }
}

async function getQuestPageData(questId: string) {
  const supabase = createSupabaseServerClient();

  const [{ data: questRow, error: questError }, { data: completionRows, error: completionError }] =
    await Promise.all([
      supabase.from("quests").select(QUEST_WITH_SUBMITTER_SELECT).eq("id", questId).maybeSingle(),
      supabase
        .from("completions")
        .select(COMPLETION_FEED_SELECT)
        .eq("quest_id", questId)
        .order("created_at", { ascending: false })
        .range(0, 5),
    ]);

  if (questError) {
    throw new Error(questError.message);
  }

  if (completionError) {
    throw new Error(completionError.message);
  }

  if (!questRow) {
    return null;
  }

  return {
    quest: mapQuestWithSubmitter(questRow as RawQuestWithSubmitter),
    completions: ((completionRows ?? []) as RawCompletionFeedRow[]).map((row) =>
      mapCompletionFeedRow(row),
    ),
  };
}

export async function generateMetadata({ params }: QuestPageProps): Promise<Metadata> {
  const { id } = await params;
  const questId = decodeURIComponent(id);
  const data = await getQuestPageData(questId);

  if (!data) {
    return {
      title: "Quest Not Found",
      description: "This side quest could not be found.",
    };
  }

  const shareImageUrl = buildAbsoluteUrl(
    `/quest/${encodeURIComponent(questId)}/opengraph-image`,
  );
  const questUrl = buildAbsoluteUrl(`/quest/${encodeURIComponent(questId)}`);

  return {
    title: data.quest.title,
    description: data.quest.description,
    openGraph: {
      title: data.quest.title,
      description: data.quest.description,
      url: questUrl,
      type: "article",
      images: [
        {
          url: shareImageUrl,
          width: 1200,
          height: 630,
          alt: data.quest.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: data.quest.title,
      description: data.quest.description,
      images: [shareImageUrl],
    },
  };
}

export default async function QuestDetailPage({ params }: QuestPageProps) {
  const { id } = await params;
  const questId = decodeURIComponent(id);
  const data = await getQuestPageData(questId);

  if (!data) {
    notFound();
  }

  const { quest, completions } = data;
  const rules = quest.rules
    ? quest.rules
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean)
    : ["Do the quest cleanly in one real attempt."];
  const proofIdeas = quest.proof_required
    ? quest.proof_required
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean)
    : ["Show one clear image that proves the quest actually happened."];

  return (
    <main className="min-h-screen bg-transparent px-4 py-8 text-[var(--text)] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="cabinet-panel overflow-hidden p-0">
            <div className="brick-pattern px-6 py-4 text-white">
              <p className="font-display text-[0.6rem] uppercase tracking-[0.28em]">
                Mission Briefing
              </p>
            </div>
            <div className="p-6">
              <h1 className="font-display text-3xl leading-tight sm:text-5xl">{quest.title}</h1>
              <p className="mt-4 max-w-2xl text-[1.05rem] leading-7 text-[var(--text-muted)] sm:text-[1.18rem]">
                {quest.description}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <span
                  className={`border-[3px] px-3 py-2 text-xs font-display uppercase tracking-[0.16em] shadow-[4px_4px_0_0_#000] ${difficultyMeta[quest.difficulty].className}`}
                >
                  {difficultyMeta[quest.difficulty].label}
                </span>
                <span
                  className={`border-[3px] px-3 py-2 text-xs font-display uppercase tracking-[0.16em] shadow-[4px_4px_0_0_#000] ${categoryMeta[quest.category].className}`}
                >
                  {categoryMeta[quest.category].emoji} {categoryMeta[quest.category].label}
                </span>
                <span className="border-[3px] border-black bg-[var(--accent-yellow)] px-3 py-2 text-xs font-display uppercase tracking-[0.16em] text-black shadow-[4px_4px_0_0_#000]">
                  {formatXp(quest.xp_reward)} XP
                </span>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="btn-3d btn-secondary px-4 py-3 font-display text-[0.62rem] uppercase tracking-[0.16em]"
                >
                  Back Home
                </Link>
                <span className="border-[3px] border-black bg-[var(--surface-3)] px-4 py-3 font-display text-[0.62rem] uppercase tracking-[0.16em] shadow-[4px_4px_0_0_#000]">
                  By {quest.submitted_by_user?.handle ?? "sidequest_ops"}
                </span>
              </div>
            </div>
          </div>

          <aside className="grid gap-4">
            <div className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Quest Status
              </p>
              <p className="mt-3 text-[1.1rem] leading-7 text-[var(--text)]">
                This quest is live. Finish it once, upload a proof photo, and lock your clear.
              </p>
            </div>
            <div className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Recent Attempts
              </p>
              <p className="mt-3 text-[1.1rem] leading-7 text-[var(--text)]">
                {completions.length === 0
                  ? "You could be the first replay on this card."
                  : `${completions.length} replay${completions.length === 1 ? "" : "s"} already on record.`}
              </p>
            </div>
          </aside>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_0.95fr]">
          <div className="grid gap-6">
            <section className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Rules
              </p>
              <ul className="mt-4 space-y-3 text-[1rem] leading-7 text-[var(--text)] sm:text-[1.08rem]">
                {rules.map((rule) => (
                  <li key={rule}>- {rule}</li>
                ))}
              </ul>
            </section>

            <section className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Proof Hints
              </p>
              <ul className="mt-4 space-y-3 text-[1rem] leading-7 text-[var(--text)] sm:text-[1.08rem]">
                {proofIdeas.map((idea) => (
                  <li key={idea}>- {idea}</li>
                ))}
              </ul>
            </section>

            <section className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Community Proof
              </p>
              {completions.length === 0 ? (
                <p className="mt-4 text-[1.05rem] leading-7 text-[var(--text-muted)] sm:text-[1.15rem]">
                  No one has posted a replay yet. First one gets the whole screen.
                </p>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {completions.map((completion) => (
                    <article key={completion.id} className="cabinet-panel p-3 text-[var(--text)]">
                      <div
                        className="aspect-[4/3] border-[3px] border-black bg-[var(--surface-2)] bg-cover bg-center"
                        style={{
                          backgroundImage: completion.evidence_urls[0]
                            ? `url("${completion.evidence_urls[0]}")`
                            : undefined,
                        }}
                      />
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-display uppercase tracking-[0.14em] text-[var(--text)]">
                          {completion.user.handle}
                        </p>
                        <span className="text-2xl">{completion.user.emoji}</span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
                        {completion.caption ?? "Replay posted without a caption."}
                      </p>
                      <p className="mt-3 text-xs font-display uppercase tracking-[0.16em] text-[var(--accent-red-dark)]">
                        {proofVerdictLabel(completion.proof_verdict)}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>

          <QuestCompletionPanel
            questId={quest.id}
            questTitle={quest.title}
            proofIdeas={proofIdeas}
          />
        </section>
      </div>
    </main>
  );
}
