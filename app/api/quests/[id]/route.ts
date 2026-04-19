import { NextRequest } from "next/server";

import {
  COMPLETION_FEED_SELECT,
  QUEST_WITH_SUBMITTER_SELECT,
  type RawCompletionFeedRow,
  type RawQuestWithSubmitter,
  mapCompletionFeedRow,
  mapQuestWithSubmitter,
} from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase";
import {
  ApiRouteError,
  assertFound,
  getRequestUserId,
  handleRouteError,
  jsonResponse,
  requireUuidRouteParam,
} from "@/lib/server";

export async function GET(
  request: NextRequest,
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

    const requestUserId = getRequestUserId(request);
    const completionIds = ((completionRows ?? []) as RawCompletionFeedRow[]).map((row) => row.id);
    const userVoteMap = new Map<string, "legit" | "sus">();

    if (requestUserId && completionIds.length > 0) {
      const { data: voteRows, error: voteError } = await supabase
        .from("completion_votes")
        .select("completion_id, vote")
        .eq("user_id", requestUserId)
        .in("completion_id", completionIds);

      if (voteError) {
        throw new ApiRouteError(
          500,
          voteError.code ?? "COMPLETION_VOTES_LOOKUP_FAILED",
          voteError.message,
          voteError.details,
        );
      }

      for (const voteRow of voteRows ?? []) {
        userVoteMap.set(voteRow.completion_id, voteRow.vote);
      }
    }

    return jsonResponse({
      quest: mapQuestWithSubmitter(quest as RawQuestWithSubmitter),
      stats: stats ?? null,
      completions: ((completionRows ?? []) as RawCompletionFeedRow[]).map((row) =>
        mapCompletionFeedRow(row, userVoteMap.get(row.id) ?? null),
      ),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
