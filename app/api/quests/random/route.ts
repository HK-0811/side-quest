import { NextRequest } from "next/server";

import { QUEST_WITH_SUBMITTER_SELECT, type RawQuestWithSubmitter, mapQuestWithSubmitter } from "@/lib/db";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase";
import { ApiRouteError, handleRouteError, jsonResponse, parseSearchParams } from "@/lib/server";
import { randomQuestQuerySchema } from "@/lib/validators";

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
      return jsonResponse({ quest: null });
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

    return jsonResponse({
      quest: {
        ...mapQuestWithSubmitter(quest),
        times_shown: quest.times_shown + 1,
      },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
