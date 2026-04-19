"use client";

import Link from "next/link";
import { House, Send, Trophy, Users } from "lucide-react";
import { usePathname } from "next/navigation";

import { Header } from "@/components/shared/Header";

const dockItems = [
  { href: "/", label: "Home", icon: House },
  { href: "/feed", label: "Feed", icon: Users },
  { href: "/leaderboard", label: "Hall", icon: Trophy },
  { href: "/submit", label: "Submit", icon: Send },
];

export function AppFrame({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <>
      <Header />

      <div
        className={`${
          isHome ? "relative z-10 flex flex-1 pt-16" : "app-page-stage relative z-10 flex flex-1 pt-16"
        } pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-0`}
      >
        {children}
      </div>

      <nav className="app-mobile-dock fixed inset-x-0 bottom-0 z-40 md:hidden">
        <div className="grid h-24 grid-cols-4 items-end pb-4">
          {dockItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`mx-auto flex w-16 flex-col items-center justify-center gap-1 p-2 font-display text-[0.5rem] uppercase tracking-[0.16em] transition-transform ${
                  active
                    ? "-translate-y-2 border-[3px] border-black bg-[var(--accent-yellow)] text-black shadow-[4px_4px_0_0_#000]"
                    : "text-white/90"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
