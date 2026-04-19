"use client";

import Image from "next/image";
import { useEffect, useState, useTransition } from "react";

import { ApiClientError, apiPost, uploadEvidence } from "@/lib/api";
import { clearStoredIdentity, getStoredIdentity } from "@/lib/identity";

type QuestCompletionPanelProps = {
  questId: string;
  questTitle: string;
  proofIdeas: string[];
};

type FilePreview = {
  name: string;
  sizeLabel: string;
  previewUrl: string;
};

type SubmissionState = {
  caption: string;
  files: FilePreview[];
};

function formatFileSize(bytes: number) {
  const kilobytes = bytes / 1024;

  if (kilobytes < 1024) {
    return `${Math.max(1, Math.round(kilobytes))} KB`;
  }

  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

export function QuestCompletionPanel({
  questId,
  questTitle,
  proofIdeas,
}: QuestCompletionPanelProps) {
  const [caption, setCaption] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [files, setFiles] = useState<FilePreview[]>([]);
  const [submitted, setSubmitted] = useState<SubmissionState | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    return () => {
      files.forEach((file) => {
        URL.revokeObjectURL(file.previewUrl);
      });
    };
  }, [files]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const nextSelectedFiles = Array.from(event.target.files ?? []);
    const nextFiles = nextSelectedFiles.map((file) => ({
      name: file.name,
      sizeLabel: formatFileSize(file.size),
      previewUrl: URL.createObjectURL(file),
    }));

    setSelectedFiles(nextSelectedFiles);
    setFiles(nextFiles);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      if (selectedFiles.length === 0) {
        setFeedback("Add at least one photo before submitting proof.");
        return;
      }

      const identity = getStoredIdentity();

      if (!identity) {
        setFeedback("Create a player tag first so the proof has an owner.");
        return;
      }

      try {
        const uploads = await Promise.all(
          selectedFiles.map((file) => uploadEvidence(file, identity)),
        );

        await apiPost("/api/completions", {
          quest_id: questId,
          evidence_urls: uploads.map((upload) => upload.url),
          caption,
        });

        setSubmitted({
          caption,
          files,
        });
        setSelectedFiles([]);
        setFiles([]);
        setCaption("");
        setFeedback("Replay posted to the community wall.");
      } catch (error) {
        if (error instanceof ApiClientError) {
          if (error.code === "UNKNOWN_USER" || error.code === "USER_REQUIRED") {
            clearStoredIdentity();
            setFeedback("Your player tag expired from an older build. Pick a fresh tag and post again.");
            return;
          }

          if (error.code === "DUPLICATE_COMPLETION") {
            setFeedback("You have already submitted proof for this quest.");
            return;
          }

          setFeedback(error.message);
          return;
        }

        setFeedback("The replay upload failed. Try again.");
      }
    });
  }

  return (
    <section className="cabinet-panel p-5 text-[var(--text)]">
      <p className="text-xs font-display uppercase tracking-[0.28em] text-[var(--accent-red-dark)]">
        Upload Proof
      </p>
      <h2 className="mt-4 font-display text-2xl uppercase tracking-[0.08em] text-[var(--text)]">
        Post Your Clear
      </h2>
      <p className="mt-3 text-base leading-7 text-[var(--text-muted)]">
        Upload one or more images that prove you finished the quest.
      </p>
      <p className="mt-2 text-sm uppercase tracking-[0.12em] text-[var(--accent-red-dark)]">
        One clear per player for this quest.
      </p>

      <div className="mt-5 border-[3px] border-black bg-[var(--surface-2)] p-4">
        <p className="text-xs font-display uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
          Proof Checklist
        </p>
        <ul className="mt-3 space-y-2 text-sm leading-7 text-[var(--text)]">
          {proofIdeas.map((item) => (
            <li key={item}>- {item}</li>
          ))}
        </ul>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-5">
        <div className="grid gap-2">
          <label
            htmlFor="evidence-files"
            className="text-xs font-display uppercase tracking-[0.24em] text-[var(--accent-red-dark)]"
          >
            Photos
          </label>
          <input
            id="evidence-files"
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="w-full border-[4px] border-black bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--text)] file:mr-4 file:border-[3px] file:border-black file:bg-[var(--accent-yellow)] file:px-3 file:py-2 file:font-display file:text-xs file:uppercase file:tracking-[0.14em] file:text-black"
          />
        </div>

        {files.length > 0 ? (
          <div className="grid gap-3">
            {files.map((file) => (
              <div
                key={`${file.name}-${file.sizeLabel}`}
                className="grid gap-3 border-[3px] border-black bg-[var(--surface-3)] p-3 text-sm text-[var(--text)] sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:items-center"
              >
                <Image
                  alt={file.name}
                  className="h-20 w-full border-[3px] border-black object-cover sm:w-20"
                  src={file.previewUrl}
                  unoptimized
                  width={96}
                  height={96}
                />
                <span className="min-w-0 break-all sm:truncate">{file.name}</span>
                <span className="shrink-0 font-display text-[0.62rem] uppercase tracking-[0.12em]">
                  {file.sizeLabel}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        <div className="grid gap-2">
          <label
            htmlFor="completion-caption"
            className="text-xs font-display uppercase tracking-[0.24em] text-[var(--accent-red-dark)]"
          >
            Caption
          </label>
          <textarea
            id="completion-caption"
            rows={4}
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder={`What happened during "${questTitle}"?`}
            className="pixel-input min-h-32 resize-y"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="btn-3d btn-primary px-4 py-4 font-display text-sm uppercase tracking-[0.18em] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? "Posting Replay..." : "Post Replay"}
        </button>
      </form>

      {submitted ? (
        <div className="mt-5 border-[4px] border-black bg-[var(--accent-yellow)] p-4 text-black shadow-[4px_4px_0_0_#000]">
          <p className="text-xs font-display uppercase tracking-[0.24em]">
            Replay Posted
          </p>
          <p className="mt-3 text-base leading-7">
            <strong>{questTitle}</strong> is now on the community wall with{" "}
            <strong>{submitted.files.length}</strong> proof{" "}
            {submitted.files.length === 1 ? "image" : "images"}.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {submitted.files.map((file) => (
              <Image
                key={`${file.name}-${file.sizeLabel}`}
                alt={file.name}
                className="h-32 w-full border-[3px] border-black object-cover"
                src={file.previewUrl}
                unoptimized
                width={320}
                height={160}
              />
            ))}
          </div>
          {submitted.caption ? (
            <p className="mt-3 text-sm leading-6">&ldquo;{submitted.caption}&rdquo;</p>
          ) : null}
        </div>
      ) : null}
      {feedback ? (
        <p className="mt-4 text-sm leading-6 text-[var(--accent-red-dark)]">{feedback}</p>
      ) : null}
    </section>
  );
}
