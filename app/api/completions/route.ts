import { NextRequest } from "next/server";

import { COMPLETION_FEED_SELECT, type RawCompletionFeedRow, mapCompletionFeedRow } from "@/lib/db";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase";
import {
  ApiRouteError,
  createPaginationMeta,
  getRequestUserId,
  handleRouteError,
  jsonResponse,
  parseJsonBody,
  parseSearchParams,
  requireUser,
} from "@/lib/server";
import { completionListQuerySchema, createCompletionSchema } from "@/lib/validators";

function shuffleInPlace<T>(items: T[]): T[] {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }

  return items;
}

export async function GET(request: NextRequest) {
  try {
    const query = parseSearchParams(request, completionListQuerySchema);
    const supabase = createSupabaseServerClient();

    let questIdsForCategory: string[] | null = null;

    if (query.category) {
      const { data: questRows, error: questFilterError } = await supabase
        .from("quests")
        .select("id")
        .eq("category", query.category);

      if (questFilterError) {
        throw new ApiRouteError(
          500,
          questFilterError.code ?? "QUEST_FILTER_FAILED",
          questFilterError.message,
          questFilterError.details,
        );
      }

      questIdsForCategory = (questRows ?? []).map((row) => row.id);

      if (questIdsForCategory.length === 0) {
        return jsonResponse({
          completions: [],
          meta: createPaginationMeta(query.limit, query.offset, 0),
        });
      }
    }

    const fetchLimit = query.sort === "random" ? Math.min(100, query.limit * 3) : query.limit;

    let builder = supabase
      .from("completions")
      .select(COMPLETION_FEED_SELECT)
      .range(query.offset, query.offset + fetchLimit - 1);

    if (query.status) {
      builder = builder.eq("status", query.status);
    }

    if (questIdsForCategory) {
      builder = builder.in("quest_id", questIdsForCategory);
    }

    switch (query.sort) {
      case "trending":
        builder = builder
          .order("legit_votes", { ascending: false })
          .order("created_at", { ascending: false });
        break;
      case "random":
        builder = builder.order("created_at", { ascending: false });
        break;
      default:
        builder = builder.order("created_at", { ascending: false });
    }

    const { data, error } = await builder;

    if (error) {
      throw new ApiRouteError(500, error.code ?? "COMPLETIONS_LOOKUP_FAILED", error.message, error.details);
    }

    let rows = ((data ?? []) as RawCompletionFeedRow[]).slice();

    if (query.sort === "random") {
      rows = shuffleInPlace(rows).slice(0, query.limit);
    }

    const requestUserId = getRequestUserId(request);
    const completionIds = rows.map((row) => row.id);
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
      completions: rows.map((row) => mapCompletionFeedRow(row, userVoteMap.get(row.id) ?? null)),
      meta: createPaginationMeta(query.limit, query.offset, rows.length),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const body = await parseJsonBody(request, createCompletionSchema);
    const adminClient = createSupabaseAdminClient();

    const { data: quest, error: questError } = await adminClient
      .from("quests")
      .select("id, title, description, difficulty, category, rules, proof_required, status")
      .eq("id", body.quest_id)
      .maybeSingle();

    if (questError) {
      throw new ApiRouteError(500, questError.code ?? "QUEST_LOOKUP_FAILED", questError.message, questError.details);
    }

    if (!quest) {
      throw new ApiRouteError(404, "QUEST_NOT_FOUND", "Quest not found.");
    }

    if (quest.status !== "approved") {
      throw new ApiRouteError(409, "QUEST_UNAVAILABLE", "Only live quests can receive completions.");
    }

    const { data: existingCompletion, error: existingCompletionError } = await adminClient
      .from("completions")
      .select("id")
      .eq("user_id", user.id)
      .eq("quest_id", body.quest_id)
      .maybeSingle();

    if (existingCompletionError) {
      throw new ApiRouteError(
        500,
        existingCompletionError.code ?? "COMPLETION_LOOKUP_FAILED",
        existingCompletionError.message,
        existingCompletionError.details,
      );
    }

    if (existingCompletion) {
      throw new ApiRouteError(
        409,
        "DUPLICATE_COMPLETION",
        "You have already posted proof for this quest.",
      );
    }

    const { data, error } = await adminClient
      .from("completions")
      .insert({
        user_id: user.id,
        quest_id: body.quest_id,
        evidence_urls: body.evidence_urls,
        caption: body.caption ?? null,
        proof_verdict: "unchecked",
        proof_reason: null,
        proof_confidence: null,
        proof_model: null,
        proof_checked_at: null,
      })
      .select(COMPLETION_FEED_SELECT)
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new ApiRouteError(
          409,
          "DUPLICATE_COMPLETION",
          "You have already posted proof for this quest.",
        );
      }

      throw new ApiRouteError(500, error.code ?? "COMPLETION_CREATE_FAILED", error.message, error.details);
    }

    return jsonResponse(
      {
        completion: mapCompletionFeedRow(data as RawCompletionFeedRow),
      },
      { status: 201 },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
