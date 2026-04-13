"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import clsx from "clsx";
import {
  Activity,
  ArrowDown,
  BrainCircuit,
  Flame,
  MoonStar,
  Plus,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { activityTemplates } from "@/lib/activity-templates";
import { seededActivities } from "@/lib/demo-data";
import { buildSnapshot, calculateScore, generateInsights, scoreActivity, suggestInterventions } from "@/lib/scoring";
import { DashboardSnapshot, InsightCard, Intervention, LoggedActivity } from "@/lib/types";

const storageKey = "dopamine-economy-activities";

function scoreTone(score: number) {
  if (score < 0) {
    return "text-rose-200";
  }

  if (score < 25) {
    return "text-amber-100";
  }

  return "text-emerald-100";
}

function panelTone(score: number) {
  if (score < 0) {
    return "from-rose-500/18 via-orange-500/8 to-transparent";
  }

  if (score < 25) {
    return "from-amber-400/16 via-yellow-500/6 to-transparent";
  }

  return "from-emerald-400/18 via-lime-400/8 to-transparent";
}

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;

    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

export function Dashboard() {
  const [activities, setActivities] = useState<LoggedActivity[]>(seededActivities);
  const [insights, setInsights] = useState<InsightCard[]>([]);
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState(activityTemplates[0]?.id ?? "");
  const [duration, setDuration] = useState(20);
  const [isPending, startTransition] = useTransition();

  const hero = useReveal<HTMLElement>();
  const story = useReveal<HTMLElement>();
  const dashboard = useReveal<HTMLElement>();
  const detail = useReveal<HTMLElement>();

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey);

    if (stored) {
      try {
        const parsed = JSON.parse(stored) as LoggedActivity[];
        setActivities(parsed);
        return;
      } catch {
        window.localStorage.removeItem(storageKey);
      }
    }

    window.localStorage.setItem(storageKey, JSON.stringify(seededActivities));
  }, []);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(activities));
    const snapshot = buildSnapshot(new Date().toISOString().slice(0, 10), activities, 4);

    startTransition(async () => {
      try {
        const response = await fetch("/api/insights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ activities, streak: 4 }),
        });

        if (!response.ok) {
          throw new Error("Insight request failed");
        }

        const data = (await response.json()) as { insights: InsightCard[]; interventions: Intervention[] };
        setInsights(data.insights);
        setInterventions(data.interventions);
      } catch {
        setInsights(generateInsights(snapshot));
        setInterventions(suggestInterventions(snapshot));
      }
    });
  }, [activities]);

  const snapshot: DashboardSnapshot = useMemo(
    () => buildSnapshot(new Date().toISOString().slice(0, 10), activities, 4),
    [activities],
  );

  const score = calculateScore(activities);

  const handleAddActivity = () => {
    const template = activityTemplates.find((item) => item.id === selectedTemplate);
    if (!template || Number.isNaN(duration) || duration <= 0) {
      return;
    }

    const entry: LoggedActivity = {
      id: crypto.randomUUID(),
      templateId: template.id,
      label: template.label,
      kind: template.kind,
      category: template.category,
      duration,
      timestamp: new Date().toISOString(),
      source: "manual",
    };

    setActivities((current) => [...current, entry]);
  };

  const totalUnits = snapshot.score.intake + snapshot.score.recovery;
  const intakeWidth = totalUnits === 0 ? 0 : (snapshot.score.intake / totalUnits) * 100;
  const recoveryWidth = 100 - intakeWidth;
  const chartMax = Math.max(...snapshot.timeline.map((entry) => Math.max(entry.intake, entry.recovery)), 10);

  return (
    <main className="min-h-screen overflow-x-hidden bg-black text-slate-50">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(120,119,198,0.14),_transparent_26%),radial-gradient(circle_at_20%_20%,_rgba(89,196,255,0.14),_transparent_28%),radial-gradient(circle_at_80%_30%,_rgba(255,107,107,0.12),_transparent_24%),linear-gradient(180deg,_#000_0%,_#040608_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:120px_120px] opacity-20" />
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <header className="glass-panel flex items-center justify-between rounded-full px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-cyan-100/75">Dopamine Economy</p>
            <p className="mt-1 text-sm text-slate-400">Behavioral intelligence for earned reward</p>
          </div>
          <a href="#control-panel" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10">
            Open dashboard
          </a>
        </header>

        <section
          ref={hero.ref}
          className={clsx(
            "grid min-h-[82vh] items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]",
            hero.visible ? "scroll-reveal is-visible" : "scroll-reveal",
          )}
        >
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.28em] text-cyan-100/80">
              <BrainCircuit className="h-4 w-4" />
              Dopamine Economy
            </div>
            <div className="space-y-5">
              <h1 className="max-w-4xl font-display text-5xl leading-[0.95] text-white sm:text-6xl lg:text-7xl">
                Turn cheap dopamine into visible debt and effort into earned recovery.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                This is the home screen for your internal economy. Every scroll, binge, study block, and workout gets priced, interpreted, and pushed back into awareness.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <a
                href="#control-panel"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-slate-200"
              >
                Enter control panel
              </a>
              <a
                href="#signal"
                className="rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                See how it works
              </a>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <HeroStat label="Daily score" value={`${score.score > 0 ? "+" : ""}${score.score}`} tone={scoreTone(score.score)} />
              <HeroStat label="Intake units" value={`${snapshot.score.intake}`} tone="text-rose-200" />
              <HeroStat label="Recovery units" value={`${snapshot.score.recovery}`} tone="text-emerald-200" />
            </div>
          </div>

          <div className="glass-panel relative overflow-hidden rounded-[36px] p-6">
            <div className={clsx("absolute inset-0 bg-gradient-to-br", panelTone(score.score))} />
            <div className="relative space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.26em] text-slate-400">Live readout</p>
                  <p className="mt-2 font-display text-6xl text-white">
                    {score.score > 0 ? "+" : ""}
                    {score.score}
                  </p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-black/30 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Status</p>
                  <p className="mt-1 text-lg font-semibold capitalize">{score.state}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>Debt pressure</span>
                  <span>{snapshot.score.intake}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>Recovery force</span>
                  <span>{snapshot.score.recovery}</span>
                </div>
                <div className="rounded-[28px] border border-white/10 bg-black/30 p-4 text-sm leading-7 text-slate-300">
                  You consumed {snapshot.score.intake} dopamine units today and earned back {snapshot.score.recovery}. The system keeps score so your habits can stop hiding in ambiguity.
                </div>
              </div>
              <div className="inline-flex items-center gap-2 text-sm text-slate-400">
                <ArrowDown className="h-4 w-4 animate-bounce" />
                Scroll to inspect the economy
              </div>
            </div>
          </div>
        </section>

        <section
          id="signal"
          ref={story.ref}
          className={clsx("grid gap-6 lg:grid-cols-3", story.visible ? "scroll-reveal is-visible" : "scroll-reveal")}
        >
          <StoryCard
            icon={TrendingDown}
            title="Intake is visible"
            body="Social loops, short-form video, gaming, and junk food stop feeling harmless when they are translated into actual units of debt."
          />
          <StoryCard
            icon={Target}
            title="Recovery is earned"
            body="Study, workouts, reading, and deep work are no longer vague good habits. They become measurable repayment actions."
          />
          <StoryCard
            icon={ShieldAlert}
            title="Intervention is active"
            body="The product does not just observe. It warns, reframes, and suggests a concrete recovery move before the loop deepens."
          />
        </section>

        <section
          id="control-panel"
          ref={dashboard.ref}
          className={clsx("space-y-6", dashboard.visible ? "scroll-reveal is-visible" : "scroll-reveal")}
        >
          <div className="glass-panel overflow-hidden rounded-[32px] p-6">
            <div className="grid gap-6 lg:grid-cols-[1.45fr_0.95fr]">
              <div className="space-y-6">
                <div className="space-y-3">
                  <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Control panel</p>
                  <h2 className="font-display text-4xl text-white sm:text-5xl">Dopamine Economy dashboard</h2>
                  <p className="max-w-xl text-sm leading-7 text-slate-300">
                    The foreground stays glassy and readable while the background stays fully black. This keeps the interface feeling like a brain console instead of a standard analytics page.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <MetricCard icon={TrendingDown} label="Intake" value={snapshot.score.intake} tone="rose" />
                  <MetricCard icon={TrendingUp} label="Recovery" value={snapshot.score.recovery} tone="emerald" />
                  <MetricCard icon={Flame} label="Streak" value={snapshot.streak} suffix="days" tone="amber" />
                </div>
              </div>

              <div className="glass-card space-y-4 rounded-[28px] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.22em] text-slate-400">Log behavior</p>
                    <h2 className="mt-1 font-display text-2xl">Earn or spend</h2>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-2 text-cyan-100">
                    <Plus className="h-5 w-5" />
                  </div>
                </div>
                <label className="space-y-2 text-sm">
                  <span className="text-slate-300">Activity</span>
                  <select
                    value={selectedTemplate}
                    onChange={(event) => setSelectedTemplate(event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-slate-50 outline-none transition focus:border-cyan-300"
                  >
                    {activityTemplates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2 text-sm">
                  <span className="text-slate-300">Duration (minutes)</span>
                  <input
                    type="number"
                    min={2}
                    step={1}
                    value={duration}
                    onChange={(event) => setDuration(Number(event.target.value))}
                    className="w-full rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-slate-50 outline-none transition focus:border-cyan-300"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleAddActivity}
                  className="w-full rounded-2xl bg-white px-4 py-3 font-semibold text-black transition hover:bg-slate-200"
                >
                  Add activity
                </button>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm leading-6 text-slate-300">
                  Manual logging is active now. Android Usage Stats, browser events, and hard interventions can attach to this same model next.
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="glass-panel rounded-[28px] p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.22em] text-slate-400">Economy curve</p>
                  <h2 className="mt-1 font-display text-2xl">Intake vs recovery</h2>
                </div>
                <div className="w-48 overflow-hidden rounded-full bg-white/5">
                  <div className="flex h-3">
                    <div className="bg-rose-400" style={{ width: `${intakeWidth}%` }} />
                    <div className="bg-emerald-400" style={{ width: `${recoveryWidth}%` }} />
                  </div>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-12 items-end gap-2">
                {snapshot.timeline.map((item, index) => (
                  <div key={item.hour} className="col-span-1 flex flex-col items-center gap-2">
                    <div className="flex h-44 w-full items-end gap-1">
                      <div
                        className="timeline-bar w-1/2 rounded-t-full bg-rose-400/90"
                        style={{ height: `${(item.intake / chartMax) * 100}%`, animationDelay: `${index * 28}ms` }}
                      />
                      <div
                        className="timeline-bar w-1/2 rounded-t-full bg-emerald-400/90"
                        style={{ height: `${(item.recovery / chartMax) * 100}%`, animationDelay: `${index * 28 + 120}ms` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400">{item.hour.slice(0, 2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <CardShell
                icon={ShieldAlert}
                title="AI insight engine"
                subtitle={isPending ? "Reading your pattern..." : "Behavioral interpretation"}
              >
                <div className="space-y-3">
                  {insights.map((insight) => (
                    <div key={insight.title} className="glass-card rounded-2xl p-4">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-cyan-100/80">
                        <Sparkles className="h-4 w-4" />
                        {insight.type}
                      </div>
                      <h3 className="mt-2 text-lg font-semibold">{insight.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{insight.body}</p>
                    </div>
                  ))}
                </div>
              </CardShell>

              <CardShell icon={MoonStar} title="Intervention engine" subtitle="Interrupt the loop before it owns the night">
                <div className="space-y-3">
                  {interventions.map((intervention) => (
                    <div key={intervention.id} className="glass-card rounded-2xl p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-semibold">{intervention.title}</h3>
                          <p className="mt-1 text-sm text-slate-300">{intervention.action}</p>
                        </div>
                        <div className="rounded-full bg-emerald-300 px-3 py-1 text-sm font-semibold text-black">
                          +{intervention.reward}
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-400">{intervention.reason}</p>
                    </div>
                  ))}
                </div>
              </CardShell>
            </div>
          </div>
        </section>

        <section
          ref={detail.ref}
          className={clsx("grid gap-6 lg:grid-cols-[0.95fr_1.05fr]", detail.visible ? "scroll-reveal is-visible" : "scroll-reveal")}
        >
          <CardShell icon={Activity} title="Trigger map" subtitle="Where debt is forming">
            <div className="grid gap-4 sm:grid-cols-3">
              {snapshot.topTriggers.map((trigger, index) => (
                <div key={trigger} className="glass-card rounded-[24px] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Trigger {index + 1}</p>
                  <p className="mt-3 text-lg font-semibold">{trigger}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-[24px] border border-amber-300/10 bg-amber-300/5 p-4 text-sm leading-6 text-slate-300">
              Core hook: "You consumed {snapshot.score.intake} dopamine units today but only earned {snapshot.score.recovery}."
            </div>
          </CardShell>

          <CardShell icon={BrainCircuit} title="Behavior ledger" subtitle="Every event is priced">
            <div className="space-y-3">
              {[...activities]
                .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
                .slice(0, 7)
                .map((activity) => {
                  const value = scoreActivity(activity);

                  return (
                    <div key={activity.id} className="glass-card flex items-center justify-between gap-4 rounded-2xl p-4">
                      <div>
                        <p className="font-medium">{activity.label}</p>
                        <p className="text-sm text-slate-400">
                          {activity.duration} min • {new Date(activity.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                      <div className={clsx("text-lg font-semibold", activity.kind === "intake" ? "text-rose-200" : "text-emerald-200")}>
                        {value > 0 ? "+" : ""}
                        {value}
                      </div>
                    </div>
                  );
                })}
            </div>
          </CardShell>
        </section>
      </div>
    </main>
  );
}

function HeroStat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="glass-card rounded-[24px] p-4">
      <p className="text-xs uppercase tracking-[0.26em] text-slate-400">{label}</p>
      <p className={clsx("mt-3 font-display text-3xl", tone)}>{value}</p>
    </div>
  );
}

function StoryCard({
  icon: Icon,
  title,
  body,
}: {
  icon: typeof TrendingDown;
  title: string;
  body: string;
}) {
  return (
    <div className="glass-panel rounded-[28px] p-6">
      <div className="inline-flex rounded-2xl border border-white/10 bg-white/5 p-3 text-cyan-100">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-5 font-display text-2xl text-white">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-slate-300">{body}</p>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  suffix,
  tone,
}: {
  icon: typeof TrendingUp;
  label: string;
  value: number;
  suffix?: string;
  tone: "rose" | "emerald" | "amber";
}) {
  const styles = {
    rose: "bg-rose-300/12 text-rose-100",
    emerald: "bg-emerald-300/12 text-emerald-100",
    amber: "bg-amber-300/12 text-amber-100",
  }[tone];

  return (
    <div className="glass-card rounded-[24px] p-4">
      <div className={clsx("inline-flex rounded-2xl p-2", styles)}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-4 text-sm uppercase tracking-[0.22em] text-slate-400">{label}</p>
      <p className="mt-1 font-display text-3xl">
        {value}
        {suffix ? <span className="ml-2 text-base font-body text-slate-400">{suffix}</span> : null}
      </p>
    </div>
  );
}

function CardShell({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: typeof BrainCircuit;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass-panel rounded-[28px] p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-slate-400">{subtitle}</p>
          <h2 className="mt-1 font-display text-2xl">{title}</h2>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/30 p-3 text-cyan-100">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {children}
    </section>
  );
}
