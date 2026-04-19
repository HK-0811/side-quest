import { NextRequest } from "next/server";

import {
  COMMENT_WITH_USER_SELECT,
  type RawCommentWithUser,
  mapCommentWithUser,
} from "@/lib/db";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase";
import {
  ApiRouteError,
  assertFound,
  createPaginationMeta,
  handleRouteError,
  jsonResponse,
  parseJsonBody,
  parseSearchParams,
  requireUser,
  requireUuidRouteParam,
} from "@/lib/server";
import { commentsQuerySchema, createCommentSchema } from "@/lib/validators";

export async function GET(
  request: NextRequest,
  context: { params?: Promise<Record<string, string | string[] | undefined>> },
) {
  try {
    const completionId = await requireUuidRouteParam(
      context.params,
      "id",
      "INVALID_COMPLETION_ID",
    );
    const query = parseSearchParams(request, commentsQuerySchema);
    const supabase = createSupabaseServerClient();

    const { data, error } = await supabase
      .from("comments")
      .select(COMMENT_WITH_USER_SELECT)
      .eq("completion_id", completionId)
      .order("created_at", { ascending: false })
      .range(query.offset, query.offset + query.limit - 1);

    if (error) {
      throw new ApiRouteError(
        500,
        error.code ?? "COMMENTS_LOOKUP_FAILED",
        error.message,
        error.details,
      );
    }

    const comments = ((data ?? []) as RawCommentWithUser[]).map((row) =>
      mapCommentWithUser(row),
    );

    return jsonResponse({
      comments,
      meta: createPaginationMeta(query.limit, query.offset, comments.length),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(
  request: NextRequest,
  context: { params?: Promise<Record<string, string | string[] | undefined>> },
) {
  try {
    const user = await requireUser(request);
    const completionId = await requireUuidRouteParam(
      context.params,
      "id",
      "INVALID_COMPLETION_ID",
    );
    const body = await parseJsonBody(request, createCommentSchema);
    const adminClient = createSupabaseAdminClient();

    const { data: completion, error: completionError } = await adminClient
      .from("completions")
      .select("id")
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

    const { data, error } = await adminClient
      .from("comments")
      .insert({
        completion_id: completionId,
        user_id: user.id,
        body: body.body,
      })
      .select(COMMENT_WITH_USER_SELECT)
      .single();

    if (error) {
      throw new ApiRouteError(
        500,
        error.code ?? "COMMENT_CREATE_FAILED",
        error.message,
        error.details,
      );
    }

    return jsonResponse(
      {
        comment: mapCommentWithUser(data as RawCommentWithUser),
      },
      { status: 201 },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
