import { activityTemplates } from "@/lib/activity-templates";
import { DashboardSnapshot, InsightCard, Intervention, LoggedActivity, ScoreBreakdown } from "@/lib/types";

const templateMap = new Map(activityTemplates.map((template) => [template.id, template]));

const round = (value: number) => Math.round(value);

export function scoreActivity(activity: LoggedActivity): number {
  const template = templateMap.get(activity.templateId);
  if (!template) {
    return 0;
  }

  const units = activity.duration * template.unitsPerMinute;
  return template.kind === "intake" ? -round(units) : round(units);
}

export function calculateScore(activities: LoggedActivity[]): ScoreBreakdown {
  const totals = activities.reduce(
    (acc, activity) => {
      const activityScore = scoreActivity(activity);

      if (activityScore < 0) {
        acc.intake += Math.abs(activityScore);
      } else {
        acc.recovery += activityScore;
      }

      return acc;
    },
    { intake: 0, recovery: 0 },
  );

  const score = totals.recovery - totals.intake;
  const state = score < 0 ? "debt" : score < 25 ? "balanced" : "growth";

  return {
    intake: totals.intake,
    recovery: totals.recovery,
    score,
    state,
  };
}

export function buildTimeline(activities: LoggedActivity[]) {
  const timeline = Array.from({ length: 24 }, (_, hour) => ({
    hour: `${String(hour).padStart(2, "0")}:00`,
    intake: 0,
    recovery: 0,
  }));

  for (const activity of activities) {
    const date = new Date(activity.timestamp);
    const bucket = timeline[date.getHours()];
    const value = Math.abs(scoreActivity(activity));

    if (activity.kind === "intake") {
      bucket.intake += value;
    } else {
      bucket.recovery += value;
    }
  }

  return timeline;
}

export function deriveTopTriggers(activities: LoggedActivity[]) {
  const counts = new Map<string, number>();

  for (const activity of activities) {
    if (activity.kind !== "intake") {
      continue;
    }

    counts.set(activity.label, (counts.get(activity.label) ?? 0) + Math.abs(scoreActivity(activity)));
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([label]) => label);
}

export function buildSnapshot(date: string, activities: LoggedActivity[], streak: number): DashboardSnapshot {
  return {
    date,
    activities,
    score: calculateScore(activities),
    timeline: buildTimeline(activities),
    topTriggers: deriveTopTriggers(activities),
    streak,
  };
}

export function generateInsights(snapshot: DashboardSnapshot): InsightCard[] {
  const highestIntake = [...snapshot.timeline].sort((a, b) => b.intake - a.intake)[0];
  const highestRecovery = [...snapshot.timeline].sort((a, b) => b.recovery - a.recovery)[0];
  const debtRatio = snapshot.score.intake === 0 ? snapshot.score.recovery : snapshot.score.intake / Math.max(snapshot.score.recovery, 1);

  return [
    {
      title: "Peak risk window",
      body:
        highestIntake.intake > 0
          ? `Your highest dopamine intake lands around ${highestIntake.hour}. That's the best time to intercept impulse loops.`
          : "No strong intake spike yet today. Keep the low-friction guardrails in place.",
      type: highestIntake.intake > 0 ? "warning" : "pattern",
    },
    {
      title: "Best recovery window",
      body:
        highestRecovery.recovery > 0
          ? `You recover best around ${highestRecovery.hour}. Schedule your hardest work there and protect it.`
          : "You have not logged a meaningful recovery block yet. A 20-minute sprint would shift the trajectory fast.",
      type: "opportunity",
    },
    {
      title: "Behavior read",
      body:
        debtRatio > 1.25
          ? "Today looks like escape over intention. Reduce stimulation first, then ask what state you were trying not to feel."
          : "Your recovery is keeping pace with intake. Stay deliberate and avoid stacking easy rewards back to back.",
      type: "pattern",
    },
  ];
}

export function suggestInterventions(snapshot: DashboardSnapshot): Intervention[] {
  const score = snapshot.score.score;
  const strongestTrigger = snapshot.topTriggers[0] ?? "distraction loops";

  return [
    {
      id: "pushups",
      title: "10 push-ups",
      reward: 5,
      action: "Use movement to break the craving loop before it compounds.",
      reason: `Good immediate response when ${strongestTrigger.toLowerCase()} starts pulling attention.`,
    },
    {
      id: "focus-sprint",
      title: "20-minute focus sprint",
      reward: 12,
      action: "Resume the task you were already avoiding and earn momentum.",
      reason: score < 0 ? "You are in debt. High-friction effort is the fastest path back." : "This keeps today's balance from slipping.",
    },
    {
      id: "reading-reset",
      title: "12-minute reading reset",
      reward: 7,
      action: "Shift from rapid stimulation to slower attention training.",
      reason: "Useful when you want relief without another spike.",
    },
  ];
}
