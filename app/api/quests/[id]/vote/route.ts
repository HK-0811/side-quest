import { NextRequest } from "next/server";

import { createSupabaseAdminClient } from "@/lib/supabase";
import {
  ApiRouteError,
  assertFound,
  assertNotSelfAction,
  handleRouteError,
  jsonResponse,
  requireUser,
  requireUuidRouteParam,
} from "@/lib/server";

export async function POST(
  request: NextRequest,
  context: { params?: Promise<Record<string, string | string[] | undefined>> },
) {
  try {
    const user = await requireUser(request);
    const questId = await requireUuidRouteParam(context.params, "id", "INVALID_QUEST_ID");
    const adminClient = createSupabaseAdminClient();

    const { data: quest, error: questError } = await adminClient
      .from("quests")
      .select("id, status, submitted_by, upvotes")
      .eq("id", questId)
      .maybeSingle();

    if (questError) {
      throw new ApiRouteError(500, questError.code ?? "QUEST_LOOKUP_FAILED", questError.message, questError.details);
    }

    assertFound(quest, "QUEST_NOT_FOUND", "Quest not found.");

    if (quest.status !== "pending") {
      throw new ApiRouteError(409, "QUEST_NOT_OPEN_FOR_VOTING", "Only pending quests can be upvoted.");
    }

    assertNotSelfAction(
      user.id,
      quest.submitted_by,
      "SELF_VOTE_NOT_ALLOWED",
      "You cannot vote on your own quest submission.",
    );

    const { error: voteError } = await adminClient.from("quest_votes").insert({
      user_id: user.id,
      quest_id: questId,
    });

    if (voteError) {
      if (voteError.code === "23505") {
        throw new ApiRouteError(409, "DUPLICATE_VOTE", "You have already voted on this quest.");
      }

      throw new ApiRouteError(500, voteError.code ?? "QUEST_VOTE_FAILED", voteError.message, voteError.details);
    }

    const { data: updatedQuest, error: updatedQuestError } = await adminClient
      .from("quests")
      .select("upvotes, status")
      .eq("id", questId)
      .single();

    if (updatedQuestError) {
      throw new ApiRouteError(
        500,
        updatedQuestError.code ?? "QUEST_REFRESH_FAILED",
        updatedQuestError.message,
        updatedQuestError.details,
      );
    }

    return jsonResponse(updatedQuest);
  } catch (error) {
    return handleRouteError(error);
  }
}
