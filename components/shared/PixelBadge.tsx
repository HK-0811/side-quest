import type { CSSProperties, HTMLAttributes } from "react";

import { cn } from "@/components/shared/cn";

export type PixelBadgeTone =
  | "cyan"
  | "yellow"
  | "pink"
  | "green"
  | "danger"
  | "navy";

type PixelBadgeStyleVars = CSSProperties & Record<string, string>;

const badgeStyles: Record<PixelBadgeTone, PixelBadgeStyleVars> = {
  cyan: {
    "--badge-bg": "rgba(0, 246, 255, 0.14)",
    "--badge-fg": "var(--accent-cyan)",
    "--badge-border": "var(--accent-cyan)",
    "--badge-shadow": "rgba(0, 246, 255, 0.22)",
  },
  yellow: {
    "--badge-bg": "rgba(255, 215, 0, 0.16)",
    "--badge-fg": "var(--accent-yellow)",
    "--badge-border": "var(--accent-yellow)",
    "--badge-shadow": "rgba(255, 215, 0, 0.22)",
  },
  pink: {
    "--badge-bg": "rgba(255, 79, 216, 0.14)",
    "--badge-fg": "var(--accent-pink)",
    "--badge-border": "var(--accent-pink)",
    "--badge-shadow": "rgba(255, 79, 216, 0.24)",
  },
  green: {
    "--badge-bg": "rgba(99, 245, 155, 0.14)",
    "--badge-fg": "var(--accent-green)",
    "--badge-border": "var(--accent-green)",
    "--badge-shadow": "rgba(99, 245, 155, 0.24)",
  },
  danger: {
    "--badge-bg": "rgba(255, 92, 122, 0.14)",
    "--badge-fg": "var(--danger)",
    "--badge-border": "var(--danger)",
    "--badge-shadow": "rgba(255, 92, 122, 0.24)",
  },
  navy: {
    "--badge-bg": "rgba(12, 18, 44, 0.9)",
    "--badge-fg": "var(--text)",
    "--badge-border": "var(--border-strong)",
    "--badge-shadow": "rgba(0, 246, 255, 0.16)",
  },
};

export type PixelBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: PixelBadgeTone;
};

export function PixelBadge({
  children,
  className,
  style,
  tone = "cyan",
  ...props
}: PixelBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 border-[3px] px-2.5 py-1 font-display text-[0.48rem] uppercase tracking-[0.18em] [background:var(--badge-bg)] [border-color:var(--badge-border)] [box-shadow:3px_3px_0_var(--badge-shadow)] [color:var(--badge-fg)] sm:text-[0.52rem]",
        className,
      )}
      style={{ ...badgeStyles[tone], ...style }}
      {...props}
    >
      {children}
    </span>
  );
}
