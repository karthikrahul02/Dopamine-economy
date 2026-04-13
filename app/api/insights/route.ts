import { NextResponse } from "next/server";
import { buildSnapshot, suggestInterventions } from "@/lib/scoring";
import { generateGeminiInsights } from "@/lib/gemini";
import { LoggedActivity } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as { activities?: LoggedActivity[]; streak?: number; date?: string };
  const activities = body.activities ?? [];
  const date = body.date ?? new Date().toISOString().slice(0, 10);
  const streak = body.streak ?? 4;

  const snapshot = buildSnapshot(date, activities, streak);
  const insights = await generateGeminiInsights(snapshot);
  const interventions = suggestInterventions(snapshot);

  return NextResponse.json({
    insights,
    interventions,
    snapshot,
  });
}
