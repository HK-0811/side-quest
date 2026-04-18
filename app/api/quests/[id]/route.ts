import { NextRequest } from "next/server";

import { COMPLETION_FEED_SELECT, QUEST_WITH_SUBMITTER_SELECT, type RawCompletionFeedRow, type RawQuestWithSubmitter, mapCompletionFeedRow, mapQuestWithSubmitter } from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase";
import {
  ApiRouteError,
  assertFound,
  handleRouteError,
  jsonResponse,
  requireUuidRouteParam,
} from "@/lib/server";

export async function GET(
  _request: NextRequest,
  context: { params?: Promise<Record<string, string | string[] | undefined>> },
) {
  try {
    const questId = await requireUuidRouteParam(context.params, "id", "INVALID_QUEST_ID");
    const supabase = createSupabaseServerClient();

    const [{ data: quest, error: questError }, { data: stats, error: statsError }, { data: completionRows, error: completionError }] =
      await Promise.all([
        supabase.from("quests").select(QUEST_WITH_SUBMITTER_SELECT).eq("id", questId).maybeSingle(),
        supabase.from("quest_stats").select("*").eq("id", questId).maybeSingle(),
        supabase
          .from("completions")
          .select(COMPLETION_FEED_SELECT)
          .eq("quest_id", questId)
          .order("created_at", { ascending: false })
          .range(0, 11),
      ]);

    if (questError) {
      throw new ApiRouteError(500, questError.code ?? "QUEST_LOOKUP_FAILED", questError.message, questError.details);
    }

    if (statsError) {
      throw new ApiRouteError(500, statsError.code ?? "QUEST_STATS_FAILED", statsError.message, statsError.details);
    }

    if (completionError) {
      throw new ApiRouteError(
        500,
        completionError.code ?? "QUEST_COMPLETIONS_FAILED",
        completionError.message,
        completionError.details,
      );
    }

    assertFound(quest, "QUEST_NOT_FOUND", "Quest not found.");

    return jsonResponse({
      quest: mapQuestWithSubmitter(quest as RawQuestWithSubmitter),
      stats: stats ?? null,
      completions: ((completionRows ?? []) as RawCompletionFeedRow[]).map((row) =>
        mapCompletionFeedRow(row),
      ),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
