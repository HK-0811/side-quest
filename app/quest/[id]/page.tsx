import Link from "next/link";

import { QuestCompletionPanel } from "@/app/quest/[id]/QuestCompletionPanel";
import { getQuestDetail } from "@/app/quest/[id]/mockQuestData";
import { categoryMeta, difficultyMeta } from "@/components/feed/types";
import {
  QUEST_WITH_SUBMITTER_SELECT,
  type RawQuestWithSubmitter,
  mapQuestWithSubmitter,
} from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type QuestPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type LiveQuestView = ReturnType<typeof getQuestDetail> & {
  isPreview: boolean;
};

function formatXp(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function estimateTime(difficulty: "easy" | "medium" | "hard") {
  if (difficulty === "hard") {
    return "30-60 min";
  }

  if (difficulty === "medium") {
    return "15-30 min";
  }

  return "5-15 min";
}

function splitGuideText(value: string | null | undefined, fallback: string[]) {
  if (!value) {
    return fallback;
  }

  const parts = value
    .split(/\r?\n|(?<=\.)\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return parts.length > 0 ? parts : fallback;
}

async function loadLiveQuest(id: string): Promise<LiveQuestView> {
  const supabase = createSupabaseServerClient();
  const [{ data: questRow, error: questError }, { data: stats, error: statsError }] =
    await Promise.all([
      supabase.from("quests").select(QUEST_WITH_SUBMITTER_SELECT).eq("id", id).maybeSingle(),
      supabase.from("quest_stats").select("*").eq("id", id).maybeSingle(),
    ]);

  if (questError) {
    throw questError;
  }

  if (statsError) {
    throw statsError;
  }

  if (!questRow) {
    throw new Error("Quest not found.");
  }

  const quest = mapQuestWithSubmitter(questRow as RawQuestWithSubmitter);
  const totalAttempts = stats?.total_attempts ?? 0;
  const verifiedCompletions = stats?.verified_completions ?? 0;

  return {
    id: quest.id,
    title: quest.title,
    description: quest.description,
    difficulty: quest.difficulty,
    category: quest.category,
    xpReward: quest.xp_reward,
    rules: splitGuideText(quest.rules, [
      "Complete the prompt in one honest run.",
      "Keep the proof readable enough for strangers to verify.",
    ]),
    proofIdeas: splitGuideText(quest.proof_required, [
      "One clear photo of the result.",
      "One environmental clue that proves where it happened.",
    ]),
    status: quest.status === "approved" ? "approved" : "pending",
    submitter: {
      handle: quest.submitted_by_user?.handle ?? "system",
      emoji: quest.submitted_by_user?.emoji ?? "🎮",
    },
    timeEstimate: estimateTime(quest.difficulty),
    completions: totalAttempts,
    legitRate:
      totalAttempts === 0 ? 0 : Math.round((verifiedCompletions / totalAttempts) * 100),
    rumor:
      quest.status === "pending"
        ? "This quest is still fighting for approval. Upvotes push it into the live generator."
        : "Approved quests with better proof prompts tend to earn faster legit votes.",
    isPreview: false,
  };
}

export default async function QuestDetailPage({ params }: QuestPageProps) {
  const { id } = await params;
  let quest: LiveQuestView;

  try {
    quest = await loadLiveQuest(decodeURIComponent(id));
  } catch {
    quest = {
      ...getQuestDetail(decodeURIComponent(id)),
      isPreview: true,
    };
  }

  return (
    <main className="min-h-screen bg-[#0a0e27] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        {quest.isPreview ? (
          <section className="border-4 border-[#ffd84d] bg-[#43340d] p-4 text-[#fff5c2] shadow-[6px_6px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.28em]">Preview Mode</p>
            <p className="mt-2 text-base leading-7">
              This quest detail page is using preview content until the Supabase schema and seed data
              are applied.
            </p>
          </section>
        ) : null}

        <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="border-4 border-black bg-[#151a3d] p-6 shadow-[8px_8px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.32em] text-[#00f5d4]">
              Quest Detail
            </p>
            <h1 className="mt-4 text-3xl font-black uppercase tracking-[0.12em] text-white sm:text-5xl">
              {quest.title}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#ced8ff]">
              {quest.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span
                className={`border-2 px-3 py-2 text-xs font-black uppercase tracking-[0.14em] ${difficultyMeta[quest.difficulty].className}`}
              >
                {difficultyMeta[quest.difficulty].label}
              </span>
              <span
                className={`border-2 px-3 py-2 text-xs font-black uppercase tracking-[0.14em] ${categoryMeta[quest.category].className}`}
              >
                {categoryMeta[quest.category].emoji} {categoryMeta[quest.category].label}
              </span>
              <span className="border-2 border-[#ffd84d] bg-[#43340d] px-3 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#fff5c2]">
                {formatXp(quest.xpReward)} XP
              </span>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/feed"
                className="border-2 border-[#00f5d4] bg-[#0c3840] px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-[#ddfffa] shadow-[4px_4px_0_0_#000000]"
              >
                Watch Similar Runs
              </Link>
              <Link
                href={`/profile/${quest.submitter.handle}`}
                className="border-2 border-[#ffd84d] bg-[#4b3a0e] px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-[#fff4c2] shadow-[4px_4px_0_0_#000000]"
              >
                Inspect Creator
              </Link>
            </div>
          </div>

          <aside className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Time Estimate
              </p>
              <p className="mt-3 text-3xl font-black text-white">{quest.timeEstimate}</p>
            </div>
            <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Completed
              </p>
              <p className="mt-3 text-3xl font-black text-white">{quest.completions}</p>
            </div>
            <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Legit Rate
              </p>
              <p className="mt-3 text-3xl font-black text-[#44ff8b]">{quest.legitRate}%</p>
            </div>
          </aside>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_0.95fr]">
          <div className="grid gap-6">
            <section className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Rules
              </p>
              <ul className="mt-4 space-y-3 text-base leading-7 text-[#d5defe]">
                {quest.rules.map((rule) => (
                  <li key={rule}>- {rule}</li>
                ))}
              </ul>
            </section>

            <section className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Proof Intel
              </p>
              <ul className="mt-4 space-y-3 text-base leading-7 text-[#d5defe]">
                {quest.proofIdeas.map((idea) => (
                  <li key={idea}>- {idea}</li>
                ))}
              </ul>
            </section>

            <section className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Rumor Mill
              </p>
              <p className="mt-4 text-lg leading-8 text-[#ced8ff]">{quest.rumor}</p>
            </section>
          </div>

          <QuestCompletionPanel
            questId={quest.id}
            questTitle={quest.title}
            proofIdeas={quest.proofIdeas}
          />
        </section>
      </div>
    </main>
  );
}
