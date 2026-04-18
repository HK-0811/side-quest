"use client";

import { Filter } from "bad-words";
import { useMemo, useState, useSyncExternalStore, useTransition } from "react";

import { PixelBadge } from "@/components/shared/PixelBadge";
import { PixelButton } from "@/components/shared/PixelButton";
import { PixelDialog } from "@/components/shared/PixelDialog";
import {
  HANDLE_PATTERN,
  createGuestUser,
  persistUser,
  readStoredUser,
  sanitizeHandleInput,
} from "@/components/shared/local-user";
import { ApiClientError, apiPost } from "@/lib/api";

const emojiOptions = [
  "🎮",
  "🚀",
  "🦊",
  "🐉",
  "⚔️",
  "🎯",
  "🛸",
  "🕹️",
  "👾",
  "🦾",
  "🐸",
  "🧠",
  "🔥",
  "💎",
  "🌙",
  "⚡",
  "🧃",
  "🎲",
  "🦄",
  "🪩",
  "🍄",
  "🦈",
  "🥷",
  "🌟",
];

const profanityFilter = new Filter();

function subscribeToUser(callback: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handleUpdate = () => callback();

  window.addEventListener("storage", handleUpdate);
  window.addEventListener("sidequest:user-updated", handleUpdate);

  return () => {
    window.removeEventListener("storage", handleUpdate);
    window.removeEventListener("sidequest:user-updated", handleUpdate);
  };
}

function subscribeToHydration() {
  return () => undefined;
}

function validateHandle(value: string) {
  if (value.length < 3) {
    return "Handle needs at least 3 characters.";
  }

  if (!HANDLE_PATTERN.test(value)) {
    return "Use letters, numbers, or underscore only.";
  }

  if (profanityFilter.isProfane(value)) {
    return "Pick something less cursed.";
  }

  return null;
}

