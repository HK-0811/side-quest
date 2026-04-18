"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { PixelBadge } from "@/components/shared/PixelBadge";
import { pixelButtonClasses, pixelButtonStyleVars } from "@/components/shared/PixelButton";
import {
  SIDEQUEST_USER_EVENT,
  readStoredUser,
  type SideQuestUser,
} from "@/components/shared/local-user";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/feed", label: "Feed" },
  { href: "/leaderboard", label: "Ranks" },
  { href: "/submit", label: "Submit" },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [user, setUser] = useState<SideQuestUser | null>(null);

  useEffect(() => {
    const syncUser = () => {
      setUser(readStoredUser());
    };

    syncUser();
    window.addEventListener("storage", syncUser);
    window.addEventListener(SIDEQUEST_USER_EVENT, syncUser as EventListener);

    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener(SIDEQUEST_USER_EVENT, syncUser as EventListener);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b-[4px] border-[var(--border-strong)] bg-[rgba(7,11,28,0.86)] backdrop-blur-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,79,216,0.08),transparent_35%,rgba(0,246,255,0.08))]"
      />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex flex-col gap-3 lg:max-w-[28rem]">
          <Link className="inline-flex flex-col gap-2" href="/">
            <span className="font-display text-[0.95rem] uppercase tracking-[0.22em] text-[var(--text)] sm:text-[1.15rem]">
              SideQuest
            </span>
            <span className="font-body text-[1.55rem] uppercase tracking-[0.18em] text-[var(--text-muted)] sm:text-[1.8rem]">
              Roll a quest. Gain XP. Touch grass.
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <PixelBadge tone="pink">8-Bit Beta</PixelBadge>
            <PixelBadge tone="cyan">No Auth</PixelBadge>
            <PixelBadge tone="yellow">Arcade Shell Online</PixelBadge>
          </div>
        </div>

        <nav className="flex w-full flex-wrap gap-3 lg:w-auto" aria-label="Primary">
          {navItems.map((item) => {
            const active = isActivePath(pathname, item.href);

            return (
              <Link
                key={item.href}
                className={pixelButtonClasses({
                  className: "min-w-[calc(50%-0.375rem)] justify-center sm:min-w-[116px]",
                  size: "sm",
                })}
                aria-current={active ? "page" : undefined}
                href={item.href}
                style={pixelButtonStyleVars(active ? "primary" : "ghost")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="grid w-full gap-2 justify-self-end sm:w-auto">
          <PixelBadge tone="navy" className="justify-center text-center">
            Anonymous Identity
          </PixelBadge>
          <div className="pixel-panel flex min-h-[72px] w-full min-w-0 items-center gap-3 px-3 py-2 sm:min-w-[220px]">
            <div className="grid h-12 w-12 place-items-center border-[4px] border-[var(--accent-cyan)] bg-[rgba(0,246,255,0.12)] text-[1.8rem] [box-shadow:4px_4px_0_rgba(0,246,255,0.18)]">
              {user?.emoji ?? "?"}
            </div>
            <div className="min-w-0">
              <p className="font-display text-[0.5rem] uppercase tracking-[0.18em] text-[var(--accent-cyan)]">
                Current Handle
              </p>
              <p className="truncate font-body text-[1.45rem] uppercase tracking-[0.08em] text-[var(--text)] sm:text-[1.85rem]">
                {user?.handle ?? "New Player"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
