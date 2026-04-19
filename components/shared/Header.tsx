"use client";

import Link from "next/link";
import { ChevronDown, LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  SIDEQUEST_USER_EVENT,
  readStoredUser,
  type SideQuestUser,
} from "@/components/shared/local-user";
import { clearStoredIdentity } from "@/lib/identity";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/feed", label: "Feed" },
  { href: "/leaderboard", label: "Hall" },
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
  const router = useRouter();
  const [user, setUser] = useState<SideQuestUser | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    window.addEventListener("mousedown", handlePointerDown);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isMenuOpen]);

  function handleLogout() {
    clearStoredIdentity();
    setUser(null);
    setIsMenuOpen(false);
    router.refresh();
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b-[4px] border-black bg-[var(--accent-red)] shadow-[0_4px_0_0_var(--accent-red-dark)]">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <span className="font-display text-[1.15rem] uppercase tracking-tight text-white text-stroke sm:text-[1.45rem]">
              World 1-1
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {navItems.map((item) => {
            const active = isActivePath(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-display text-[0.74rem] uppercase tracking-[0.18em] ${
                  active ? "text-[var(--accent-yellow)] underline decoration-[3px] underline-offset-[8px]" : "text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-label="Player menu"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((current) => !current)}
              className={`flex min-h-11 items-center gap-2 border-[3px] border-black px-3 py-2 text-black shadow-[3px_3px_0_0_#000] transition-transform hover:translate-y-[1px] ${
                isMenuOpen
                  ? "bg-[var(--surface)]"
                  : "bg-[var(--accent-yellow)]"
              }`}
            >
              <span className="font-display text-[0.8rem] uppercase tracking-[0.12em]">
                {user?.emoji ?? "?"} {user?.handle ?? "Player"}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${isMenuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {isMenuOpen ? (
              <div className="absolute right-0 top-[calc(100%+0.6rem)] z-50 min-w-[13rem] border-[4px] border-black bg-[var(--surface)] p-3 shadow-[6px_6px_0_0_#000]">
                <p className="font-display text-[0.52rem] uppercase tracking-[0.18em] text-[var(--accent-red-dark)]">
                  Player Menu
                </p>
                {user ? (
                  <div className="mt-3 border-[3px] border-black bg-[var(--surface-2)] px-3 py-3 shadow-[3px_3px_0_0_#000]">
                    <p className="font-display text-[0.52rem] uppercase tracking-[0.16em] text-[var(--accent-red-dark)]">
                      Current Hero
                    </p>
                    <p className="mt-2 font-display text-[0.72rem] uppercase tracking-[0.12em] text-[var(--text)]">
                      {user.emoji} {user.handle}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
                    No player tag selected.
                  </p>
                )}

                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn-3d btn-primary mt-3 w-full px-3 py-3 font-display text-[0.62rem] uppercase tracking-[0.14em] text-white"
                  >
                    <span className="inline-flex items-center gap-2">
                      <LogOut className="h-4 w-4" />
                      Log Out
                    </span>
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
