"use client";

import { useState, useTransition } from "react";

import { ApiClientError, apiPost } from "@/lib/api";
import { clearStoredIdentity, getStoredIdentity } from "@/lib/identity";

import {
  categoryMeta,
  difficultyMeta,
  type FeedCategory,
  type QuestDifficulty,
} from "@/components/feed/types";

type DraftQuest = {
  title: string;
  description: string;
  difficulty: QuestDifficulty;
  category: FeedCategory;
  xpReward: number;
  rules: string;
  proofRequired: string;
};

type DraftErrors = Partial<Record<keyof DraftQuest, string>>;

type SubmittedQuest = Pick<
  DraftQuest,
  "title" | "difficulty" | "category" | "xpReward"
> & {
  status: "approved" | "pending" | "rejected";
  note: string | null;
};

const categoryOptions: FeedCategory[] = [
  "adventure",
  "creative",
  "mental",
  "physical",
  "social",
];

const difficultyRanges: Record<
  QuestDifficulty,
  { min: number; max: number; suggested: number }
> = {
  easy: { min: 10, max: 500, suggested: 180 },
  medium: { min: 500, max: 2000, suggested: 950 },
  hard: { min: 2000, max: 10000, suggested: 4200 },
};

const initialForm: DraftQuest = {
  title: "",
  description: "",
  difficulty: "easy",
  category: "mental",
  xpReward: difficultyRanges.easy.suggested,
  rules: "",
  proofRequired: "",
};

function clampXp(value: number, difficulty: QuestDifficulty) {
  const range = difficultyRanges[difficulty];
  return Math.max(range.min, Math.min(range.max, value));
}

function validateDraft(form: DraftQuest): DraftErrors {
  const errors: DraftErrors = {};
  const range = difficultyRanges[form.difficulty];

  if (form.title.trim().length < 5) {
    errors.title = "Give the quest a stronger title.";
  }

  if (form.description.trim().length < 20) {
    errors.description = "Describe the action clearly so a stranger can play it.";
  }

  if (form.xpReward < range.min || form.xpReward > range.max) {
    errors.xpReward = `XP must stay between ${range.min} and ${range.max} for ${form.difficulty}.`;
  }

  if (form.rules.trim().length < 10) {
    errors.rules = "Add at least one real rule.";
  }

  if (form.proofRequired.trim().length < 10) {
    errors.proofRequired = "Say what the photo proof needs to show.";
  }

  return errors;
}

function labelClassName() {
  return "text-xs font-display uppercase tracking-[0.24em] text-[var(--accent-red-dark)]";
}

function inactiveChoiceClassName() {
  return "border-[3px] border-black bg-[var(--surface-2)] text-[var(--text)]";
}

