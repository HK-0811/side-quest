import { NextRequest } from "next/server";

import { COMPLETION_FEED_SELECT, type RawCompletionFeedRow, mapCompletionFeedRow } from "@/lib/db";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase";
import {
  ApiRouteError,
  assertFound,
  createPaginationMeta,
  handleRouteError,
  jsonResponse,
  parseJsonBody,
  parseSearchParams,
} from "@/lib/server";
import { createUserSchema, usersQuerySchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    const query = parseSearchParams(request, usersQuerySchema);
    const supabase = createSupabaseServerClient();

    if (query.handle) {
      const { data: user, error: userError } = await supabase
        .from("users")
        .select("*")
        .eq("handle", query.handle)
        .maybeSingle();

      if (userError) {
        throw new ApiRouteError(500, userError.code ?? "USER_LOOKUP_FAILED", userError.message, userError.details);
      }

      assertFound(user, "USER_NOT_FOUND", "No user found for that handle.");

      const [{ data: leaderboard, error: leaderboardError }, { data: completionRows, error: completionError }] =
        await Promise.all([
          supabase.from("leaderboard").select("*").eq("id", user.id).maybeSingle(),
          supabase
            .from("completions")
            .select(COMPLETION_FEED_SELECT)
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .range(0, query.completion_limit - 1),
        ]);

      if (leaderboardError) {
        throw new ApiRouteError(
          500,
          leaderboardError.code ?? "LEADERBOARD_LOOKUP_FAILED",
          leaderboardError.message,
          leaderboardError.details,
        );
      }

      if (completionError) {
        throw new ApiRouteError(
          500,
          completionError.code ?? "COMPLETIONS_LOOKUP_FAILED",
          completionError.message,
          completionError.details,
        );
      }

      return jsonResponse({
        profile: {
          user,
          leaderboard: leaderboard ?? null,
          completions: ((completionRows ?? []) as RawCompletionFeedRow[]).map((row) =>
            mapCompletionFeedRow(row),
          ),
        },
      });
    }

    if (query.sort === "newest") {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .order("created_at", { ascending: false })
        .range(query.offset, query.offset + query.limit - 1);

      if (error) {
        throw new ApiRouteError(500, error.code ?? "USERS_LOOKUP_FAILED", error.message, error.details);
      }

      return jsonResponse({
        users: data ?? [],
        meta: createPaginationMeta(query.limit, query.offset, data?.length ?? 0),
      });
    }

    const { data, error } = await supabase
      .from("leaderboard")
      .select("*")
      .order("total_xp", { ascending: false })
      .range(query.offset, query.offset + query.limit - 1);

    if (error) {
      throw new ApiRouteError(500, error.code ?? "LEADERBOARD_LOOKUP_FAILED", error.message, error.details);
    }

    return jsonResponse({
      users: data ?? [],
      meta: createPaginationMeta(query.limit, query.offset, data?.length ?? 0),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await parseJsonBody(request, createUserSchema);
    const adminClient = createSupabaseAdminClient();

    if (body.id) {
      const { data: existingUser, error: existingUserError } = await adminClient
        .from("users")
        .select("id, handle, emoji")
        .eq("id", body.id)
        .maybeSingle();

      if (existingUserError) {
        throw new ApiRouteError(
          500,
          existingUserError.code ?? "USER_LOOKUP_FAILED",
          existingUserError.message,
          existingUserError.details,
        );
      }

      if (existingUser) {
        if (existingUser.handle === body.handle && existingUser.emoji === body.emoji) {
          return jsonResponse(existingUser);
        }

        const { data: updatedUser, error: updateError } = await adminClient
          .from("users")
          .update({
            handle: body.handle,
            emoji: body.emoji,
          })
          .eq("id", body.id)
          .select("id, handle, emoji")
          .single();

        if (updateError) {
          if (updateError.code === "23505") {
            throw new ApiRouteError(409, "HANDLE_TAKEN", "That handle is already taken.");
          }

          throw new ApiRouteError(
            500,
            updateError.code ?? "USER_UPDATE_FAILED",
            updateError.message,
            updateError.details,
          );
        }

        return jsonResponse(updatedUser);
      }
    }

    const { data, error } = await adminClient
      .from("users")
      .insert({
        ...(body.id ? { id: body.id } : {}),
        handle: body.handle,
        emoji: body.emoji,
      })
      .select("id, handle, emoji")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new ApiRouteError(409, "HANDLE_TAKEN", "That handle is already taken.");
      }

      throw new ApiRouteError(500, error.code ?? "USER_CREATE_FAILED", error.message, error.details);
    }

    return jsonResponse(data, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
