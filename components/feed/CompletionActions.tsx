"use client";

import { MessageSquareMore, Share2 } from "lucide-react";
import { useState, useTransition } from "react";

import { ApiClientError, apiGet, apiPost } from "@/lib/api";
import { clearStoredIdentity } from "@/lib/identity";
import type { CommentWithUser } from "@/lib/types";

type CommentsResponse = {
  comments: CommentWithUser[];
};

type CreateCommentResponse = {
  comment: CommentWithUser;
};

type CompletionActionsProps = {
  completionId: string;
  questId: string;
  questTitle: string;
  handle: string;
  initialCommentCount: number;
};

function formatRelativeTime(isoTimestamp: string) {
  const milliseconds = Date.now() - new Date(isoTimestamp).getTime();
  const minutes = Math.max(1, Math.floor(milliseconds / 60000));

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  return `${Math.floor(hours / 24)}d ago`;
}

export function CompletionActions({
  completionId,
  questId,
  questTitle,
  handle,
  initialCommentCount,
}: CompletionActionsProps) {
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [comments, setComments] = useState<CommentWithUser[] | null>(null);
  const [commentBody, setCommentBody] = useState("");
  const [commentCount, setCommentCount] = useState(initialCommentCount);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function shareUrl() {
    return new URL(`/quest/${encodeURIComponent(questId)}`, window.location.origin).toString();
  }

  function toggleComments() {
    const nextOpen = !isCommentsOpen;
    setIsCommentsOpen(nextOpen);
    setFeedback(null);

    if (!nextOpen || comments !== null) {
      return;
    }

    startTransition(async () => {
      try {
        const result = await apiGet<CommentsResponse>(`/api/completions/${completionId}/comments`);
        setComments(result.comments);
      } catch {
        setFeedback("Comments could not be loaded.");
      }
    });
  }

  function submitComment() {
    if (!commentBody.trim()) {
      setFeedback("Write a comment first.");
      return;
    }

    startTransition(async () => {
      setFeedback(null);

      try {
        const result = await apiPost<CreateCommentResponse>(
          `/api/completions/${completionId}/comments`,
          { body: commentBody.trim() },
        );

        setComments((current) => [result.comment, ...(current ?? [])]);
        setCommentBody("");
        setCommentCount((current) => current + 1);
      } catch (error) {
        if (error instanceof ApiClientError) {
          if (error.code === "UNKNOWN_USER" || error.code === "USER_REQUIRED") {
            clearStoredIdentity();
            setFeedback("Your player tag expired. Pick a fresh tag before commenting.");
            return;
          }

          setFeedback(error.message);
          return;
        }

        setFeedback("Comment could not be posted.");
      }
    });
  }

  async function shareReplay() {
    const url = shareUrl();
    const payload = {
      title: `${questTitle} | SideQuest`,
      text: `${handle} cleared "${questTitle}" on SideQuest.`,
      url,
    };

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share(payload);
        setFeedback("Share sheet opened.");
        return;
      }

      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setFeedback("Quest link copied.");
        return;
      }

      setFeedback(url);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      setFeedback("Share failed. Try copying the quest link from the page.");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={toggleComments}
          className="btn-3d bg-[var(--surface-2)] px-4 py-2 font-display text-sm uppercase tracking-[0.14em] text-[var(--text)]"
        >
          <span className="inline-flex items-center gap-2">
            <MessageSquareMore className="h-4 w-4" />
            Comment {commentCount > 0 ? `(${commentCount})` : ""}
          </span>
        </button>
        <button
          type="button"
          onClick={shareReplay}
          className="btn-3d bg-[var(--surface-3)] px-4 py-2 font-display text-sm uppercase tracking-[0.14em] text-[var(--text)]"
        >
          <span className="inline-flex items-center gap-2">
            <Share2 className="h-4 w-4" />
            Share
          </span>
        </button>
      </div>

      {isCommentsOpen ? (
        <div className="border-[3px] border-black bg-[var(--surface-2)] p-4">
          <div className="grid gap-3">
            <p className="font-display text-[0.58rem] uppercase tracking-[0.16em] text-[var(--accent-red-dark)]">
              Comments
            </p>

            <div className="grid gap-3">
              <textarea
                rows={3}
                value={commentBody}
                onChange={(event) => setCommentBody(event.target.value)}
                placeholder="Say something about the clear."
                className="pixel-input min-h-24 resize-y"
              />
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm leading-6 text-[var(--text-muted)]">
                  Keep it short and useful.
                </p>
                <button
                  type="button"
                  onClick={submitComment}
                  disabled={isPending}
                  className="btn-3d btn-primary px-4 py-3 font-display text-[0.62rem] uppercase tracking-[0.16em] disabled:opacity-60"
                >
                  Post Comment
                </button>
              </div>
            </div>

            <div className="grid gap-3">
              {comments === null ? (
                <p className="text-sm leading-6 text-[var(--text-muted)]">
                  {isPending ? "Loading comments..." : "Open the thread to see replies."}
                </p>
              ) : comments.length === 0 ? (
                <p className="text-sm leading-6 text-[var(--text-muted)]">
                  No comments yet. Be the first one.
                </p>
              ) : (
                comments.map((comment) => (
                  <article
                    key={comment.id}
                    className="border-[3px] border-black bg-[var(--surface)] p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-display text-[0.58rem] uppercase tracking-[0.14em] text-[var(--text)]">
                        {comment.user.emoji} {comment.user.handle}
                      </p>
                      <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        {formatRelativeTime(comment.created_at)}
                      </p>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[var(--text)]">{comment.body}</p>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}

      {feedback ? (
        <p className="text-sm leading-6 text-[var(--accent-red-dark)]">{feedback}</p>
      ) : null}
    </div>
  );
}