export function SubmitQuestForm() {
  const [form, setForm] = useState<DraftQuest>(initialForm);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [submittedQuest, setSubmittedQuest] = useState<SubmittedQuest | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const currentRange = difficultyRanges[form.difficulty];

  function updateField<Key extends keyof DraftQuest>(
    field: Key,
    value: DraftQuest[Key],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  }

  function handleDifficultyChange(nextDifficulty: QuestDifficulty) {
    setForm((current) => ({
      ...current,
      difficulty: nextDifficulty,
      xpReward: clampXp(current.xpReward, nextDifficulty),
    }));
    setErrors((current) => ({
      ...current,
      difficulty: undefined,
      xpReward: undefined,
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const nextErrors = validateDraft(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    startTransition(async () => {
      const identity = getStoredIdentity();

      if (!identity) {
        setFeedback("Create a player tag first so your quest has an owner.");
        return;
      }

      try {
        const { quest } = await apiPost<{
          quest: {
            id: string;
            status: "approved" | "pending" | "rejected";
            intake_verdict: "approved" | "review" | "rejected" | "unchecked";
            intake_reason: string | null;
          };
        }>("/api/quests", {
          title: form.title,
          description: form.description,
          difficulty: form.difficulty,
          category: form.category,
          xp_reward: form.xpReward,
          rules: form.rules,
          proof_required: form.proofRequired,
        });

        setSubmittedQuest({
          title: form.title,
          difficulty: form.difficulty,
          category: form.category,
          xpReward: form.xpReward,
          status: quest.status,
          note: quest.intake_reason,
        });

        if (quest.status === "approved") {
          setFeedback("Quest submitted and added to the live pool.");
        } else if (quest.status === "pending") {
          setFeedback("Quest submitted and queued for the pool.");
        } else {
          setFeedback("Quest saved, but it needs a tighter description before it can go live.");
        }
      } catch (error) {
        if (error instanceof ApiClientError) {
          if (error.code === "UNKNOWN_USER" || error.code === "USER_REQUIRED") {
            clearStoredIdentity();
            setFeedback("Your player tag expired from an older build. Pick a fresh tag and submit again.");
            return;
          }

          setFeedback(error.message);
          return;
        }

        setFeedback("The quest could not be submitted. Try again.");
      }
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <form onSubmit={handleSubmit} className="cabinet-panel p-5 text-[var(--text)]">
        <div className="grid gap-5">
          <div className="grid gap-2">
            <label htmlFor="quest-title" className={labelClassName()}>
              Quest Title
            </label>
            <input
              id="quest-title"
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="Pick up three bottles from your street"
              className="pixel-input"
            />
            {errors.title ? (
              <p className="text-sm text-[var(--accent-red-dark)]">{errors.title}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <label htmlFor="quest-description" className={labelClassName()}>
              Description
            </label>
            <textarea
              id="quest-description"
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              rows={4}
              placeholder="Tell the player exactly what to do in one clean pass."
              className="pixel-input min-h-32 resize-y"
            />
            {errors.description ? (
              <p className="text-sm text-[var(--accent-red-dark)]">{errors.description}</p>
            ) : null}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="grid gap-2">
              <span className={labelClassName()}>Difficulty</span>
              <div className="grid gap-3">
                {(["easy", "medium", "hard"] as const).map((difficulty) => (
                  <button
                    key={difficulty}
                    type="button"
                    onClick={() => handleDifficultyChange(difficulty)}
                    className={`border-[3px] px-4 py-3 text-left font-display text-sm uppercase tracking-[0.16em] shadow-[4px_4px_0_0_#000] ${
                      form.difficulty === difficulty
                        ? difficultyMeta[difficulty].className
                        : inactiveChoiceClassName()
                    }`}
                  >
                    {difficultyMeta[difficulty].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <span className={labelClassName()}>Category</span>
              <div className="grid gap-3">
                {categoryOptions.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => updateField("category", category)}
                    className={`border-[3px] px-4 py-3 text-left font-display text-sm uppercase tracking-[0.16em] shadow-[4px_4px_0_0_#000] ${
                      form.category === category
                        ? categoryMeta[category].className
                        : inactiveChoiceClassName()
                    }`}
                  >
                    <span className="mr-2">{categoryMeta[category].emoji}</span>
                    {categoryMeta[category].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-2">
            <label htmlFor="quest-xp" className={labelClassName()}>
              XP Reward
            </label>
            <input
              id="quest-xp"
              type="number"
              min={currentRange.min}
              max={currentRange.max}
              value={form.xpReward}
              onChange={(event) => updateField("xpReward", Number(event.target.value))}
              className="pixel-input"
            />
            <p className="text-sm leading-6 text-[var(--text-muted)]">
              Allowed range: {currentRange.min} to {currentRange.max} XP. Suggested:{" "}
              {currentRange.suggested}.
            </p>
            {errors.xpReward ? (
              <p className="text-sm text-[var(--accent-red-dark)]">{errors.xpReward}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <label htmlFor="quest-rules" className={labelClassName()}>
              Rules
            </label>
            <textarea
              id="quest-rules"
              value={form.rules}
              onChange={(event) => updateField("rules", event.target.value)}
              rows={3}
              placeholder="Example: one take only, no edits, done in daylight."
              className="pixel-input min-h-28 resize-y"
            />
            {errors.rules ? (
              <p className="text-sm text-[var(--accent-red-dark)]">{errors.rules}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <label htmlFor="quest-proof" className={labelClassName()}>
              Proof Required
            </label>
            <textarea
              id="quest-proof"
              value={form.proofRequired}
              onChange={(event) => updateField("proofRequired", event.target.value)}
              rows={3}
              placeholder="Example: show the final result and one clue proving where it happened."
              className="pixel-input min-h-28 resize-y"
            />
            {errors.proofRequired ? (
              <p className="text-sm text-[var(--accent-red-dark)]">{errors.proofRequired}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="btn-3d btn-primary px-4 py-4 font-display text-sm uppercase tracking-[0.18em] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? "Submitting Quest..." : "Submit Quest"}
          </button>
        </div>
      </form>

      <div className="grid gap-6">
        <section className="cabinet-panel p-5 text-[var(--text)]">
          <p className="text-xs font-display uppercase tracking-[0.28em] text-[var(--accent-red-dark)]">
            Live Preview
          </p>
          <h2 className="mt-4 font-display text-2xl uppercase tracking-[0.08em]">
            {form.title || "Untitled Side Quest"}
          </h2>
          <p className="mt-3 text-base leading-7 text-[var(--text-muted)]">
            {form.description || "Your quest card preview appears here while you write it."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span
              className={`border-[3px] px-3 py-1 text-xs font-display uppercase tracking-[0.14em] shadow-[3px_3px_0_0_#000] ${difficultyMeta[form.difficulty].className}`}
            >
              {difficultyMeta[form.difficulty].label}
            </span>
            <span
              className={`border-[3px] px-3 py-1 text-xs font-display uppercase tracking-[0.14em] shadow-[3px_3px_0_0_#000] ${categoryMeta[form.category].className}`}
            >
              {categoryMeta[form.category].emoji} {categoryMeta[form.category].label}
            </span>
            <span className="border-[3px] border-black bg-[var(--accent-yellow)] px-3 py-1 text-xs font-display uppercase tracking-[0.14em] text-black shadow-[3px_3px_0_0_#000]">
              {form.xpReward} XP
            </span>
          </div>
          <div className="mt-4 space-y-3 border-[3px] border-black bg-[var(--surface-2)] p-4 text-sm leading-7 text-[var(--text)]">
            <p>
              <span className="font-display uppercase tracking-[0.14em] text-[var(--accent-red-dark)]">
                Rules:
              </span>{" "}
              {form.rules || "Define what the player can and cannot do."}
            </p>
            <p>
              <span className="font-display uppercase tracking-[0.14em] text-[var(--accent-red-dark)]">
                Proof:
              </span>{" "}
              {form.proofRequired || "Say what the final photo must include."}
            </p>
          </div>
        </section>

        <section className="cabinet-panel-soft p-5 text-[var(--text)]">
          <p className="text-xs font-display uppercase tracking-[0.28em] text-[var(--accent-red-dark)]">
            Good Quest Rule
          </p>
          <p className="mt-4 text-base leading-7 text-[var(--text-muted)]">
            The best quests are small, visual, safe, and specific enough that a stranger can finish
            them in one go and prove it with one image.
          </p>
        </section>

        {submittedQuest ? (
          <section
            className={`border-[4px] border-black p-5 shadow-[6px_6px_0_0_#000] ${
              submittedQuest.status === "approved"
                ? "bg-[var(--accent-yellow)] text-black"
                : submittedQuest.status === "pending"
                  ? "bg-[var(--surface-3)] text-[var(--text)]"
                  : "bg-[var(--accent-red)] text-white"
            }`}
          >
            <p className="text-xs font-display uppercase tracking-[0.28em]">
              Quest Saved
            </p>
            <h3 className="mt-3 font-display text-xl uppercase tracking-[0.1em]">
              {submittedQuest.title}
            </h3>
            <p className="mt-3 text-base leading-7">
              Difficulty {difficultyMeta[submittedQuest.difficulty].label}.{" "}
              {submittedQuest.xpReward} XP. Category {categoryMeta[submittedQuest.category].label}.
            </p>
            {submittedQuest.note ? (
              <p className="mt-3 text-sm leading-6">{submittedQuest.note}</p>
            ) : null}
          </section>
        ) : null}

        {feedback ? (
          <section className="cabinet-panel-soft p-5 text-[var(--text)]">
            <p className="text-xs font-display uppercase tracking-[0.28em] text-[var(--accent-red-dark)]">
              Status
            </p>
            <p className="mt-3 text-base leading-7">{feedback}</p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
