import { NextRequest } from "next/server";

import { QUEST_WITH_SUBMITTER_SELECT, type RawQuestWithSubmitter, mapQuestWithSubmitter } from "@/lib/db";
import { reviewQuestDraft } from "@/lib/openai";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase";
import {
  ApiRouteError,
  createPaginationMeta,
  handleRouteError,
  jsonResponse,
  parseJsonBody,
  parseSearchParams,
  requireUser,
} from "@/lib/server";
import { createQuestSchema, questListQuerySchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    const query = parseSearchParams(request, questListQuerySchema);
    const supabase = createSupabaseServerClient();

    let builder = supabase.from("quests").select(QUEST_WITH_SUBMITTER_SELECT);

    if (query.status) {
      builder = builder.eq("status", query.status);
    } else {
      builder = builder.eq("status", "approved");
    }

    if (query.difficulty) {
      builder = builder.eq("difficulty", query.difficulty);
    }

    if (query.category) {
      builder = builder.eq("category", query.category);
    }

    if (query.submitted_by) {
      builder = builder.eq("submitted_by", query.submitted_by);
    }

    switch (query.sort) {
      case "popular":
        builder = builder.order("upvotes", { ascending: false }).order("created_at", { ascending: false });
        break;
      case "xp_desc":
        builder = builder.order("xp_reward", { ascending: false }).order("created_at", { ascending: false });
        break;
      default:
        builder = builder.order("created_at", { ascending: false });
    }

    const { data, error } = await builder.range(query.offset, query.offset + query.limit - 1);

    if (error) {
      throw new ApiRouteError(500, error.code ?? "QUESTS_LOOKUP_FAILED", error.message, error.details);
    }

    return jsonResponse({
      quests: ((data ?? []) as RawQuestWithSubmitter[]).map((row) => mapQuestWithSubmitter(row)),
      meta: createPaginationMeta(query.limit, query.offset, data?.length ?? 0),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const body = await parseJsonBody(request, createQuestSchema);
    const adminClient = createSupabaseAdminClient();

    const review = await reviewQuestDraft({
      title: body.title,
      description: body.description,
      difficulty: body.difficulty,
      category: body.category,
      xpReward: body.xp_reward,
      rules: body.rules ?? null,
      proofRequired: body.proof_required ?? null,
    });

    const questStatus =
      review.verdict === "approved"
        ? "approved"
        : "rejected";

    const { data, error } = await adminClient
      .from("quests")
      .insert({
        title: body.title,
        description: body.description,
        difficulty: body.difficulty,
        category: body.category,
        xp_reward: body.xp_reward,
        submitted_by: user.id,
        status: questStatus,
        rules: body.rules ?? null,
        proof_required: body.proof_required ?? null,
        intake_verdict: review.verdict,
        intake_reason: review.reason,
        intake_confidence: review.confidence,
        intake_model: review.model,
        intake_checked_at: new Date().toISOString(),
      })
      .select(QUEST_WITH_SUBMITTER_SELECT)
      .single();

    if (error) {
      throw new ApiRouteError(500, error.code ?? "QUEST_CREATE_FAILED", error.message, error.details);
    }

    return jsonResponse(
      {
        quest: mapQuestWithSubmitter(data as RawQuestWithSubmitter),
      },
      { status: 201 },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
