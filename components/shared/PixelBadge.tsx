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
    "--badge-bg": "var(--accent-blue)",
    "--badge-fg": "var(--surface)",
    "--badge-border": "var(--ink)",
    "--badge-shadow": "rgba(0, 0, 0, 1)",
  },
  yellow: {
    "--badge-bg": "var(--accent-yellow)",
    "--badge-fg": "var(--ink)",
    "--badge-border": "var(--ink)",
    "--badge-shadow": "rgba(0, 0, 0, 1)",
  },
  pink: {
    "--badge-bg": "var(--accent-rose)",
    "--badge-fg": "var(--text)",
    "--badge-border": "var(--ink)",
    "--badge-shadow": "rgba(0, 0, 0, 1)",
  },
  green: {
    "--badge-bg": "var(--surface-3)",
    "--badge-fg": "var(--text)",
    "--badge-border": "var(--ink)",
    "--badge-shadow": "rgba(0, 0, 0, 1)",
  },
  danger: {
    "--badge-bg": "var(--danger)",
    "--badge-fg": "var(--surface)",
    "--badge-border": "var(--ink)",
    "--badge-shadow": "rgba(0, 0, 0, 1)",
  },
  navy: {
    "--badge-bg": "var(--accent-red)",
    "--badge-fg": "var(--surface)",
    "--badge-border": "var(--ink)",
    "--badge-shadow": "rgba(0, 0, 0, 1)",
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
