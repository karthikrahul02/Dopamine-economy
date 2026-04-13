import { NextResponse } from "next/server";
import { calculateScore } from "@/lib/scoring";
import { LoggedActivity } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as { activities?: LoggedActivity[] };
  const activities = body.activities ?? [];

  return NextResponse.json({
    score: calculateScore(activities),
  });
}
