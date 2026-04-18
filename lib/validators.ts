import { z } from "zod";

import { HANDLE_PATTERN, isValidEmojiChoice } from "@/lib/identity";
import { containsProfanity } from "@/lib/profanity";
import { getXpBoundsForDifficulty, isXpRewardWithinDifficultyRange } from "@/lib/xp";

function nullifyEmpty(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();

  return trimmed.length > 0 ? trimmed : null;
}

function profanityFreeText(fieldName: string, min: number, max: number) {
  return z
    .string()
    .trim()
    .min(min, `${fieldName} must be at least ${min} characters.`)
    .max(max, `${fieldName} must be at most ${max} characters.`)
    .refine((value) => !containsProfanity(value), {
      message: `${fieldName} contains profanity.`,
    });
}

function optionalNullableText(fieldName: string, max: number) {
  return z
    .union([z.string(), z.null(), z.undefined()])
    .transform((value) => nullifyEmpty(value))
    .refine((value) => value === null || value.length <= max, {
      message: `${fieldName} must be at most ${max} characters.`,
    })
    .refine((value) => value === null || !containsProfanity(value), {
      message: `${fieldName} contains profanity.`,
    });
}

export const difficultySchema = z.enum(["easy", "medium", "hard"]);
export const questCategorySchema = z.enum([
  "mental",
  "creative",
  "adventure",
  "social",
  "physical",
]);
export const questStatusSchema = z.enum(["pending", "approved", "rejected"]);
export const completionStatusSchema = z.enum(["pending", "verified", "rejected"]);
export const voteTypeSchema = z.enum(["legit", "sus"]);
export const uuidSchema = z.string().uuid("Value must be a valid UUID.");

export const handleSchema = z
  .string()
  .trim()
  .min(3, "Handle must be at least 3 characters.")
  .max(20, "Handle must be at most 20 characters.")
  .regex(HANDLE_PATTERN, "Handle must use only letters, numbers, and underscores.")
  .refine((value) => !containsProfanity(value), {
    message: "Handle contains profanity.",
  });

export const emojiSchema = z
  .string()
  .trim()
  .min(1, "Emoji is required.")
  .max(16, "Emoji must be short.")
  .refine(isValidEmojiChoice, {
    message: "Pick a valid emoji avatar.",
  });

export const createUserSchema = z.object({
  id: uuidSchema.optional(),
  handle: handleSchema,
  emoji: emojiSchema,
});

export const createQuestSchema = z
  .object({
    title: profanityFreeText("Title", 3, 100),
    description: profanityFreeText("Description", 5, 500),
    difficulty: difficultySchema,
    category: questCategorySchema,
    xp_reward: z
      .coerce.number()
      .int("XP reward must be an integer.")
      .min(10, "XP reward must be at least 10.")
      .max(10_000, "XP reward must be at most 10000."),
    rules: optionalNullableText("Rules", 500),
    proof_required: optionalNullableText("Proof requirements", 240),
  })
  .superRefine((value, context) => {
    if (!isXpRewardWithinDifficultyRange(value.difficulty, value.xp_reward)) {
      const { min, max } = getXpBoundsForDifficulty(value.difficulty);

      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["xp_reward"],
        message: `XP reward for ${value.difficulty} quests must be between ${min} and ${max}.`,
      });
    }
  });

export const createCompletionSchema = z.object({
  quest_id: uuidSchema,
  evidence_urls: z
    .array(z.string().url("Evidence URLs must be valid URLs.").max(2048))
    .min(1, "At least one evidence image is required.")
    .max(4, "No more than 4 evidence images are allowed."),
  caption: optionalNullableText("Caption", 280),
});

export const voteSchema = z.object({
  vote: voteTypeSchema,
});

export const createCommentSchema = z.object({
  body: profanityFreeText("Comment", 1, 280),
});

export const randomQuestQuerySchema = z.object({
  difficulty: difficultySchema.optional(),
  category: questCategorySchema.optional(),
});

export const questListQuerySchema = z.object({
  difficulty: difficultySchema.optional(),
  category: questCategorySchema.optional(),
  status: questStatusSchema.optional(),
  sort: z.enum(["newest", "popular", "xp_desc"]).optional().default("newest"),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  offset: z.coerce.number().int().min(0).optional().default(0),
  submitted_by: uuidSchema.optional(),
});

export const usersQuerySchema = z.object({
  handle: handleSchema.optional(),
  sort: z.enum(["xp", "newest"]).optional().default("xp"),
  limit: z.coerce.number().int().min(1).max(100).optional().default(25),
  offset: z.coerce.number().int().min(0).optional().default(0),
  completion_limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

export const completionListQuerySchema = z.object({
  sort: z.enum(["newest", "trending", "random"]).optional().default("newest"),
  category: questCategorySchema.optional(),
  status: completionStatusSchema.optional(),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
  offset: z.coerce.number().int().min(0).optional().default(0),
});

export const commentsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
  offset: z.coerce.number().int().min(0).optional().default(0),
});
