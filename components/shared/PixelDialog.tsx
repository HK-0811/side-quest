"use client";

import { useEffect, useId } from "react";

import { cn } from "@/components/shared/cn";

type PixelDialogProps = {
  children: React.ReactNode;
  className?: string;
  description?: string;
  dismissible?: boolean;
  onOpenChange?: (open: boolean) => void;
  open: boolean;
  title: string;
};

export function PixelDialog({
  children,
  className,
  description,
  dismissible = true,
  onOpenChange,
  open,
  title,
}: PixelDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && dismissible) {
        onOpenChange?.(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dismissible, onOpenChange, open]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:items-center sm:p-6">
      <button
        aria-hidden="true"
        className="absolute inset-0 bg-[rgba(3,7,20,0.86)] backdrop-blur-[2px]"
        onClick={() => dismissible && onOpenChange?.(false)}
        type="button"
      />

      <div
        aria-describedby={description ? descriptionId : undefined}
        aria-labelledby={titleId}
        aria-modal="true"
        className={cn(
          "relative z-10 my-auto max-h-[calc(100dvh-2rem)] w-full max-w-3xl overflow-y-auto border-[4px] border-[var(--border-strong)] bg-[linear-gradient(180deg,rgba(28,35,82,0.98),rgba(9,13,33,1))] text-[var(--text)] [box-shadow:12px_12px_0_rgba(0,0,0,0.72)]",
          className,
        )}
        role="dialog"
      >
        <div className="absolute inset-x-0 top-0 h-2 bg-[linear-gradient(90deg,var(--accent-yellow),var(--accent-cyan),var(--accent-pink))]" />

        <div className="flex items-start justify-between gap-4 border-b-[4px] border-[var(--border)] px-4 pb-4 pt-6 sm:px-6">
          <div className="space-y-2">
            <h2
              id={titleId}
              className="font-display text-[0.78rem] uppercase tracking-[0.18em] text-[var(--accent-yellow)] sm:text-[0.92rem]"
            >
              {title}
            </h2>
            {description ? (
              <p
                id={descriptionId}
                className="max-w-2xl font-body text-[1.45rem] leading-[1.05] text-[var(--text-muted)] sm:text-[1.75rem]"
              >
                {description}
              </p>
            ) : null}
          </div>

          {dismissible ? (
            <button
              aria-label="Close dialog"
              className="border-[4px] border-[var(--accent-pink)] bg-[rgba(255,79,216,0.14)] px-3 py-2 font-display text-[0.62rem] uppercase tracking-[0.18em] text-[var(--accent-pink)] [box-shadow:4px_4px_0_rgba(255,79,216,0.2)]"
              onClick={() => onOpenChange?.(false)}
              type="button"
            >
              Exit
            </button>
          ) : null}
        </div>

        <div className="p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
