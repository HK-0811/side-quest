import { SubmitQuestForm } from "@/app/submit/SubmitQuestForm";

export default function SubmitPage() {
  return (
    <main className="min-h-screen bg-transparent px-4 py-8 text-[var(--text)] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <section className="cabinet-panel overflow-hidden p-0">
          <div className="brick-pattern px-6 py-4 text-white">
            <p className="font-display text-[0.6rem] uppercase tracking-[0.28em]">
              Submit A Quest
            </p>
          </div>
          <div className="p-6">
            <h1 className="max-w-4xl font-display text-3xl leading-tight sm:text-5xl">
              Add a new daily quest to the game.
            </h1>
            <p className="mt-4 max-w-2xl text-[1.05rem] leading-7 text-[var(--text-muted)] sm:text-[1.18rem]">
              Keep it short, clear, safe, and easy to prove with one photo. A good quest should be
              something a real player can understand in one glance.
            </p>
          </div>
        </section>

        <SubmitQuestForm />
      </div>
    </main>
  );
}
