import Link from "next/link";

import { ProfileCompletionList } from "@/app/profile/[handle]/ProfileCompletionList";
import { ProfileSummaryCard } from "@/app/profile/[handle]/ProfileSummaryCard";
import { getProfileData } from "@/app/profile/[handle]/mockProfileData";

type ProfilePageProps = {
  params: Promise<{
    handle: string;
  }>;
};

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { handle } = await params;
  const profile = await getProfileData(decodeURIComponent(handle));

  return (
    <main className="min-h-screen bg-transparent px-4 py-8 text-[var(--text)] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <ProfileSummaryCard profile={profile} />

        <section className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <div className="grid gap-6">
            <section className="cabinet-panel p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Trophy Case
              </p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {profile.badges.map((badge) => (
                  <article key={badge.label} className="cabinet-panel-soft p-4">
                    <h2 className="text-sm font-display uppercase tracking-[0.16em] text-[var(--text)]">
                      {badge.label}
                    </h2>
                    <p className="mt-3 text-[1rem] leading-7 text-[var(--text-muted)]">
                      {badge.description}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                    Recent Clears
                  </p>
                  <h2 className="mt-2 font-display text-2xl text-[var(--text)]">Replay Log</h2>
                </div>
                <Link
                  href="/feed"
                  className="btn-3d btn-secondary px-4 py-3 font-display text-[0.62rem] uppercase tracking-[0.16em]"
                >
                  Community Wall
                </Link>
              </div>
              <ProfileCompletionList completions={profile.recentCompletions} />
            </section>
          </div>

          <aside className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <section className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Next Milestone
              </p>
              <p className="mt-4 text-[1rem] leading-7 text-[var(--text)] sm:text-[1.08rem]">
                {profile.nextMilestone}
              </p>
            </section>
            <section className="cabinet-panel-soft p-5">
              <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
                Player Flavor
              </p>
              <p className="mt-4 text-[1rem] leading-7 text-[var(--text)] sm:text-[1.08rem]">
                This player card reads like a cabinet legend sheet: a title, a streak, and a few stories worth retelling.
              </p>
            </section>
          </aside>
        </section>
      </div>
    </main>
  );
}
