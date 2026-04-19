import { ImageResponse } from "next/og";

import { createSupabaseServerClient } from "@/lib/supabase";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

type QuestOgImageProps = {
  params: Promise<{
    id: string;
  }>;
};

const difficultyLabels = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
} as const;

const categoryLabels = {
  adventure: "Adventure",
  creative: "Creative",
  mental: "Mental",
  physical: "Physical",
  social: "Social",
} as const;

export default async function QuestOgImage({ params }: QuestOgImageProps) {
  const { id } = await params;
  const questId = decodeURIComponent(id);
  const supabase = createSupabaseServerClient();
  const { data: quest } = await supabase
    .from("quests")
    .select("title, description, difficulty, category, xp_reward")
    .eq("id", questId)
    .maybeSingle();

  const title = quest?.title ?? "SideQuest";
  const description =
    quest?.description ?? "Real-world side quests, daily clears, and proof-photo runs.";
  const difficulty = quest ? difficultyLabels[quest.difficulty] : "Live";
  const category = quest ? categoryLabels[quest.category] : "Quest";
  const xp = quest?.xp_reward ?? 0;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#5c94fc",
          color: "#291715",
          fontFamily: "sans-serif",
          padding: "40px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 40%), linear-gradient(180deg, #5c94fc 0%, #3673d9 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 36,
            left: 36,
            right: 36,
            height: 84,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "6px solid #000",
            background: "#930007",
            color: "#fff8f7",
            textTransform: "uppercase",
            letterSpacing: 8,
            fontSize: 34,
            fontWeight: 900,
          }}
        >
          SideQuest
        </div>
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            marginTop: 96,
            border: "8px solid #000",
            background: "#fff8f7",
            boxShadow: "16px 16px 0 #000",
            padding: "40px",
          }}
        >
          <div style={{ display: "flex", gap: 16 }}>
            <div
              style={{
                display: "flex",
                border: "4px solid #000",
                background: "#fcd400",
                padding: "12px 18px",
                fontSize: 26,
                fontWeight: 800,
                textTransform: "uppercase",
              }}
            >
              {difficulty}
            </div>
            <div
              style={{
                display: "flex",
                border: "4px solid #000",
                background: "#e52521",
                color: "#fff8f7",
                padding: "12px 18px",
                fontSize: 26,
                fontWeight: 800,
                textTransform: "uppercase",
              }}
            >
              {category}
            </div>
            <div
              style={{
                display: "flex",
                border: "4px solid #000",
                background: "#ffe9e6",
                padding: "12px 18px",
                fontSize: 26,
                fontWeight: 800,
                textTransform: "uppercase",
              }}
            >
              {xp} XP
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div
              style={{
                fontSize: 68,
                lineHeight: 1,
                fontWeight: 900,
                textTransform: "uppercase",
                maxWidth: 980,
              }}
            >
              {title}
            </div>
            <div
              style={{
                fontSize: 34,
                lineHeight: 1.3,
                color: "#5d3f3b",
                maxWidth: 980,
              }}
            >
              {description}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                border: "4px solid #000",
                background: "#5c94fc",
                color: "#fff8f7",
                padding: "12px 18px",
                fontSize: 24,
                fontWeight: 800,
                textTransform: "uppercase",
              }}
            >
              Complete the quest. Upload proof. Climb the board.
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 28,
                fontWeight: 900,
                textTransform: "uppercase",
              }}
            >
              sidequest
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
