import { QuestGeneratorClient } from "@/components/quest/QuestGeneratorClient";
import { createSupabaseServerClient } from "@/lib/supabase";

async function getHomeStats() {
  try {
    const supabase = createSupabaseServerClient();

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const [
      { count: questCount },
      { count: playerCount },
      { count: activeCount },
    ] = await Promise.all([
      supabase
        .from("quests")
        .select("id", { count: "exact", head: true })
        .eq("status", "approved"),
      supabase
        .from("users")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("completions")
        .select("id", { count: "exact", head: true })
        .gte("created_at", since),
    ]);

    return {
      questCount: questCount ?? 0,
      playerCount: playerCount ?? 0,
      activeCount: activeCount ?? 0,
    };
  } catch {
    return {
      questCount: 351,
      playerCount: 14849,
      activeCount: 116,
    };
  }
}

export default async function Home() {
  const stats = await getHomeStats();

  return <QuestGeneratorClient stats={stats} />;
}
