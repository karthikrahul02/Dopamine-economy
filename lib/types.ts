export type ActivityKind = "intake" | "recovery";

export type ActivityCategory =
  | "social"
  | "video"
  | "gaming"
  | "food"
  | "study"
  | "fitness"
  | "deep-work"
  | "reading"
  | "mindfulness";

export interface ActivityTemplate {
  id: string;
  label: string;
  kind: ActivityKind;
  category: ActivityCategory;
  unitsPerMinute: number;
  intensity: "light" | "medium" | "high";
  description: string;
  intervention?: string;
}

export interface LoggedActivity {
  id: string;
  templateId: string;
  label: string;
  kind: ActivityKind;
  category: ActivityCategory;
  duration: number;
  timestamp: string;
  source: "manual" | "device" | "prediction";
}

export interface ScoreBreakdown {
  intake: number;
  recovery: number;
  score: number;
  state: "debt" | "balanced" | "growth";
}

export interface InsightCard {
  title: string;
  body: string;
  type: "pattern" | "warning" | "opportunity";
}

export interface Intervention {
  id: string;
  title: string;
  reward: number;
  action: string;
  reason: string;
}

export interface DashboardSnapshot {
  date: string;
  activities: LoggedActivity[];
  score: ScoreBreakdown;
  timeline: Array<{
    hour: string;
    intake: number;
    recovery: number;
  }>;
  topTriggers: string[];
  streak: number;
}
