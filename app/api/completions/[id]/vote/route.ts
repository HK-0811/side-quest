import { NextRequest } from "next/server";

import { createSupabaseAdminClient } from "@/lib/supabase";
import {
  ApiRouteError,
  assertFound,
  assertNotSelfAction,
  handleRouteError,
  jsonResponse,
  parseJsonBody,
  requireUser,
  requireUuidRouteParam,
} from "@/lib/server";
import { voteSchema } from "@/lib/validators";

export async function POST(
  request: NextRequest,
  context: { params?: Promise<Record<string, string | string[] | undefined>> },
) {
  try {
    const user = await requireUser(request);
    const completionId = await requireUuidRouteParam(context.params, "id", "INVALID_COMPLETION_ID");
    const body = await parseJsonBody(request, voteSchema);
    const adminClient = createSupabaseAdminClient();

    const { data: completion, error: completionError } = await adminClient
      .from("completions")
      .select("id, user_id, status, legit_votes, sus_votes")
      .eq("id", completionId)
      .maybeSingle();

    if (completionError) {
      throw new ApiRouteError(
        500,
        completionError.code ?? "COMPLETION_LOOKUP_FAILED",
        completionError.message,
        completionError.details,
      );
    }

    assertFound(completion, "COMPLETION_NOT_FOUND", "Completion not found.");

    if (completion.status !== "pending") {
      throw new ApiRouteError(
        409,
        "COMPLETION_NOT_OPEN_FOR_VOTING",
        "Only pending completions can be voted on.",
      );
    }

    assertNotSelfAction(
      user.id,
      completion.user_id,
      "SELF_VOTE_NOT_ALLOWED",
      "You cannot vote on your own completion.",
    );

    const { error: voteError } = await adminClient.from("completion_votes").insert({
      user_id: user.id,
      completion_id: completionId,
      vote: body.vote,
    });

    if (voteError) {
      if (voteError.code === "23505") {
        throw new ApiRouteError(409, "DUPLICATE_VOTE", "You have already voted on this completion.");
      }

      throw new ApiRouteError(
        500,
        voteError.code ?? "COMPLETION_VOTE_FAILED",
        voteError.message,
        voteError.details,
      );
    }

    const { data: updatedCompletion, error: updatedCompletionError } = await adminClient
      .from("completions")
      .select("legit_votes, sus_votes, status")
      .eq("id", completionId)
      .single();

    if (updatedCompletionError) {
      throw new ApiRouteError(
        500,
        updatedCompletionError.code ?? "COMPLETION_REFRESH_FAILED",
        updatedCompletionError.message,
        updatedCompletionError.details,
      );
    }

    return jsonResponse(updatedCompletion);
  } catch (error) {
    return handleRouteError(error);
  }
}
