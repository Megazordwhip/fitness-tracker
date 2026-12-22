import { useState } from "react";
import { Calendar, Plus } from "lucide-react";
import type { WeightUnit, WorkoutDraft, WorkoutRecord } from "../types";
import {
  computeWorkoutMetrics,
  convertWeight,
  formatDate,
  formatDuration,
  formatNumber
} from "../utils/format";

interface DashboardProps {
  unit: WeightUnit;
  exerciseCount: number;
  history: WorkoutRecord[];
  activeWorkout: WorkoutDraft | null;
  onStartWorkout: () => void;
  onResumeWorkout: () => void;
  onBrowseExercises: () => void;
  onRepeatWorkout: (record: WorkoutRecord) => void;
  onDeleteWorkout: (id: string) => void;
}

export function Dashboard({
  unit,
  exerciseCount,
  history,
  activeWorkout,
  onStartWorkout,
  onResumeWorkout,
  onBrowseExercises,
  onRepeatWorkout,
  onDeleteWorkout
}: DashboardProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  let totalSets = 0;
  let totalVolume = 0;
  for (const session of history) {
    const m = computeWorkoutMetrics(session, unit);
    totalSets += m.completedSets;
    totalVolume += m.totalVolume;
  }

  const draftMetrics = activeWorkout
    ? computeWorkoutMetrics(activeWorkout, unit)
    : null;

  return (
    <section className="view" aria-label="Dashboard">
      {activeWorkout && draftMetrics && (
        <div className="resume-banner" role="status">
          <div className="resume-banner-info">
            <span className="pulse-dot" aria-hidden="true" />
            <div>
              <strong>{activeWorkout.name || "Workout in progress"}</strong>
              <p className="muted-sm">
                {activeWorkout.exercises.length} exercises ·{" "}
                {draftMetrics.completedSets}/{draftMetrics.totalSets} sets done
              </p>
            </div>
          </div>
          <div className="resume-banner-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onResumeWorkout}
            >
              Resume
            </button>
          </div>
        </div>
      )}

      <div className="hero-card">
        <div className="hero-copy">
          <span className="eyebrow">Gym Session Tracker</span>
          <h1>Ready to train?</h1>
          <p className="hero-subtitle">
            Build a custom session from the exercise library, log every set,
            rep, and weight, and keep your progress saved locally.
          </p>
          <div className="hero-cta-row">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={onStartWorkout}
            >
              <Plus size={20} strokeWidth={2.4} aria-hidden="true" />
              Start New Workout
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={onBrowseExercises}
            >
              Browse Exercises
            </button>
          </div>
        </div>

        <div className="hero-stats" aria-label="Training summary">
          <div className="stat-tile">
            <span className="stat-label">Sessions</span>
            <span className="stat-value tabular">{history.length}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Total Sets</span>
            <span className="stat-value tabular">{totalSets}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Total Volume</span>
            <span className="stat-value tabular">
              {formatNumber(totalVolume)} {unit}
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Exercises</span>
            <span className="stat-value tabular">{exerciseCount}</span>
          </div>
        </div>
      </div>

      <section className="section-block" id="historySection">
        <div className="section-header">
          <div>
            <h2>Recent Workouts</h2>
            <p className="muted-sm">
              Completed sessions are saved automatically on this device.
            </p>
          </div>
        </div>

        <div className="history-list">
          {history.length === 0 ? (
            <div className="empty-card">
              <div className="empty-icon" aria-hidden="true">
                <Calendar size={26} strokeWidth={1.8} />
              </div>
              <h3>No workouts logged yet</h3>
              <p className="muted-sm">
                Hit &ldquo;Start New Workout&rdquo; above to log your first gym
                session.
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
                        <span>•</span>
                        <span className="tabular">
                          {formatDuration(session.durationMs || 0)}
                        </span>
                        <span>•</span>
                        <span>
                          {session.exercises.length} exercise
                          {session.exercises.length !== 1 ? "s" : ""}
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
                          className="btn btn-secondary btn-sm"
                          onClick={() => onRepeatWorkout(session)}
                        >
                          Repeat Workout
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
      </section>
    </section>
  );
}
