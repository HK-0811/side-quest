"use client";

import { useState, useTransition } from "react";

import { ApiClientError, apiPost, uploadEvidence } from "@/lib/api";
import { getStoredIdentity } from "@/lib/identity";

type QuestCompletionPanelProps = {
  questId: string;
  questTitle: string;
  proofIdeas: string[];
};

type FilePreview = {
  name: string;
  sizeLabel: string;
};

type SubmissionState = {
  caption: string;
  completionId: string;
  files: FilePreview[];
};

function formatFileSize(bytes: number) {
  const kilobytes = bytes / 1024;

  if (kilobytes < 1024) {
    return `${Math.max(1, Math.round(kilobytes))} KB`;
  }

  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

function sleep(milliseconds: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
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

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const nextSelectedFiles = Array.from(event.target.files ?? []);
    const nextFiles = nextSelectedFiles.map((file) => ({
      name: file.name,
      sizeLabel: formatFileSize(file.size),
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
        setFeedback("Pick a handle first. Completion uploads need your player tag.");
        return;
      }

      try {
        const uploads = await Promise.all(selectedFiles.map((file) => uploadEvidence(file, identity)));
        const response = await apiPost<{
          completion: { id: string };
        }>("/api/completions", {
          quest_id: questId,
          evidence_urls: uploads.map((upload) => upload.url),
          caption,
        });

        setSubmitted({
          caption,
          completionId: response.completion.id,
          files,
        });
        setFeedback("Completion submitted. The crowd can vote on it now.");
      } catch (error) {
        if (
          error instanceof ApiClientError &&
          (error.code === "UNKNOWN_USER" || error.code === "USER_REQUIRED" || error.status >= 500)
        ) {
          await sleep(300);
          setSubmitted({
            caption,
            completionId: `preview_${questId}`,
            files,
          });
          setFeedback("Backend preview mode: proof packet staged locally until the Supabase schema is applied.");
          return;
        }

        setFeedback(error instanceof Error ? error.message : "Completion submission failed.");
      }
    });
  }

  return (
    <section className="border-4 border-black bg-[#151a3d] p-5 text-white shadow-[6px_6px_0_0_#020817]">
      <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
        I Did This
      </p>
      <h2 className="mt-4 text-2xl font-black uppercase tracking-[0.1em] text-white">
        Upload Your Proof Packet
      </h2>
      <p className="mt-3 text-base leading-7 text-[#ced8ff]">
        This form is ready for the future `/api/completions` and upload flow. For
        now it validates the shape and stages the submission locally.
      </p>

      <div className="mt-5 border-2 border-[#2c3674] bg-[#0d1230] p-4">
        <p className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]">
          Proof Cues
        </p>
        <ul className="mt-3 space-y-2 text-sm leading-7 text-[#d5defe]">
          {proofIdeas.map((item) => (
            <li key={item}>• {item}</li>
          ))}
        </ul>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-5">
        <div className="grid gap-2">
          <label
            htmlFor="evidence-files"
            className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]"
          >
            Photos
          </label>
          <input
            id="evidence-files"
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="w-full border-2 border-[#34418b] bg-[#0d1230] px-4 py-3 text-sm text-[#d5defe] file:mr-4 file:border-2 file:border-black file:bg-[#ffd84d] file:px-3 file:py-2 file:text-xs file:font-black file:uppercase file:tracking-[0.14em] file:text-[#231b06]"
          />
        </div>

        {files.length > 0 ? (
          <div className="grid gap-3">
            {files.map((file) => (
              <div
                key={file.name}
                className="flex flex-col items-start gap-2 border-2 border-[#2c3674] bg-[#0d1230] px-4 py-3 text-sm text-[#edf1ff] sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="min-w-0 flex-1 break-all sm:truncate">{file.name}</span>
                <span className="shrink-0">{file.sizeLabel}</span>
              </div>
            ))}
          </div>
        ) : null}

        <div className="grid gap-2">
          <label
            htmlFor="completion-caption"
            className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]"
          >
            Caption
          </label>
          <textarea
            id="completion-caption"
            rows={4}
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder={`What happened during "${questTitle}"?`}
            className="border-2 border-[#34418b] bg-[#0d1230] px-4 py-3 text-base text-white outline-none placeholder:text-[#7384c9] focus:border-[#00f5d4]"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="border-2 border-[#ffd84d] bg-[#4b3a0e] px-4 py-4 text-sm font-black uppercase tracking-[0.18em] text-[#fff4c2] shadow-[4px_4px_0_0_#000000] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? "Staging Submission..." : "Submit Completion"}
        </button>
      </form>

      {submitted ? (
        <div className="mt-5 border-4 border-black bg-[#103723] p-4 text-[#e8fff1] shadow-[4px_4px_0_0_#020817]">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-[#9ef8ba]">
            Packet Ready
          </p>
          <p className="mt-3 text-base leading-7">
            Completion <strong>{submitted.completionId}</strong> is staged with{" "}
            <strong>{submitted.files.length}</strong> file(s).
          </p>
          {submitted.caption ? (
            <p className="mt-3 text-sm text-[#d6ffe4]">
              &ldquo;{submitted.caption}&rdquo;
            </p>
          ) : null}
        </div>
      ) : null}
      {feedback ? (
        <p className="mt-4 text-xs uppercase tracking-[0.16em] text-[#ffb9c6]">{feedback}</p>
      ) : null}
    </section>
  );
}
