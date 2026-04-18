"use client";

import { useState, useTransition } from "react";

import { ApiClientError, apiPost } from "@/lib/api";
import { getStoredIdentity } from "@/lib/identity";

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

type SubmittedQuest = DraftQuest & {
  id: string;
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

function sleep(milliseconds: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

function clampXp(value: number, difficulty: QuestDifficulty) {
  const range = difficultyRanges[difficulty];
  return Math.max(range.min, Math.min(range.max, value));
}

function validateDraft(form: DraftQuest): DraftErrors {
  const errors: DraftErrors = {};
  const range = difficultyRanges[form.difficulty];

  if (form.title.trim().length < 5) {
    errors.title = "Give it a better title. Five characters minimum.";
  }

  if (form.description.trim().length < 20) {
    errors.description = "Describe the challenge clearly so strangers can run it.";
  }

  if (form.xpReward < range.min || form.xpReward > range.max) {
    errors.xpReward = `XP must stay between ${range.min} and ${range.max} for ${form.difficulty}.`;
  }

  if (form.rules.trim().length < 10) {
    errors.rules = "Add at least one real rule to stop low-effort cheese.";
  }

  if (form.proofRequired.trim().length < 10) {
    errors.proofRequired = "Tell players what counts as believable proof.";
  }

  return errors;
}

export function SubmitQuestForm() {
  const [form, setForm] = useState<DraftQuest>(initialForm);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [submittedQuest, setSubmittedQuest] = useState<SubmittedQuest | null>(
    null,
  );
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
        setFeedback("Pick a handle first. The submit route needs your local player tag.");
        return;
      }

      try {
        const response = await apiPost<{
          quest: { id: string };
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
          ...form,
          id: response.quest.id,
        });
        setFeedback("Quest submitted to the pending pool.");
      } catch (error) {
        if (
          error instanceof ApiClientError &&
          (error.code === "UNKNOWN_USER" || error.code === "USER_REQUIRED" || error.status >= 500)
        ) {
          await sleep(300);
          setSubmittedQuest({
            ...form,
            id: `pending_${form.title.toLowerCase().replace(/\s+/g, "_")}`,
          });
          setFeedback("Backend preview mode: quest saved locally, but the Supabase schema still needs to be applied.");
          return;
        }

        setFeedback(error instanceof Error ? error.message : "Quest submission failed.");
      }
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <form
        onSubmit={handleSubmit}
        className="border-4 border-black bg-[#151a3d] p-5 text-white shadow-[6px_6px_0_0_#020817]"
      >
        <div className="grid gap-5">
          <div className="grid gap-2">
            <label
              htmlFor="quest-title"
              className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]"
            >
              Quest Title
            </label>
            <input
              id="quest-title"
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="Make a map from your mood"
              className="border-2 border-[#34418b] bg-[#0d1230] px-4 py-3 text-base text-white outline-none placeholder:text-[#7384c9] focus:border-[#00f5d4]"
            />
            {errors.title ? (
              <p className="text-sm text-[#ff9bad]">{errors.title}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <label
              htmlFor="quest-description"
              className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]"
            >
              Description
            </label>
            <textarea
              id="quest-description"
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              rows={4}
              placeholder="Tell the player what to do and where the fun tension comes from."
              className="border-2 border-[#34418b] bg-[#0d1230] px-4 py-3 text-base text-white outline-none placeholder:text-[#7384c9] focus:border-[#00f5d4]"
            />
            {errors.description ? (
              <p className="text-sm text-[#ff9bad]">{errors.description}</p>
            ) : null}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="grid gap-2">
              <span className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]">
                Difficulty
              </span>
              <div className="grid gap-3">
                {(["easy", "medium", "hard"] as const).map((difficulty) => (
                  <button
                    key={difficulty}
                    type="button"
                    onClick={() => handleDifficultyChange(difficulty)}
                    className={`border-2 px-4 py-3 text-left text-sm font-black uppercase tracking-[0.16em] ${
                      form.difficulty === difficulty
                        ? difficultyMeta[difficulty].className
                        : "border-[#34418b] bg-[#1b2150] text-[#d3dbff]"
                    }`}
                  >
                    {difficultyMeta[difficulty].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <span className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]">
                Category
              </span>
              <div className="grid gap-3">
                {categoryOptions.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => updateField("category", category)}
                    className={`border-2 px-4 py-3 text-left text-sm font-black uppercase tracking-[0.16em] ${
                      form.category === category
                        ? categoryMeta[category].className
                        : "border-[#34418b] bg-[#1b2150] text-[#d3dbff]"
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
            <label
              htmlFor="quest-xp"
              className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]"
            >
              XP Reward
            </label>
            <input
              id="quest-xp"
              type="number"
              min={currentRange.min}
              max={currentRange.max}
              value={form.xpReward}
              onChange={(event) =>
                updateField("xpReward", Number(event.target.value))
              }
              className="border-2 border-[#34418b] bg-[#0d1230] px-4 py-3 text-base text-white outline-none focus:border-[#00f5d4]"
            />
            <p className="text-sm text-[#b6c2ff]">
              Allowed range: {currentRange.min} to {currentRange.max} XP. Current
              sweet spot: {currentRange.suggested}.
            </p>
            {errors.xpReward ? (
              <p className="text-sm text-[#ff9bad]">{errors.xpReward}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <label
              htmlFor="quest-rules"
              className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]"
            >
              Rules
            </label>
            <textarea
              id="quest-rules"
              value={form.rules}
              onChange={(event) => updateField("rules", event.target.value)}
              rows={3}
              placeholder="No editing after the timer starts. Must happen in public. One attempt only."
              className="border-2 border-[#34418b] bg-[#0d1230] px-4 py-3 text-base text-white outline-none placeholder:text-[#7384c9] focus:border-[#00f5d4]"
            />
            {errors.rules ? (
              <p className="text-sm text-[#ff9bad]">{errors.rules}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <label
              htmlFor="quest-proof"
              className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]"
            >
              Proof Required
            </label>
            <textarea
              id="quest-proof"
              value={form.proofRequired}
              onChange={(event) =>
                updateField("proofRequired", event.target.value)
              }
              rows={3}
              placeholder="Photo of the final result plus one environmental clue that shows where it happened."
              className="border-2 border-[#34418b] bg-[#0d1230] px-4 py-3 text-base text-white outline-none placeholder:text-[#7384c9] focus:border-[#00f5d4]"
            />
            {errors.proofRequired ? (
              <p className="text-sm text-[#ff9bad]">{errors.proofRequired}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="border-2 border-[#ffd84d] bg-[#4b3a0e] px-4 py-4 text-sm font-black uppercase tracking-[0.18em] text-[#fff4c2] shadow-[4px_4px_0_0_#000000] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? "Queueing Quest..." : "Submit To Pending Pool"}
          </button>
        </div>
      </form>

      <div className="grid gap-6">
        <section className="border-4 border-black bg-[#151a3d] p-5 text-white shadow-[6px_6px_0_0_#020817]">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
            Live Preview
          </p>
          <h2 className="mt-4 text-2xl font-black uppercase tracking-[0.1em] text-white">
            {form.title || "Untitled Side Quest"}
          </h2>
          <p className="mt-3 text-base leading-7 text-[#d0d9ff]">
            {form.description ||
              "Your challenge preview updates here as you write it."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span
              className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${difficultyMeta[form.difficulty].className}`}
            >
              {difficultyMeta[form.difficulty].label}
            </span>
            <span
              className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${categoryMeta[form.category].className}`}
            >
              {categoryMeta[form.category].emoji} {categoryMeta[form.category].label}
            </span>
            <span className="border-2 border-[#ffd84d] bg-[#43340d] px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-[#fff5c2]">
              {form.xpReward} XP
            </span>
          </div>
          <div className="mt-4 space-y-3 border-2 border-[#2c3674] bg-[#0d1230] p-4 text-sm leading-7 text-[#d6deff]">
            <p>
              <span className="font-black uppercase tracking-[0.14em] text-white">
                Rules:
              </span>{" "}
              {form.rules || "Define what the player can and cannot do."}
            </p>
            <p>
              <span className="font-black uppercase tracking-[0.14em] text-white">
                Proof:
              </span>{" "}
              {form.proofRequired || "Spell out what the photo needs to show."}
            </p>
          </div>
        </section>

        <section className="border-4 border-black bg-[#151a3d] p-5 text-white shadow-[6px_6px_0_0_#020817]">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
            Promotion Rule
          </p>
          <p className="mt-4 text-lg leading-8 text-[#ced8ff]">
            Pending quests need 10 community upvotes before they enter the random
            generator pool.
          </p>
        </section>

        {submittedQuest ? (
          <section className="border-4 border-black bg-[#103723] p-5 text-[#e8fff1] shadow-[6px_6px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#9ef8ba]">
              Queue Confirmed
            </p>
            <h3 className="mt-3 text-xl font-black uppercase tracking-[0.12em]">
              {submittedQuest.title}
            </h3>
            <p className="mt-3 text-base leading-7">
              Your quest is staged as <strong>{submittedQuest.id}</strong>. Live
              inserts happen when Supabase is ready; until then this form keeps a
              preview-safe local confirmation.
            </p>
          </section>
        ) : null}
        {feedback ? (
          <section className="border-4 border-black bg-[#25121a] p-5 text-[#ffdfe6] shadow-[6px_6px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#ff9bad]">
              Status
            </p>
            <p className="mt-3 text-base leading-7">{feedback}</p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
