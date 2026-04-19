import type {
  Comment,
  CommentWithUser,
  Completion,
  CompletionFeedItem,
  Quest,
  QuestSummary,
  QuestWithSubmitter,
  UserSummary,
  VoteType,
} from "@/lib/types";

export const QUEST_WITH_SUBMITTER_SELECT = `
  id,
  title,
  description,
  difficulty,
  category,
  xp_reward,
  rules,
  proof_required,
  submitted_by,
  status,
  upvotes,
  times_shown,
  intake_verdict,
  intake_reason,
  intake_confidence,
  intake_model,
  intake_checked_at,
  created_at,
  submitted_by_user:users!quests_submitted_by_fkey(id, handle, emoji)
`;

export const COMPLETION_FEED_SELECT = `
  id,
  user_id,
  quest_id,
  evidence_urls,
  caption,
  legit_votes,
  sus_votes,
  status,
  xp_awarded,
  proof_verdict,
  proof_reason,
  proof_confidence,
  proof_model,
  proof_checked_at,
  created_at,
  user:users!completions_user_id_fkey(id, handle, emoji),
  quest:quests!completions_quest_id_fkey(
    id,
    title,
    description,
    difficulty,
    category,
    xp_reward,
    rules,
    proof_required,
    status,
    submitted_by,
    intake_verdict,
    intake_reason,
    created_at
  ),
  comments(id)
`;

export const COMMENT_WITH_USER_SELECT = `
  id,
  completion_id,
  user_id,
  body,
  created_at,
  user:users!comments_user_id_fkey(id, handle, emoji)
`;

type MaybeRelation<T> = T | T[] | null;

export interface RawQuestWithSubmitter extends Quest {
  submitted_by_user: MaybeRelation<UserSummary>;
}

export interface RawCompletionFeedRow extends Completion {
  user: MaybeRelation<UserSummary>;
  quest: MaybeRelation<QuestSummary>;
  comments?: Array<Pick<Comment, "id">> | null;
}

export interface RawCommentWithUser extends Comment {
  user: MaybeRelation<UserSummary>;
}

function firstRelation<T>(value: MaybeRelation<T>): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value ?? null;
}

export function mapQuestWithSubmitter(row: RawQuestWithSubmitter): QuestWithSubmitter {
  return {
    ...row,
    submitted_by_user: firstRelation(row.submitted_by_user),
  };
}

export function mapCompletionFeedRow(
  row: RawCompletionFeedRow,
  userVote: VoteType | null = null,
): CompletionFeedItem {
  const user = firstRelation(row.user);
  const quest = firstRelation(row.quest);

  if (!user || !quest) {
    throw new Error("Completion row is missing joined quest or user data.");
  }

  return {
    ...row,
    user,
    quest,
    comments_count: row.comments?.length ?? 0,
    user_vote: userVote,
  };
}

export function mapCommentWithUser(row: RawCommentWithUser): CommentWithUser {
  const user = firstRelation(row.user);

  if (!user) {
    throw new Error("Comment row is missing joined user data.");
  }

  return {
    ...row,
    user,
  };
}
