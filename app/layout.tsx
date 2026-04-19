import type { Metadata } from "next";
import { Space_Grotesk, Titan_One } from "next/font/google";

import { HandlePrompt } from "@/components/onboarding/HandlePrompt";
import { AppFrame } from "@/components/shared/AppFrame";
import { IdentityBootstrap } from "@/components/shared/IdentityBootstrap";
import { getSiteUrl } from "@/lib/env";

import "./globals.css";

const fontDisplay = Titan_One({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const fontBody = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "SideQuest",
    template: "%s | SideQuest",
  },
  description:
    "Tactile 8-bit side quests for turning everyday life into a playable run.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fontDisplay.variable} ${fontBody.variable}`}
    >
      <body className="min-h-screen bg-[var(--bg)] font-body text-[var(--text)]">
        <div className="relative isolate flex min-h-screen flex-col overflow-hidden">
          <AppFrame>{children}</AppFrame>

          <HandlePrompt />
          <IdentityBootstrap />
        </div>
      </body>
    </html>
  );
}
