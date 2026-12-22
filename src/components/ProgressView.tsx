import { useMemo, useState } from "react";
import { Bell, Calendar } from "lucide-react";
import type { UserPrefs, WeightUnit, WorkoutRecord } from "../types";
import {
  computeWorkoutMetrics,
  convertWeight,
  estimateCalories,
  formatDate,
  formatDuration,
  formatNumber,
  isSameDay
} from "../utils/format";
import { ProgressRing } from "./ProgressRing";
import { ActivityChart, type ChartPoint } from "./ActivityChart";

interface ProgressViewProps {
  prefs: UserPrefs;
  unit: WeightUnit;
  history: WorkoutRecord[];
  onRepeatWorkout: (record: WorkoutRecord) => void;
  onDeleteWorkout: (id: string) => void;
  onToast: (message: string) => void;
}

type Period = "week" | "month" | "year";

export function ProgressView({
  prefs,
  unit,
  history,
  onRepeatWorkout,
  onDeleteWorkout,
  onToast
}: ProgressViewProps) {
  const [period, setPeriod] = useState<Period>("week");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const stats = useMemo(() => {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const windowDays = period === "week" ? 7 : period === "month" ? 30 : 365;
    const cutoff = now - (windowDays - 1) * dayMs;

    const filtered = history.filter(
      (h) => (h.completedAt || h.startedAt) >= cutoff
    );

    let totalMinutes = 0;
    let totalSets = 0;
    let totalVolume = 0;
    let totalKcal = 0;

    for (const s of filtered) {
      const m = computeWorkoutMetrics(s, unit);
      totalSets += m.completedSets;
      totalVolume += m.totalVolume;
      const mins = Math.round((s.durationMs || 0) / 60000);
      totalMinutes += mins;
      totalKcal += estimateCalories(s.durationMs || 0, m.completedSets);
    }

    const kcalGoal =
      period === "week"
        ? prefs.dailyCalorieGoal || 2200
        : period === "month"
          ? (prefs.dailyCalorieGoal || 2200) * 4
          : (prefs.dailyCalorieGoal || 2200) * 48;

    const moveGoal =
      period === "week"
        ? (prefs.dailyActiveMinutesGoal || 60) * 3
        : period === "month"
          ? (prefs.dailyActiveMinutesGoal || 60) * 12
          : (prefs.dailyActiveMinutesGoal || 60) * 140;

    const setsGoal =
      period === "week" ? 48 : period === "month" ? 190 : 2000;

    const baseVolGoalKg = prefs.volumeGoalKg || 14000;
    const volGoalPeriod =
      period === "week"
        ? baseVolGoalKg
        : period === "month"
          ? baseVolGoalKg * 4
          : baseVolGoalKg * 48;
    const displayVolGoal =
      unit === "lb" ? Math.round(volGoalPeriod * 2.20462) : volGoalPeriod;

    // Build chart points
    const points: ChartPoint[] = [];
    if (period === "week") {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now - i * dayMs);
        const mins = filtered
          .filter((h) => isSameDay(h.completedAt || h.startedAt, d.getTime()))
          .reduce((acc, s) => acc + Math.round((s.durationMs || 0) / 60000), 0);
        points.push({
          label: d.toLocaleDateString(undefined, { weekday: "short" }),
          value: mins,
          unit: "min"
        });
      }
    } else if (period === "month") {
      for (let w = 3; w >= 0; w--) {
        const start = now - (w + 1) * 7 * dayMs;
        const end = now - w * 7 * dayMs;
        const mins = filtered
          .filter((h) => {
            const ts = h.completedAt || h.startedAt;
            return ts >= start && ts < end;
          })
          .reduce((acc, s) => acc + Math.round((s.durationMs || 0) / 60000), 0);
        points.push({ label: `W${4 - w}`, value: mins, unit: "min" });
      }
    } else {
      for (let m = 5; m >= 0; m--) {
        const d = new Date();
        d.setMonth(d.getMonth() - m);
        const mins = filtered
          .filter((h) => {
            const hd = new Date(h.completedAt || h.startedAt);
            return (
              hd.getMonth() === d.getMonth() &&
              hd.getFullYear() === d.getFullYear()
            );
          })
          .reduce((acc, s) => acc + Math.round((s.durationMs || 0) / 60000), 0);
        points.push({
          label: d.toLocaleDateString(undefined, { month: "short" }),
          value: mins,
          unit: "min"
        });
      }
    }

    const startLabel = new Date(cutoff).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short"
    });
    const endLabel = new Date(now).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short"
    });

    return {
      totalMinutes,
      totalSets,
      totalVolume,
      totalKcal,
      kcalGoal,
      moveGoal,
      setsGoal,
      displayVolGoal,
      points,
      rangeLabel: `${startLabel} – ${endLabel}`
    };
  }, [history, period, unit, prefs]);

  const kcalDelta = stats.totalKcal - stats.kcalGoal;
  const kcalPct = Math.min(
    100,
    Math.round((stats.totalKcal / Math.max(1, stats.kcalGoal)) * 100)
  );
  const movePct = Math.min(
    100,
    Math.round((stats.totalMinutes / Math.max(1, stats.moveGoal)) * 100)
  );
  const setsPct = Math.min(
    100,
    Math.round((stats.totalSets / Math.max(1, stats.setsGoal)) * 100)
  );
  const volPct = Math.min(
    100,
    Math.round((stats.totalVolume / Math.max(1, stats.displayVolGoal)) * 100)
  );

  const volShort =
    stats.totalVolume >= 1000
      ? `${(stats.totalVolume / 1000).toFixed(1)}k`
      : formatNumber(stats.totalVolume);
  const volGoalShort =
    stats.displayVolGoal >= 1000
      ? `${Math.round(stats.displayVolGoal / 1000)}k`
      : formatNumber(stats.displayVolGoal);

  return (
    <section className="view" aria-label="Progress">
      <div className="page-header">
        <h1 className="page-title">Progress</h1>
        <button
          type="button"
          className="circle-btn circle-btn-outline"
          aria-label="Training tip"
          onClick={() =>
            onToast(
              history.length === 0
                ? "Log your first workout to populate your charts."
                : "Consistency compounds — aim for small wins every week."
            )
          }
        >
          <Bell size={18} strokeWidth={1.9} />
        </button>
      </div>

      <div className="segmented-pills" role="tablist" aria-label="Time range">
        {(["week", "month", "year"] as const).map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={period === p}
            className={`seg-pill ${period === p ? "active" : ""}`}
            onClick={() => setPeriod(p)}
          >
            {p[0].toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      <div className="card calories-card">
        <div>
          <div className="metric-eyebrow">Est. calories burned</div>
          <div className="calories-big tabular">
            {stats.totalKcal.toLocaleString()}
          </div>
          <div className="calories-goal tabular">
            of {stats.kcalGoal.toLocaleString()} goal
          </div>
        </div>
        <ProgressRing value={kcalPct} size={76} strokeWidth={8}>
          <span className="tabular" style={{ fontSize: "0.78rem", fontWeight: 700 }}>
            {kcalDelta >= 0 ? `+${kcalDelta}` : `${kcalPct}%`}
          </span>
        </ProgressRing>
      </div>

      <div className="card">
        <div className="chart-card-head">
          <span className="chart-card-title">Active minutes</span>
          <span className="chart-card-range">{stats.rangeLabel}</span>
        </div>
        <ActivityChart points={stats.points} />
      </div>

      <div className="mini-stats-grid">
        <div className="mini-stat-card">
          <span className="mini-stat-label">Move</span>
          <div className="mini-stat-value-row tabular">
            <span className="mini-stat-value">{stats.totalMinutes}</span>
            <span className="mini-stat-target">/{stats.moveGoal}m</span>
          </div>
          <div className="mini-bar-track">
            <div className="mini-bar-fill" style={{ width: `${movePct}%` }} />
          </div>
        </div>

        <div className="mini-stat-card">
          <span className="mini-stat-label">Sets</span>
          <div className="mini-stat-value-row tabular">
            <span className="mini-stat-value">{stats.totalSets}</span>
            <span className="mini-stat-target">/{stats.setsGoal}</span>
          </div>
          <div className="mini-bar-track">
            <div className="mini-bar-fill" style={{ width: `${setsPct}%` }} />
          </div>
        </div>

        <div className="mini-stat-card">
          <span className="mini-stat-label">Volume</span>
          <div className="mini-stat-value-row tabular">
            <span className="mini-stat-value">{volShort}</span>
            <span className="mini-stat-target">
              /{volGoalShort} {unit}
            </span>
          </div>
          <div className="mini-bar-track">
            <div className="mini-bar-fill" style={{ width: `${volPct}%` }} />
          </div>
        </div>
      </div>

      <div className="section-block" id="historySection">
        <div className="section-header">
          <h2 className="section-title">Recent workouts</h2>
          <span className="muted-xs tabular">{history.length} total</span>
        </div>

        <div className="history-list">
          {history.length === 0 ? (
            <div className="empty-card">
              <div className="empty-icon" aria-hidden="true">
                <Calendar size={22} strokeWidth={1.8} />
              </div>
              <h3>No workouts yet</h3>
              <p className="muted-sm">
                Tap the + button below to log your first session and track progress here.
              </p>
            </div>
          ) : (
            history.map((session) => {
              const m = computeWorkoutMetrics(session, unit);
              const expanded = expandedIds.has(session.id);
              const srcUnit = session.unit || "kg";

              return (
                <article key={session.id} className="history-card">
                  <button
                    type="button"
                    className="history-card-header"
                    aria-expanded={expanded}
                    onClick={() => toggleExpanded(session.id)}
                  >
                    <div>
                      <div className="history-card-title">{session.name}</div>
                      <div className="history-card-meta">
                        <span>
                          {formatDate(session.completedAt || session.startedAt)}
                        </span>
                        <span>·</span>
                        <span className="tabular">
                          {formatDuration(session.durationMs || 0)}
                        </span>
                      </div>
                    </div>
                    <div className="history-card-metrics">
                      <span className="history-pill tabular">
                        {m.completedSets} sets
                      </span>
                      <span className="history-pill tabular">
                        {formatNumber(m.totalVolume)} {unit}
                      </span>
                    </div>
                  </button>

                  {expanded && (
                    <div className="history-card-body">
                      {session.notes && (
                        <p className="muted-sm" style={{ paddingTop: 12 }}>
                          {session.notes}
                        </p>
                      )}
                      {session.exercises.map((ex) => (
                        <div key={ex.id} className="history-exercise-row">
                          <span className="history-exercise-name">
                            {ex.name}
                          </span>
                          <div className="history-set-chips">
                            {ex.sets.map((s) => {
                              const w =
                                Number(
                                  convertWeight(s.weight || 0, srcUnit, unit)
                                ) || 0;
                              const label =
                                ex.type === "bodyweight" && w === 0
                                  ? "BW"
                                  : ex.type === "bodyweight" && w > 0
                                    ? `BW +${formatNumber(w)} ${unit}`
                                    : `${formatNumber(w)} ${unit}`;
                              return (
                                <span key={s.id} className="set-chip tabular">
                                  {label} × {s.reps}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                      <div className="history-card-actions">
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => onRepeatWorkout(session)}
                        >
                          Repeat
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => onDeleteWorkout(session.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
