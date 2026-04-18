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
    <section className="border-4 border-black bg-[#151a3d] p-5 text-white shadow-[6px_6px_0_0_#020817]">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className="grid h-20 w-20 place-items-center border-4 border-black bg-[#202a66] text-5xl shadow-[6px_6px_0_0_#000000]">
            {profile.emoji}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
              Rank #{profile.rank}
            </p>
            <h1 className="mt-3 text-3xl font-black uppercase tracking-[0.12em] text-white [overflow-wrap:anywhere]">
              {profile.handle}
            </h1>
            <p className="mt-2 text-base text-[#d0d9ff]">{profile.title}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="border-2 border-[#ffd84d] bg-[#43340d] px-3 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#fff5c2]">
            {formatXp(profile.totalXp)} XP
          </span>
          <span
            className={`border-2 px-3 py-2 text-xs font-black uppercase tracking-[0.14em] ${categoryMeta[profile.favoriteCategory].className}`}
          >
            {categoryMeta[profile.favoriteCategory].emoji}{" "}
            {categoryMeta[profile.favoriteCategory].label}
          </span>
        </div>
      </div>

      <p className="mt-5 max-w-3xl text-lg leading-8 text-[#ced8ff]">
        {profile.bio}
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-4">
        <div className="border-2 border-[#2c3674] bg-[#0d1230] p-4">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]">
            Verified
          </p>
          <p className="mt-2 text-2xl font-black text-white">
            {profile.verifiedQuests}
          </p>
        </div>
        <div className="border-2 border-[#2c3674] bg-[#0d1230] p-4">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]">
            Pending
          </p>
          <p className="mt-2 text-2xl font-black text-white">
            {profile.pendingQuests}
          </p>
        </div>
        <div className="border-2 border-[#2c3674] bg-[#0d1230] p-4">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]">
            Streak
          </p>
          <p className="mt-2 text-2xl font-black text-white">
            {profile.streakDays} days
          </p>
        </div>
        <div className="border-2 border-[#2c3674] bg-[#0d1230] p-4">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-[#8ea3ff]">
            Legit Rate
          </p>
          <p className="mt-2 text-2xl font-black text-[#44ff8b]">
            {profile.legitRate}%
          </p>
        </div>
      </div>
    </section>
  );
}
