"use client";

import type { ButtonHTMLAttributes, CSSProperties } from "react";
import { forwardRef } from "react";

import { cn } from "@/components/shared/cn";

export type PixelButtonVariant = "primary" | "secondary" | "danger" | "ghost";
export type PixelButtonSize = "sm" | "md" | "lg";

type PixelStyleVars = CSSProperties & Record<string, string>;

const variantStyles: Record<PixelButtonVariant, PixelStyleVars> = {
  primary: {
    "--button-bg": "var(--accent-red)",
    "--button-fg": "var(--surface)",
    "--button-border": "var(--ink)",
    "--button-shadow": "var(--accent-red-dark)",
  },
  secondary: {
    "--button-bg": "var(--accent-yellow)",
    "--button-fg": "var(--ink)",
    "--button-border": "var(--ink)",
    "--button-shadow": "var(--accent-yellow-dark)",
  },
  danger: {
    "--button-bg": "var(--danger)",
    "--button-fg": "var(--surface)",
    "--button-border": "var(--ink)",
    "--button-shadow": "var(--accent-red-dark)",
  },
  ghost: {
    "--button-bg": "var(--surface)",
    "--button-fg": "var(--text)",
    "--button-border": "var(--ink)",
    "--button-shadow": "var(--accent-blue-dark)",
  },
};

const sizeClasses: Record<PixelButtonSize, string> = {
  sm: "h-10 px-3 text-[0.58rem] sm:text-[0.64rem]",
  md: "h-12 px-4 text-[0.66rem] sm:text-[0.72rem]",
  lg: "h-14 px-5 text-[0.74rem] sm:text-[0.8rem]",
};

type PixelButtonClassOptions = {
  size?: PixelButtonSize;
  className?: string;
};

export function pixelButtonClasses({
  size = "md",
  className,
}: PixelButtonClassOptions = {}) {
  return cn(
    "inline-flex select-none items-center justify-center gap-2 border-[3px] pb-[0.08em] font-display uppercase tracking-[0.16em] transition-all duration-100 [background:var(--button-bg)] [border-color:var(--button-border)] [box-shadow:0_4px_0_var(--button-shadow)] [color:var(--button-fg)] hover:translate-y-[2px] hover:[box-shadow:0_2px_0_var(--button-shadow)] active:translate-y-[4px] active:[box-shadow:0_0_0_var(--button-shadow)] disabled:pointer-events-none disabled:opacity-50 disabled:[box-shadow:0_0_0_var(--button-shadow)]",
    sizeClasses[size],
    className,
  );
}

export type PixelButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: PixelButtonVariant;
  size?: PixelButtonSize;
};

export const PixelButton = forwardRef<HTMLButtonElement, PixelButtonProps>(
  (
    { className, size = "md", style, type = "button", variant = "primary", ...props },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={pixelButtonClasses({ className, size })}
        style={{ ...variantStyles[variant], ...style }}
        {...props}
      />
    );
  },
);

PixelButton.displayName = "PixelButton";

export function pixelButtonStyleVars(variant: PixelButtonVariant = "primary") {
  return variantStyles[variant];
}
