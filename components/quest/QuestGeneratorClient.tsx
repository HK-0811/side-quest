"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Target } from "lucide-react";

import { useRandomQuest } from "@/hooks/useRandomQuest";
import { useSavedQuests } from "@/hooks/useSavedQuests";
import { useQuestFilters } from "@/store/filters";

import { ArrowControls } from "./ArrowControls";
import { CategoryFilter } from "./CategoryFilter";
import { DifficultyFilter } from "./DifficultyFilter";
import { QuestCard } from "./QuestCard";
import { SavedQuestRail } from "./SavedQuestRail";
import { bodyFont, displayFont, pixelPanelClass } from "./questMeta";

export function QuestGeneratorClient() {
  const difficulty = useQuestFilters((state) => state.difficulty);
  const category = useQuestFilters((state) => state.category);
  const setDifficulty = useQuestFilters((state) => state.setDifficulty);
  const setCategory = useQuestFilters((state) => state.setCategory);
  const cycleDifficulty = useQuestFilters((state) => state.cycleDifficulty);

  const { currentQuest, history, historyIndex, hasLoaded, isLoading, error, previousQuest, nextQuest, refreshQuest, canGoBack, canGoForward } =
    useRandomQuest({ difficulty, category });

  const { savedQuests, savedCount, removeQuest, toggleQuest, isSaved } = useSavedQuests();

  const questIsSaved = currentQuest ? isSaved(currentQuest.id) : false;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070B1E] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(0,231,255,0.14),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(255,215,0,0.14),_transparent_24%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(16,29,72,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(16,29,72,0.6)_1px,transparent_1px)] bg-[size:36px_36px]" />

      <section className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className={`${pixelPanelClass} overflow-hidden p-5`}>
          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
                SideQuest Generator
              </p>
              <h1 className="mt-4 max-w-3xl text-2xl leading-relaxed text-white sm:text-4xl md:text-5xl" style={{ fontFamily: displayFont }}>
                Pull a real-world quest from the arcade board.
              </h1>
              <p className="mt-6 max-w-2xl text-[1.35rem] leading-[0.95] text-[#DCE1FF] sm:text-[1.85rem] sm:leading-none" style={{ fontFamily: bodyFont }}>
                Filter the approved quest pool, hammer the D-pad, save the good drops locally, and keep rerolling until the run feels illegal.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="border-4 border-[#2D3675] bg-[#0C1330] p-4">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
                  Queue State
                </p>
                <p className="mt-3 text-xl text-[#00E7FF] sm:text-2xl" style={{ fontFamily: displayFont }}>
                  {hasLoaded ? "ONLINE" : "BOOTING"}
                </p>
              </div>
              <div className="border-4 border-[#2D3675] bg-[#0C1330] p-4">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
                  History
                </p>
                <p className="mt-3 text-xl text-[#FFD700] sm:text-2xl" style={{ fontFamily: displayFont }}>
                  {historyIndex >= 0 ? `${historyIndex + 1}/${history.length}` : "0/0"}
                </p>
              </div>
              <div className="border-4 border-[#2D3675] bg-[#0C1330] p-4">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
                  Saved
                </p>
                <p className="mt-3 text-xl text-[#4ADE80] sm:text-2xl" style={{ fontFamily: displayFont }}>
                  {savedCount.toString().padStart(2, "0")}
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="flex flex-col gap-6">
            <DifficultyFilter value={difficulty} onChange={setDifficulty} />
            <CategoryFilter value={category} onChange={setCategory} />
            <SavedQuestRail savedQuests={savedQuests} onRemove={removeQuest} />
          </section>

          <section className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <ArrowControls
              onPrevious={previousQuest}
              onNext={nextQuest}
              onRefresh={refreshQuest}
              onCycleDifficultyUp={() => cycleDifficulty("up")}
              onCycleDifficultyDown={() => cycleDifficulty("down")}
              canGoBack={canGoBack}
              canGoForward={canGoForward}
              isLoading={isLoading}
            />

            <div className="flex flex-col gap-4">
              <div className={`${pixelPanelClass} flex flex-wrap items-center justify-between gap-3 p-4`}>
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center border-4 border-[#2D3675] bg-[#0C1330]">
                    <Target className="h-5 w-5 text-[#00E7FF]" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-[#8A92C4]" style={{ fontFamily: displayFont }}>
                      Active filters
                    </p>
                    <p className="mt-2 text-base text-white" style={{ fontFamily: displayFont }}>
                      {difficulty.toUpperCase()} / {category.toUpperCase()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 border-4 border-[#2D3675] bg-[#0C1330] px-3 py-2">
                  <Sparkles className={`h-4 w-4 text-[#FFD700] ${isLoading ? "animate-pulse" : ""}`} />
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#D6DBFF]" style={{ fontFamily: displayFont }}>
                    {isLoading ? "Rerolling" : "Ready"}
                  </span>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuest?.id ?? `${difficulty}-${category}-${history.length}-${isLoading}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                >
                  <QuestCard
                    quest={currentQuest}
                    isLoading={isLoading}
                    isSaved={questIsSaved}
                    onToggleSave={() => {
                      if (!currentQuest) {
                        return;
                      }

                      toggleQuest(currentQuest);
                    }}
                    error={error}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
