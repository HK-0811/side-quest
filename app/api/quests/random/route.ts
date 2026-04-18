import { NextRequest } from "next/server";

import { QUEST_WITH_SUBMITTER_SELECT, type RawQuestWithSubmitter, mapQuestWithSubmitter } from "@/lib/db";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase";
import { ApiRouteError, handleRouteError, jsonResponse, parseSearchParams } from "@/lib/server";
import { randomQuestQuerySchema } from "@/lib/validators";

const previewQuests = [
  {
    id: "preview-midnight-stair-sprint",
    title: "Midnight Stair Sprint",
    description: "Find a public staircase after dark and climb it twice without touching your phone.",
    difficulty: "hard",
    category: "physical",
    xp_reward: 3200,
    rules: "Two full climbs. No phone. One continuous run.",
    proof_required: "Top-platform photo with the staircase visible behind you.",
    submitter_handle: "rocket_ritu",
  },
  {
    id: "preview-map-your-mood",
    title: "Map Your Mood",
    description: "Draw your current mood as a fake city map with districts, hazards, and one safe place.",
    difficulty: "easy",
    category: "mental",
    xp_reward: 240,
    rules: "Include at least three labeled districts and one route between them.",
    proof_required: "Photo of the final map with one close-up of the best district name.",
    submitter_handle: "glitch_guru",
  },
  {
    id: "preview-park-route",
    title: "Random Park Route",
    description: "Let a coin flip decide every turn during a fifteen-minute walk through a park.",
    difficulty: "medium",
    category: "adventure",
    xp_reward: 1120,
    rules: "Follow the coin. No taking the obvious route on purpose.",
    proof_required: "Wide photo with your endpoint and one detail from the route.",
    submitter_handle: "mossboss",
  },
  {
    id: "preview-pocket-library-poem",
    title: "Pocket Library Poem",
    description: "Write a four-line poem inspired by the first random book cover you see in a library.",
    difficulty: "easy",
    category: "creative",
    xp_reward: 180,
    rules: "No changing the first book once you commit.",
    proof_required: "Photo of the poem next to the source book cover.",
    submitter_handle: "inkbyte",
  },
  {
    id: "preview-compliment-stranger-shoes",
    title: "Compliment Stranger Shoes",
    description: "Start a short, kind conversation by complimenting a stranger's shoes.",
    difficulty: "medium",
    category: "social",
    xp_reward: 870,
    rules: "The compliment must be real and start a genuine exchange.",
    proof_required: "Caption describing the conversation and a contextual street or cafe shot.",
    submitter_handle: "foxmode",
  },
] as const;

function getPreviewQuest(filters: { difficulty?: string; category?: string }) {
  const matches = previewQuests.filter((quest) => {
    const difficultyMatch = !filters.difficulty || quest.difficulty === filters.difficulty;
    const categoryMatch = !filters.category || quest.category === filters.category;

    return difficultyMatch && categoryMatch;
  });

  if (matches.length === 0) {
    return null;
  }

  return matches[Math.floor(Math.random() * matches.length)] ?? null;
}

export async function GET(request: NextRequest) {
  try {
    const query = parseSearchParams(request, randomQuestQuerySchema);
    const supabase = createSupabaseServerClient();

    let countQuery = supabase.from("quests").select("id", { count: "exact", head: true }).eq("status", "approved");

    if (query.difficulty) {
      countQuery = countQuery.eq("difficulty", query.difficulty);
    }

    if (query.category) {
      countQuery = countQuery.eq("category", query.category);
    }

    const { count, error: countError } = await countQuery;

    if (countError) {
      throw new ApiRouteError(
        500,
        countError.code ?? "QUEST_COUNT_FAILED",
        countError.message,
        countError.details,
      );
    }

    if (!count) {
      return jsonResponse({ quest: getPreviewQuest(query) });
    }

    const randomOffset = Math.floor(Math.random() * count);

    let questQuery = supabase
      .from("quests")
      .select(QUEST_WITH_SUBMITTER_SELECT)
      .eq("status", "approved")
      .order("id", { ascending: true })
      .range(randomOffset, randomOffset);

    if (query.difficulty) {
      questQuery = questQuery.eq("difficulty", query.difficulty);
    }

    if (query.category) {
      questQuery = questQuery.eq("category", query.category);
    }

    const { data, error } = await questQuery;

    if (error) {
      throw new ApiRouteError(500, error.code ?? "QUEST_LOOKUP_FAILED", error.message, error.details);
    }

    const quest = ((data ?? [])[0] ?? null) as RawQuestWithSubmitter | null;

    if (!quest) {
      return jsonResponse({ quest: null });
    }

    const adminClient = createSupabaseAdminClient();
    const { error: updateError } = await adminClient
      .from("quests")
      .update({ times_shown: quest.times_shown + 1 })
      .eq("id", quest.id);

    if (updateError) {
      throw new ApiRouteError(
        500,
        updateError.code ?? "QUEST_TRACKING_FAILED",
        updateError.message,
        updateError.details,
      );
    }

    const mappedQuest = mapQuestWithSubmitter(quest);

    return jsonResponse({
      quest: {
        ...mappedQuest,
        times_shown: quest.times_shown + 1,
        submitter_handle: mappedQuest.submitted_by_user?.handle ?? "system",
      },
    });
  } catch (error) {
    if (
      error instanceof ApiRouteError &&
      (error.code === "QUEST_COUNT_FAILED" || error.code === "QUEST_LOOKUP_FAILED")
    ) {
      const query = parseSearchParams(request, randomQuestQuerySchema);
      return jsonResponse({ quest: getPreviewQuest(query) });
    }

    return handleRouteError(error);
  }
}
