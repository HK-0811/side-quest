import Link from "next/link";

import { ProfileCompletionList } from "@/app/profile/[handle]/ProfileCompletionList";
import { ProfileSummaryCard } from "@/app/profile/[handle]/ProfileSummaryCard";
import {
  getProfileData,
  type ProfileBadge,
  type ProfileCompletion,
  type ProfileData,
} from "@/app/profile/[handle]/mockProfileData";
import { categoryMeta } from "@/components/feed/types";
import {
  COMPLETION_FEED_SELECT,
  type RawCompletionFeedRow,
  mapCompletionFeedRow,
} from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase";
import type { CompletionFeedItem, QuestCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

type ProfilePageProps = {
  params: Promise<{
    handle: string;
  }>;
};

function deriveTitle(totalXp: number) {
  if (totalXp >= 20000) {
    return "Arcade Overlord";
  }

  if (totalXp >= 10000) {
    return "Quest Crusher";
  }

  if (totalXp >= 5000) {
    return "Combo Chaser";
  }

  return "Fresh Challenger";
}

function computeStreakDays(completions: CompletionFeedItem[]) {
  const verifiedDates = [...new Set(
    completions
      .filter((completion) => completion.status === "verified")
      .map((completion) => new Date(completion.created_at).toISOString().slice(0, 10)),
  )].sort((left, right) => right.localeCompare(left));

  if (verifiedDates.length === 0) {
    return 0;
  }

  let streak = 1;

  for (let index = 0; index < verifiedDates.length - 1; index += 1) {
    const current = new Date(`${verifiedDates[index]}T00:00:00Z`);
    const next = new Date(`${verifiedDates[index + 1]}T00:00:00Z`);
    const diffDays = (current.getTime() - next.getTime()) / 86_400_000;

    if (diffDays === 1) {
      streak += 1;
      continue;
    }

    break;
  }

  return streak;
}

function deriveFavoriteCategory(completions: CompletionFeedItem[]): QuestCategory {
  const counts = new Map<QuestCategory, number>();

  for (const completion of completions) {
    counts.set(
      completion.quest.category,
      (counts.get(completion.quest.category) ?? 0) + 1,
    );
  }

  const winner = [...counts.entries()].sort((left, right) => right[1] - left[1])[0]?.[0];

  return winner ?? "adventure";
}

function buildBadges(completions: CompletionFeedItem[], totalXp: number): ProfileBadge[] {
  const badges: ProfileBadge[] = [];
  const verified = completions.filter((completion) => completion.status === "verified");
  const hardVerified = verified.filter((completion) => completion.quest.difficulty === "hard");
  const socialCount = verified.filter((completion) => completion.quest.category === "social").length;

  if (verified.length >= 1) {
    badges.push({
      label: "First Clear",
      description: "Unlocked by getting at least one completion verified.",
    });
  }

  if (hardVerified.length >= 3) {
    badges.push({
      label: "Boss Fight Energy",
      description: "Three or more hard quests have been verified.",
    });
  }

  if (socialCount >= 3) {
    badges.push({
      label: "Crowd Favorite",
      description: "This profile keeps winning social quests and public nerve tests.",
    });
  }

  if (totalXp >= 10000) {
    badges.push({
      label: "XP Banked",
      description: "Five digits of XP means the arcade has started taking this run seriously.",
    });
  }

  return badges.slice(0, 3);
}

function buildNextMilestone(totalXp: number) {
  const checkpoints = [1000, 5000, 10000, 20000, 30000];
  const nextCheckpoint = checkpoints.find((value) => value > totalXp);

  if (!nextCheckpoint) {
    return "You already cleared the current milestone track. Time to set a harder quest diet.";
  }

  return `${nextCheckpoint - totalXp} XP until the next arcade rank threshold.`;
}

function mapCompletionToProfileRow(completion: CompletionFeedItem): ProfileCompletion {
  return {
    id: completion.id,
    questId: completion.quest.id,
    questTitle: completion.quest.title,
    category: completion.quest.category,
    difficulty: completion.quest.difficulty,
    xpAwarded: completion.xp_awarded || completion.quest.xp_reward,
    status: completion.status,
    submittedAt: completion.created_at,
    note: completion.caption ?? "No caption attached to this proof packet.",
  };
}

async function loadLiveProfile(handle: string): Promise<ProfileData> {
  const supabase = createSupabaseServerClient();
  const { data: user, error: userError } = await supabase
    .from("users")
    .select("*")
    .eq("handle", handle)
    .maybeSingle();

  if (userError) {
    throw userError;
  }

  if (!user) {
    throw new Error("Profile not found.");
  }

  const [{ data: leaderboard }, { data: completionRows, error: completionError }] =
    await Promise.all([
      supabase.from("leaderboard").select("*").eq("id", user.id).maybeSingle(),
      supabase
        .from("completions")
        .select(COMPLETION_FEED_SELECT)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .range(0, 19),
    ]);

  if (completionError) {
    throw completionError;
  }

  const completions = ((completionRows ?? []) as RawCompletionFeedRow[]).map((row) =>
    mapCompletionFeedRow(row),
  );
  const favoriteCategory = deriveFavoriteCategory(completions);
  const verifiedCount =
    leaderboard?.completed_quests ??
    completions.filter((completion) => completion.status === "verified").length;
  const pendingCount = completions.filter((completion) => completion.status === "pending").length;
  const legitRate =
    completions.length === 0
      ? 0
      : Math.round((verifiedCount / completions.length) * 100);

  return {
    handle: user.handle,
    emoji: user.emoji,
    title: deriveTitle(user.total_xp),
    rank: leaderboard?.rank ?? 999,
    totalXp: user.total_xp,
    verifiedQuests: verifiedCount,
    pendingQuests: pendingCount,
    streakDays: computeStreakDays(completions),
    legitRate,
    favoriteCategory,
    bio: `${user.handle} is building XP primarily through ${categoryMeta[favoriteCategory].label.toLowerCase()} quests and verified receipts.`,
    nextMilestone: buildNextMilestone(user.total_xp),
    badges: buildBadges(completions, user.total_xp),
    recentCompletions: completions.map(mapCompletionToProfileRow),
  };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { handle } = await params;
  let profile: ProfileData;
  let isPreview = false;

  try {
    profile = await loadLiveProfile(decodeURIComponent(handle));
  } catch {
    profile = getProfileData(decodeURIComponent(handle));
    isPreview = true;
  }

  return (
    <main className="min-h-screen bg-[#0a0e27] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        {isPreview ? (
          <section className="border-4 border-[#ffd84d] bg-[#43340d] p-4 text-[#fff5c2] shadow-[6px_6px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.28em]">Preview Mode</p>
            <p className="mt-2 text-base leading-7">
              This profile is rendering from preview data until the users, completions, and leaderboard
              tables are live in Supabase.
            </p>
          </section>
        ) : null}

        <ProfileSummaryCard profile={profile} />

        <section className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <div className="grid gap-6">
            <section className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Trophy Case
              </p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {profile.badges.map((badge) => (
                  <article
                    key={badge.label}
                    className="border-2 border-[#2c3674] bg-[#0d1230] p-4"
                  >
                    <h2 className="text-sm font-black uppercase tracking-[0.16em] text-white">
                      {badge.label}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-[#ced8ff]">
                      {badge.description}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                    Recent Runs
                  </p>
                  <h2 className="mt-2 text-2xl font-black uppercase tracking-[0.1em] text-white">
                    Completion Log
                  </h2>
                </div>
                <Link
                  href="/feed"
                  className="border-2 border-[#00f5d4] bg-[#0c3840] px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-[#ddfffa] shadow-[4px_4px_0_0_#000000]"
                >
                  Back To Feed
                </Link>
              </div>
              <ProfileCompletionList completions={profile.recentCompletions} />
            </section>
          </div>

          <aside className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <section className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Next Milestone
              </p>
              <p className="mt-4 text-lg leading-8 text-[#ced8ff]">
                {profile.nextMilestone}
              </p>
            </section>
            <section className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Profile Note
              </p>
              <p className="mt-4 text-lg leading-8 text-[#ced8ff]">
                Identity stays anonymous and browser-bound, but the profile page now reads real XP and
                completion history whenever the backend is live.
              </p>
            </section>
          </aside>
        </section>
      </div>
    </main>
  );
}
