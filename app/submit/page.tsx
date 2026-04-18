import Link from "next/link";

import { SubmitQuestForm } from "@/app/submit/SubmitQuestForm";

export default function SubmitPage() {
  return (
    <main className="min-h-screen bg-[#0a0e27] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <section className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="border-4 border-black bg-[#151a3d] p-6 shadow-[8px_8px_0_0_#020817]">
            <p className="text-xs font-black uppercase tracking-[0.32em] text-[#ff7a59]">
              Submit A Quest
            </p>
            <h1 className="mt-4 text-3xl font-black uppercase tracking-[0.12em] text-white sm:text-5xl">
              Build Better Trouble For The Feed.
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#ced8ff]">
              Pitch a challenge that sounds fun, readable, and hard to fake. The
              stronger the rules and proof spec, the faster the crowd will promote
              it into the live generator.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/feed"
                className="border-2 border-[#00f5d4] bg-[#0c3840] px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-[#ddfffa] shadow-[4px_4px_0_0_#000000]"
              >
                Study The Feed
              </Link>
              <Link
                href="/leaderboard"
                className="border-2 border-[#ffd84d] bg-[#4b3a0e] px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-[#fff4c2] shadow-[4px_4px_0_0_#000000]"
              >
                See What Scores
              </Link>
            </div>
          </div>

          <aside className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Design Rule
              </p>
              <p className="mt-3 text-lg leading-8 text-[#ced8ff]">
                Good quests feel specific, visible, and slightly embarrassing in a
                fun way.
              </p>
            </div>
            <div className="border-4 border-black bg-[#151a3d] p-5 shadow-[6px_6px_0_0_#020817]">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8ea3ff]">
                Anti-Cheese
              </p>
              <p className="mt-3 text-lg leading-8 text-[#ced8ff]">
                Require proof with a location cue, timestamp hint, or obvious
                before-and-after change.
              </p>
            </div>
          </aside>
        </section>

        <SubmitQuestForm />
      </div>
    </main>
  );
}
