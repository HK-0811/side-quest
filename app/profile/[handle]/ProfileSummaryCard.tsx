import { categoryMeta } from "@/components/feed/types";

import type { ProfileData } from "@/app/profile/[handle]/mockProfileData";

type ProfileSummaryCardProps = {
  profile: ProfileData;
};

function formatXp(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function ProfileSummaryCard({ profile }: ProfileSummaryCardProps) {
  return (
    <section className="cabinet-panel p-5 text-[var(--text)]">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className="grid h-20 w-20 place-items-center border-[4px] border-black bg-[var(--accent-blue)] text-5xl text-white shadow-[6px_6px_0_0_#000000]">
            {profile.emoji}
          </div>
          <div className="min-w-0">
            <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
              Rank #{profile.rank}
            </p>
            <h1 className="mt-3 font-display text-3xl uppercase tracking-[0.12em] text-[var(--text)] [overflow-wrap:anywhere]">
              {profile.handle}
            </h1>
            <p className="mt-2 text-[1rem] leading-7 text-[var(--text-muted)]">{profile.title}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="border-[3px] border-black bg-[var(--accent-yellow)] px-3 py-2 text-xs font-display uppercase tracking-[0.14em] text-black shadow-[3px_3px_0_0_#000]">
            {formatXp(profile.totalXp)} XP
          </span>
          <span
            className={`border-[3px] px-3 py-2 text-xs font-display uppercase tracking-[0.14em] shadow-[3px_3px_0_0_#000] ${categoryMeta[profile.favoriteCategory].className}`}
          >
            {categoryMeta[profile.favoriteCategory].emoji}{" "}
            {categoryMeta[profile.favoriteCategory].label}
          </span>
        </div>
      </div>

      <p className="mt-5 max-w-3xl text-[1rem] leading-7 text-[var(--text)] sm:text-[1.08rem]">
        {profile.bio}
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-4">
        <div className="cabinet-panel-soft p-4">
          <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
            Clears
          </p>
          <p className="mt-2 font-display text-2xl text-[var(--text)]">
            {profile.verifiedQuests}
          </p>
        </div>
        <div className="cabinet-panel-soft p-4">
          <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
            Under Review
          </p>
          <p className="mt-2 font-display text-2xl text-[var(--text)]">
            {profile.pendingQuests}
          </p>
        </div>
        <div className="cabinet-panel-soft p-4">
          <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
            Streak
          </p>
          <p className="mt-2 font-display text-2xl text-[var(--text)]">
            {profile.streakDays} days
          </p>
        </div>
        <div className="cabinet-panel-soft p-4">
          <p className="font-display text-[0.56rem] uppercase tracking-[0.24em] text-[var(--accent-red-dark)]">
            Crowd Love
          </p>
          <p className="mt-2 font-display text-2xl text-[var(--accent-red)]">
            {profile.legitRate}%
          </p>
        </div>
      </div>
    </section>
  );
}
