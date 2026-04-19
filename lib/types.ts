export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type DifficultyLevel = "easy" | "medium" | "hard";
export type QuestCategory =
  | "mental"
  | "creative"
  | "adventure"
  | "social"
  | "physical";
export type QuestStatus = "pending" | "approved" | "rejected";
export type CompletionStatus = "pending" | "verified" | "rejected";
export type VoteType = "legit" | "sus";
export type QuestIntakeVerdict = "unchecked" | "approved" | "review" | "rejected";
export type ProofVerdict = "unchecked" | "match" | "unclear" | "mismatch";

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          handle: string;
          emoji: string;
          total_xp: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          handle: string;
          emoji?: string;
          total_xp?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          handle?: string;
          emoji?: string;
          total_xp?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      quests: {
        Row: {
          id: string;
          title: string;
          description: string;
          difficulty: DifficultyLevel;
          category: QuestCategory;
          xp_reward: number;
          rules: string | null;
          proof_required: string | null;
          submitted_by: string | null;
          status: QuestStatus;
          upvotes: number;
          times_shown: number;
          intake_verdict: QuestIntakeVerdict;
          intake_reason: string | null;
          intake_confidence: number | null;
          intake_model: string | null;
          intake_checked_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          difficulty: DifficultyLevel;
          category: QuestCategory;
          xp_reward: number;
          rules?: string | null;
          proof_required?: string | null;
          submitted_by?: string | null;
          status?: QuestStatus;
          upvotes?: number;
          times_shown?: number;
          intake_verdict?: QuestIntakeVerdict;
          intake_reason?: string | null;
          intake_confidence?: number | null;
          intake_model?: string | null;
          intake_checked_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          difficulty?: DifficultyLevel;
          category?: QuestCategory;
          xp_reward?: number;
          rules?: string | null;
          proof_required?: string | null;
          submitted_by?: string | null;
          status?: QuestStatus;
          upvotes?: number;
          times_shown?: number;
          intake_verdict?: QuestIntakeVerdict;
          intake_reason?: string | null;
          intake_confidence?: number | null;
          intake_model?: string | null;
          intake_checked_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quests_submitted_by_fkey";
            columns: ["submitted_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      completions: {
        Row: {
          id: string;
          user_id: string;
          quest_id: string;
          evidence_urls: string[];
          caption: string | null;
          legit_votes: number;
          sus_votes: number;
          status: CompletionStatus;
          xp_awarded: number;
          proof_verdict: ProofVerdict;
          proof_reason: string | null;
          proof_confidence: number | null;
          proof_model: string | null;
          proof_checked_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          quest_id: string;
          evidence_urls?: string[];
          caption?: string | null;
          legit_votes?: number;
          sus_votes?: number;
          status?: CompletionStatus;
          xp_awarded?: number;
          proof_verdict?: ProofVerdict;
          proof_reason?: string | null;
          proof_confidence?: number | null;
          proof_model?: string | null;
          proof_checked_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          quest_id?: string;
          evidence_urls?: string[];
          caption?: string | null;
          legit_votes?: number;
          sus_votes?: number;
          status?: CompletionStatus;
          xp_awarded?: number;
          proof_verdict?: ProofVerdict;
          proof_reason?: string | null;
          proof_confidence?: number | null;
          proof_model?: string | null;
          proof_checked_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "completions_quest_id_fkey";
            columns: ["quest_id"];
            isOneToOne: false;
            referencedRelation: "quests";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "completions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      completion_votes: {
        Row: {
          user_id: string;
          completion_id: string;
          vote: VoteType;
          created_at: string;
        };
        Insert: {
          user_id: string;
          completion_id: string;
          vote: VoteType;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          completion_id?: string;
          vote?: VoteType;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "completion_votes_completion_id_fkey";
            columns: ["completion_id"];
            isOneToOne: false;
            referencedRelation: "completions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "completion_votes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      quest_votes: {
        Row: {
          user_id: string;
          quest_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          quest_id: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          quest_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quest_votes_quest_id_fkey";
            columns: ["quest_id"];
            isOneToOne: false;
            referencedRelation: "quests";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quest_votes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      comments: {
        Row: {
          id: string;
          completion_id: string;
          user_id: string;
          body: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          completion_id: string;
          user_id: string;
          body: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          completion_id?: string;
          user_id?: string;
          body?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "comments_completion_id_fkey";
            columns: ["completion_id"];
            isOneToOne: false;
            referencedRelation: "completions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      leaderboard: {
        Row: {
          id: string | null;
          handle: string | null;
          emoji: string | null;
          total_xp: number | null;
          completed_quests: number | null;
          rank: number | null;
        };
        Relationships: [];
      };
      quest_stats: {
        Row: {
          id: string | null;
          title: string | null;
          difficulty: DifficultyLevel | null;
          category: QuestCategory | null;
          xp_reward: number | null;
          status: QuestStatus | null;
          total_attempts: number | null;
          verified_completions: number | null;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: {
      difficulty_level: DifficultyLevel;
      quest_category: QuestCategory;
      quest_status: QuestStatus;
      completion_status: CompletionStatus;
      vote_type: VoteType;
    };
    CompositeTypes: Record<string, never>;
  };
}

type PublicSchema = Database["public"];
type Tables = PublicSchema["Tables"];
type Views = PublicSchema["Views"];

export type TableName = keyof Tables;
export type ViewName = keyof Views;
export type TableRow<T extends TableName> = Tables[T]["Row"];
export type TableInsert<T extends TableName> = Tables[T]["Insert"];
export type TableUpdate<T extends TableName> = Tables[T]["Update"];
export type ViewRow<T extends ViewName> = Views[T]["Row"];

export type User = TableRow<"users">;
export type Quest = TableRow<"quests">;
export type Completion = TableRow<"completions">;
export type CompletionVote = TableRow<"completion_votes">;
export type QuestVote = TableRow<"quest_votes">;
export type Comment = TableRow<"comments">;

export type UserInsert = TableInsert<"users">;
export type QuestInsert = TableInsert<"quests">;
export type CompletionInsert = TableInsert<"completions">;
export type CommentInsert = TableInsert<"comments">;

export type LeaderboardEntry = ViewRow<"leaderboard">;
export type QuestStats = ViewRow<"quest_stats">;

export type UserSummary = Pick<User, "id" | "handle" | "emoji">;
export type QuestSummary = Pick<
  Quest,
  | "id"
  | "title"
  | "description"
  | "difficulty"
  | "category"
  | "xp_reward"
  | "rules"
  | "proof_required"
  | "status"
  | "submitted_by"
  | "intake_verdict"
  | "intake_reason"
  | "created_at"
>;

export interface QuestWithSubmitter extends Quest {
  submitted_by_user: UserSummary | null;
}

export interface CompletionFeedItem extends Completion {
  user: UserSummary;
  quest: QuestSummary;
  comments_count: number;
  user_vote: VoteType | null;
}

export interface CommentWithUser extends Comment {
  user: UserSummary;
}

export interface UserProfile {
  user: User;
  leaderboard: LeaderboardEntry | null;
  completions: CompletionFeedItem[];
}

export interface ApiError {
  error: string;
  code: string;
  details?: unknown;
}

export interface PaginationMeta {
  limit: number;
  offset: number;
  next_offset: number | null;
}

export interface RandomQuestFilters {
  difficulty?: DifficultyLevel | null;
  category?: QuestCategory | null;
}

export interface QuestListFilters extends RandomQuestFilters {
  status?: QuestStatus | null;
  sort?: "newest" | "popular" | "xp_desc";
  limit?: number;
  offset?: number;
  submitted_by?: string | null;
}

export interface CompletionListFilters {
  sort?: "newest" | "trending" | "random";
  category?: QuestCategory | null;
  status?: CompletionStatus | null;
  limit?: number;
  offset?: number;
}

export interface CreateUserInput {
  id?: string;
  handle: string;
  emoji: string;
}

export interface CreateQuestInput {
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  category: QuestCategory;
  xp_reward: number;
  rules?: string | null;
  proof_required?: string | null;
}

export interface CreateCompletionInput {
  quest_id: string;
  evidence_urls: string[];
  caption?: string | null;
}

export interface VoteInput {
  vote: VoteType;
}

export interface CreateCommentInput {
  body: string;
}

export interface UploadResponse {
  url: string;
  path: string;
}

export interface QuestIntakeReview {
  verdict: QuestIntakeVerdict;
  reason: string | null;
  confidence: number | null;
  model: string | null;
  checked_at: string | null;
}

export interface ProofReview {
  verdict: ProofVerdict;
  reason: string | null;
  confidence: number | null;
  model: string | null;
  checked_at: string | null;
}