export function HandlePrompt() {
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  const storedUser = useSyncExternalStore(
    subscribeToUser,
    readStoredUser,
    () => null,
  );
  const [emoji, setEmoji] = useState(emojiOptions[0]);
  const [handle, setHandle] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const normalizedHandle = useMemo(
    () => sanitizeHandleInput(handle.trim()),
    [handle],
  );
  const open = isHydrated && !storedUser;
  const validationError = open ? validateHandle(normalizedHandle) : null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFeedback(null);

    if (validationError) {
      return;
    }

    const draftUser = createGuestUser(normalizedHandle, emoji);

    startTransition(async () => {
      try {
        const createdUser = await apiPost<{
          id: string;
          handle: string;
          emoji: string;
        }>("/api/users", {
          id: draftUser.id,
          handle: draftUser.handle,
          emoji: draftUser.emoji,
        });

        persistUser(createdUser);
      } catch (error) {
        if (error instanceof ApiClientError && error.code === "HANDLE_TAKEN") {
          setFeedback("That handle is already taken. Pick another one.");
          return;
        }

        persistUser(draftUser);
      }
    });
  }

  if (!isHydrated || storedUser) {
    return null;
  }

  return (
    <PixelDialog
      description="No login gates here. Pick a handle, lock in an avatar, and the browser remembers your run."
      dismissible={false}
      open={open}
      title="Create Your Player Tag"
    >
      <form className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]" onSubmit={handleSubmit}>
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-[0.6rem] uppercase tracking-[0.18em] text-[var(--accent-cyan)]">
                Avatar Select
              </p>
              <p className="font-body text-[1.2rem] uppercase tracking-[0.1em] text-[var(--text-muted)] sm:text-[1.6rem] sm:tracking-[0.12em]">
                Pick your arcade face.
              </p>
            </div>
            <PixelBadge tone="pink">First Visit</PixelBadge>
          </div>

          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
            {emojiOptions.map((option) => {
              const selected = option === emoji;

              return (
                <button
                  key={option}
                  className={[
                    "grid aspect-square place-items-center border-[4px] text-[1.35rem] transition-all duration-100 sm:text-[1.7rem]",
                    selected
                      ? "border-[var(--accent-yellow)] bg-[rgba(255,215,0,0.16)] [box-shadow:4px_4px_0_rgba(255,215,0,0.24)]"
                      : "border-[var(--border)] bg-[rgba(12,18,44,0.92)] [box-shadow:4px_4px_0_rgba(0,0,0,0.4)] hover:border-[var(--accent-cyan)] hover:bg-[rgba(0,246,255,0.12)] hover:translate-x-[2px] hover:translate-y-[2px] hover:[box-shadow:2px_2px_0_rgba(0,246,255,0.18)]",
                  ].join(" ")}
                  onClick={() => {
                    if (submitted) {
                      setSubmitted(false);
                    }

                    setEmoji(option);
                  }}
                  type="button"
                >
                  <span aria-hidden="true">{option}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <div className="pixel-panel space-y-4 p-4 sm:p-5">
            <div className="flex items-center gap-4">
              <div className="grid h-[4rem] w-[4rem] shrink-0 place-items-center border-[4px] border-[var(--accent-cyan)] bg-[rgba(0,246,255,0.12)] text-[2.1rem] [box-shadow:6px_6px_0_rgba(0,246,255,0.2)] sm:h-[4.5rem] sm:w-[4.5rem] sm:text-[2.6rem]">
                {emoji}
              </div>

              <div className="min-w-0">
                <p className="font-display text-[0.56rem] uppercase tracking-[0.18em] text-[var(--accent-yellow)]">
                  Handle Rules
                </p>
                <p className="font-body text-[1.15rem] uppercase tracking-[0.1em] text-[var(--text-muted)] sm:text-[1.55rem] sm:tracking-[0.12em]">
                  3-20 chars. Letters, numbers, underscore.
                </p>
              </div>
            </div>

            <label
              className="block font-display text-[0.56rem] uppercase tracking-[0.18em] text-[var(--accent-cyan)]"
              htmlFor="sidequest-handle"
            >
              Enter Handle
            </label>
            <input
              autoComplete="nickname"
              className="pixel-input"
              id="sidequest-handle"
              maxLength={20}
              onChange={(event) => {
                if (submitted) {
                  setSubmitted(false);
                }

                setHandle(event.target.value);
              }}
              placeholder="quest_fox"
              spellCheck={false}
              value={handle}
            />

            <div className="pixel-panel-muted space-y-3 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-display text-[0.52rem] uppercase tracking-[0.18em] text-[var(--accent-pink)]">
                  Preview
                </p>
                <PixelBadge tone="green">Local Profile</PixelBadge>
              </div>
              <p className="font-body text-[1.4rem] uppercase tracking-[0.1em] text-[var(--text)] [overflow-wrap:anywhere] sm:text-[2rem] sm:tracking-[0.12em]">
                {emoji} {normalizedHandle || "new_player"}
              </p>
              <p className="font-body text-[1.05rem] uppercase tracking-[0.06em] text-[var(--text-muted)] sm:text-[1.4rem] sm:tracking-[0.08em]">
                Saved in this browser until you clear storage.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-h-[2.25rem] min-w-0 flex-1">
                {submitted && validationError ? (
                  <p className="font-body text-[1.05rem] uppercase tracking-[0.06em] text-[#ffb6c5] sm:text-[1.4rem] sm:tracking-[0.08em]">
                    {validationError}
                  </p>
                ) : feedback ? (
                  <p className="font-body text-[1.05rem] uppercase tracking-[0.06em] text-[#ffb6c5] sm:text-[1.4rem] sm:tracking-[0.08em]">
                    {feedback}
                  </p>
                ) : (
                  <p className="font-body text-[1rem] uppercase tracking-[0.06em] text-[var(--text-muted)] sm:text-[1.35rem] sm:tracking-[0.08em]">
                    Backend sync happens when available. Local profile still saves immediately.
                  </p>
                )}
              </div>

              <PixelButton disabled={isPending} size="md" type="submit">
                {isPending ? "Entering..." : "Enter the Game"}
              </PixelButton>
            </div>
          </div>
        </section>
      </form>
    </PixelDialog>
  );
}
