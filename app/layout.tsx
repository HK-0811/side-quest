import type { Metadata } from "next";
import { Press_Start_2P, VT323 } from "next/font/google";

import { HandlePrompt } from "@/components/onboarding/HandlePrompt";
import { Header } from "@/components/shared/Header";

import "./globals.css";

const fontDisplay = Press_Start_2P({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const fontBody = VT323({
  variable: "--font-body",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "SideQuest",
    template: "%s | SideQuest",
  },
  description:
    "Retro 8-bit side quest generator for rolling bold real-world missions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontDisplay.variable} ${fontBody.variable}`}>
      <body className="min-h-screen bg-[var(--bg)] font-body text-[var(--text)]">
        <div className="relative isolate flex min-h-screen flex-col overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(0,246,255,0.18),_transparent_30%),radial-gradient(circle_at_85%_18%,_rgba(255,79,216,0.16),_transparent_20%),radial-gradient(circle_at_bottom_left,_rgba(255,215,0,0.14),_transparent_30%)]"
          />
          <div
            aria-hidden="true"
            className="arcade-float pointer-events-none absolute left-[6%] top-28 hidden h-20 w-20 border-[4px] border-[var(--accent-cyan)] bg-[rgba(0,246,255,0.08)] [box-shadow:8px_8px_0_rgba(0,246,255,0.18)] lg:block"
          />
          <div
            aria-hidden="true"
            className="arcade-float-alt pointer-events-none absolute bottom-24 right-[8%] hidden h-16 w-28 border-[4px] border-[var(--accent-pink)] bg-[rgba(255,79,216,0.08)] [box-shadow:8px_8px_0_rgba(255,79,216,0.2)] lg:block"
          />

          <Header />

          <main className="relative z-10 flex flex-1">
            <div className="mx-auto flex w-full max-w-7xl flex-1 px-4 pb-10 pt-6 sm:px-6 lg:px-8">
              <div className="retro-shell w-full p-4 sm:p-6 lg:p-8">
                {children}
              </div>
            </div>
          </main>

          <footer className="relative z-10 px-4 pb-8 sm:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 border-t-[4px] border-[var(--border)] pt-4 text-[0.65rem] uppercase tracking-[0.22em] text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
              <span className="font-display text-[0.55rem] text-[var(--accent-cyan)]">
                SideQuest Control Deck
              </span>
              <span className="font-body text-[1rem] tracking-[0.18em] sm:text-[1.35rem] sm:tracking-[0.2em]">
                Anonymous heroes. Browser-saved identity. Sharp corners only.
              </span>
            </div>
          </footer>

          <HandlePrompt />
        </div>
      </body>
    </html>
  );
}
