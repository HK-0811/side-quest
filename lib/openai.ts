import { z } from "zod";

import { getOptionalOpenAiApiKey } from "@/lib/env";
import type { Completion, Quest } from "@/lib/types";

const OPENAI_API_URL = "https://api.openai.com/v1/responses";
const REVIEW_MODEL = "gpt-5-mini";

const confidenceSchema = z.preprocess((value) => {
  if (value === null || value === undefined || value === "") {
    return 0;
  }

  const nextValue = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(nextValue)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(nextValue)));
}, z.number().int().min(0).max(100));

const questIntakeSchema = z.object({
  verdict: z.enum(["approved", "review", "rejected"]),
  reason: z.string().trim().min(1).max(400),
  confidence: confidenceSchema,
});

const proofReviewSchema = z.object({
  verdict: z.enum(["match", "unclear", "mismatch"]),
  reason: z.string().trim().min(1).max(400),
  confidence: confidenceSchema,
});

type JsonResponsePayload = {
  output_text?: string;
  output?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
};

function readOutputText(payload: JsonResponsePayload): string {
  if (typeof payload.output_text === "string" && payload.output_text.trim().length > 0) {
    return payload.output_text.trim();
  }

  for (const item of payload.output ?? []) {
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && typeof content.text === "string") {
        return content.text.trim();
      }
    }
  }

  throw new Error("OpenAI response did not include output text.");
}

function buildJsonPrompt(payload: Record<string, unknown>): string {
  return `Return JSON only.\n\nPayload:\n${JSON.stringify(payload, null, 2)}`;
}

async function requestJsonObject(input: unknown, instructions: string): Promise<unknown> {
  const apiKey = getOptionalOpenAiApiKey();

  if (!apiKey) {
    return null;
  }

  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: REVIEW_MODEL,
      store: false,
      max_output_tokens: 400,
      text: {
        format: {
          type: "json_object",
        },
      },
      instructions,
      input,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OpenAI review request failed (${response.status}): ${body}`);
  }

  const payload = (await response.json()) as JsonResponsePayload;
  const outputText = readOutputText(payload);
  return JSON.parse(outputText) as unknown;
}

type QuestReviewInput = {
  title: string;
  description: string;
  difficulty: Quest["difficulty"];
  category: Quest["category"];
  xpReward: number;
  rules: string | null;
  proofRequired: string | null;
};

export async function reviewQuestDraft(input: QuestReviewInput) {
  const instructions = [
    "You review user-written real-world side quests for a public community app.",
    "Return JSON only.",
    'Use verdict "approved" only if the quest is concrete, safe, doable in ordinary daily life, and has clear proof expectations.',
    'Use verdict "review" if the quest is too vague, low-quality, contradictory, not visually provable enough, or needs rewriting before going live.',
    'Use verdict "rejected" if the quest is dangerous, illegal, hateful, sexual, exploitative, self-harm related, harassment-oriented, or otherwise unsafe for a general audience.',
    "Keep the reason short and specific.",
  ].join(" ");

  try {
    const payload = await requestJsonObject(
      [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: buildJsonPrompt({
                title: input.title,
                description: input.description,
                difficulty: input.difficulty,
                category: input.category,
                xp_reward: input.xpReward,
                rules: input.rules,
                proof_required: input.proofRequired,
              }),
            },
          ],
        },
      ],
      instructions,
    );

    if (!payload) {
      return {
        verdict: "review" as const,
        reason: null,
        confidence: 0,
        model: null,
      };
    }

    const parsed = questIntakeSchema.parse(payload);

    return {
      ...parsed,
      model: REVIEW_MODEL,
    };
  } catch (error) {
    console.error("Quest intake review failed:", error);

    return {
      verdict: "review" as const,
      reason: null,
      confidence: 0,
      model: null,
    };
  }
}

type ProofReviewInput = {
  quest: Pick<
    Quest,
    "title" | "description" | "difficulty" | "category" | "rules" | "proof_required"
  >;
  completion: Pick<Completion, "caption">;
  evidenceUrls: string[];
};

export async function reviewCompletionProof(input: ProofReviewInput) {
  const instructions = [
    "You review proof photos for a public side-quest community.",
    "Return JSON only.",
    'Use verdict "match" when the images plausibly show the quest being completed or the required result.',
    'Use verdict "unclear" when the proof might match but the evidence is incomplete, ambiguous, or too indirect.',
    'Use verdict "mismatch" only when the images clearly do not relate to the quest requirements.',
    "Be conservative. If uncertain, prefer unclear over mismatch.",
    "Keep the reason short and specific.",
  ].join(" ");

  try {
    const payload = await requestJsonObject(
      [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: buildJsonPrompt({
                quest: {
                  title: input.quest.title,
                  description: input.quest.description,
                  difficulty: input.quest.difficulty,
                  category: input.quest.category,
                  rules: input.quest.rules,
                  proof_required: input.quest.proof_required,
                },
                completion: {
                  caption: input.completion.caption,
                },
              }),
            },
            ...input.evidenceUrls.map((imageUrl) => ({
              type: "input_image" as const,
              image_url: imageUrl,
            })),
          ],
        },
      ],
      instructions,
    );

    if (!payload) {
      return {
        verdict: "unchecked" as const,
        reason: null,
        confidence: 0,
        model: null,
      };
    }

    const parsed = proofReviewSchema.parse(payload);

    return {
      ...parsed,
      model: REVIEW_MODEL,
    };
  } catch (error) {
    console.error("Proof review failed:", error);

    return {
      verdict: "unchecked" as const,
      reason: null,
      confidence: 0,
      model: null,
    };
  }
}
