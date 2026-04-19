"use client";

import { Filter } from "bad-words";
import { useMemo, useState, useSyncExternalStore, useTransition } from "react";

import { ApiClientError, apiPost } from "@/lib/api";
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

const emojiOptions = [
  "\u{1F3AE}",
  "\u{1F680}",
  "\u{1F98A}",
  "\u{1F409}",
  "\u{2694}\u{FE0F}",
  "\u{1F3AF}",
  "\u{1F6F9}",
  "\u{1F579}\u{FE0F}",
  "\u{1F47E}",
  "\u{1F9BE}",
  "\u{1F438}",
  "\u{1F9E0}",
  "\u{1F525}",
  "\u{1F48E}",
  "\u{1F319}",
  "\u{26A1}",
  "\u{1F9C3}",
  "\u{1F3B2}",
  "\u{1F984}",
  "\u{1FAA9}",
  "\u{1F344}",
  "\u{1F988}",
  "\u{1F977}",
  "\u{1F31F}",
] as const;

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
  const [emoji, setEmoji] = useState<(typeof emojiOptions)[number]>(emojiOptions[0]);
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

    startTransition(async () => {
      const draftUser = createGuestUser(normalizedHandle, emoji);

      try {
        const createdUser = await apiPost<{
          id: string;
          handle: string;
          emoji: string;
        }>("/api/users", draftUser, {
          identity: null,
        });

        persistUser(createdUser);
        setFeedback("Player tag created.");
      } catch (error) {
        if (error instanceof ApiClientError && error.code === "HANDLE_TAKEN") {
          setFeedback("That handle is already taken.");
          return;
        }

        setFeedback("The player tag could not be created. Try again.");
      }
    });
  }

  if (!isHydrated || storedUser) {
    return null;
  }

  return (
    <PixelDialog
      description="Pick a handle and avatar before you start clearing side quests."
      dismissible={false}
      open={open}
      title="Create Your Player Tag"
    >
      <form className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]" onSubmit={handleSubmit}>
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-[0.58rem] uppercase tracking-[0.2em] text-[var(--accent-red-dark)]">
                Avatar Select
              </p>
              <p className="font-body text-[1rem] leading-7 text-[var(--text-muted)] sm:text-[1.12rem]">
                Pick the icon that shows up on your quest clears.
              </p>
            </div>
            <PixelBadge tone="yellow">First Visit</PixelBadge>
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
                      ? "border-black bg-[var(--accent-yellow)] text-black shadow-[4px_4px_0_0_#000]"
                      : "border-black bg-[var(--surface)] text-[var(--text)] shadow-[4px_4px_0_0_#000] hover:translate-y-[2px] hover:bg-[var(--surface-3)]",
                  ].join(" ")}
                  onClick={() => {
                    if (isPending) {
                      return;
                    }

                    if (submitted) {
                      setSubmitted(false);
                    }

                    setEmoji(option);
                  }}
                  disabled={isPending}
                  type="button"
                >
                  <span aria-hidden="true">{option}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <div className="cabinet-panel-soft space-y-4 p-4 sm:p-5">
            <div className="flex items-center gap-4">
              <div className="grid h-[4rem] w-[4rem] shrink-0 place-items-center border-[4px] border-black bg-[var(--accent-blue)] text-[2.1rem] text-white shadow-[6px_6px_0_0_#000] sm:h-[4.5rem] sm:w-[4.5rem] sm:text-[2.6rem]">
                {emoji}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap gap-2">
                  <PixelBadge tone="pink">Player Tag</PixelBadge>
                  <PixelBadge tone="green">Rookie Card</PixelBadge>
                </div>
                <p className="mt-3 font-body text-[1rem] leading-7 text-[var(--text-muted)] sm:text-[1.08rem]">
                  3 to 20 characters. Letters, numbers, underscore.
                </p>
              </div>
            </div>

            <label
              className="block font-display text-[0.56rem] uppercase tracking-[0.18em] text-[var(--accent-red-dark)]"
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
                if (isPending) {
                  return;
                }

                if (submitted) {
                  setSubmitted(false);
                }

                setHandle(event.target.value);
              }}
              placeholder="quest_fox"
              spellCheck={false}
              value={handle}
              disabled={isPending}
            />

            <div className="cabinet-panel bg-[var(--surface)] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-display text-[0.52rem] uppercase tracking-[0.18em] text-[var(--accent-red-dark)]">
                  Preview
                </p>
                <PixelBadge tone="navy">Ready</PixelBadge>
              </div>
              <p className="mt-3 font-display text-[1.3rem] uppercase tracking-[0.08em] text-[var(--text)] [overflow-wrap:anywhere] sm:text-[1.7rem]">
                {emoji} {normalizedHandle || "new_player"}
              </p>
              <p className="mt-3 font-body text-[1rem] leading-7 text-[var(--text-muted)]">
                This is the name shown on the leaderboard, community wall, and quest posts.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-h-[2.25rem] min-w-0 flex-1">
                {submitted && validationError ? (
                  <p className="font-body text-[0.98rem] leading-6 text-[var(--accent-red-dark)]">
                    {validationError}
                  </p>
                ) : feedback ? (
                  <p className="font-body text-[0.98rem] leading-6 text-[var(--accent-red-dark)]">
                    {feedback}
                  </p>
                ) : (
                  <p className="font-body text-[0.98rem] leading-6 text-[var(--text-muted)]">
                    Pick something you would not mind seeing on the top of the board.
                  </p>
                )}
              </div>

              <PixelButton size="md" type="submit" variant="primary">
                {isPending ? "Joining..." : "Start Game"}
              </PixelButton>
            </div>
          </div>
        </section>
      </form>
    </PixelDialog>
  );
}
