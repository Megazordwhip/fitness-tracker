import { useMemo, useState } from "react";
import { Calendar, Dumbbell, Play } from "lucide-react";
import type {
  ExerciseDef,
  PlannedWorkout,
  UserPrefs,
  WeekdayKey,
  WeeklySplit,
  WorkoutDraft,
  WorkoutRecord
} from "../types";
import {
  computeWorkoutMetrics,
  estimateExerciseCalories,
  isSameDay
} from "../utils/format";
import { ProgressRing } from "./ProgressRing";
import { ExerciseIcon } from "./ExerciseIcon";

const JS_DAY_TO_KEY: Record<number, WeekdayKey> = {
  0: "sun",
  1: "mon",
  2: "tue",
  3: "wed",
  4: "thu",
  5: "fri",
  6: "sat"
};

interface HomeViewProps {
  prefs: UserPrefs;
  history: WorkoutRecord[];
  activeWorkout: WorkoutDraft | null;
  allExercises: ExerciseDef[];
  activeSplit: WeeklySplit | null;
  plannedWorkouts: PlannedWorkout[];
  onResumeWorkout: () => void;
  onStartPlannedWorkout: (workout: PlannedWorkout) => void;
  onStartWithExercise: (exerciseId: string) => void;
  onOpenPlanTab: () => void;
  onOpenProfileTab: () => void;
}

export function HomeView({
  prefs,
  history,
  activeWorkout,
  allExercises,
  activeSplit,
  plannedWorkouts,
  onResumeWorkout,
  onStartPlannedWorkout,
  onStartWithExercise,
  onOpenPlanTab,
  onOpenProfileTab
}: HomeViewProps) {
  const today = useMemo(() => new Date(), []);
  const [selectedOffset, setSelectedOffset] = useState(0);

  const days = useMemo(() => {
    // 6-day window: -1, 0 (today), +1, +2, +3, +4 (mirrors reference layout)
    const offsets = [-1, 0, 1, 2, 3, 4];
    return offsets.map((offset) => {
      const d = new Date(today);
      d.setDate(today.getDate() + offset);
      const hasWorkout = history.some((h) =>
        isSameDay(h.completedAt || h.startedAt, d.getTime())
      );
      return {
        offset,
        ts: d.getTime(),
        dayLabel: d.toLocaleDateString(undefined, { weekday: "short" }),
        dateNum: d.getDate(),
        hasWorkout
      };
    });
  }, [today, history]);

  const selectedDate = useMemo(() => {
    const d = new Date(today);
    d.setDate(today.getDate() + selectedOffset);
    return d;
  }, [today, selectedOffset]);
  const selectedDayTs = selectedDate.getTime();
  const selectedWeekdayKey = JS_DAY_TO_KEY[selectedDate.getDay()];
  const selectedWeekdayName = selectedDate.toLocaleDateString(undefined, {
    weekday: "long"
  });

  // Scheduled workout from the applied weekly split
  const scheduledWorkoutId = activeSplit?.schedule[selectedWeekdayKey] ?? null;
  const scheduledWorkout = scheduledWorkoutId
    ? plannedWorkouts.find((w) => w.id === scheduledWorkoutId) ?? null
    : null;

  // Weekly progress (last 7 days)
  const weeklyGoal = prefs.weeklyWorkoutGoal || 4;
  const sevenDaysAgo = Date.now() - 6 * 24 * 60 * 60 * 1000;
  const weeklyWorkouts = history.filter(
    (h) => (h.completedAt || h.startedAt) >= sevenDaysAgo
  ).length;
  const weeklyPct = Math.min(
    100,
    Math.round((weeklyWorkouts / Math.max(1, weeklyGoal)) * 100)
  );
  const remainingWorkouts = Math.max(0, weeklyGoal - weeklyWorkouts);

  // Selected day stats
  const daySessions = history.filter((h) =>
    isSameDay(h.completedAt || h.startedAt, selectedDayTs)
  );
  const dayCompletedSets = daySessions.reduce(
    (acc, s) => acc + computeWorkoutMetrics(s, prefs.unit).completedSets,
    0
  );
  const setsGoal = 12;
  const daySetsPct = Math.min(
    100,
    Math.round((dayCompletedSets / setsGoal) * 100)
  );

  const activeMetrics = activeWorkout
    ? computeWorkoutMetrics(activeWorkout, prefs.unit)
    : null;
  const activePct =
    activeMetrics && activeMetrics.totalSets > 0
      ? Math.round(
          (activeMetrics.completedSets / activeMetrics.totalSets) * 100
        )
      : 0;

  const userName = (prefs.userName || "Athlete").trim() || "Athlete";
  const initials = userName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const sectionHeading =
    daySessions.length > 0
      ? "Completed this day"
      : scheduledWorkout
        ? scheduledWorkout.name
        : selectedOffset === 0
          ? "Today's plan"
          : `${selectedWeekdayName}'s plan`;

  return (
    <section className="view" aria-label="Home">
      <div className="home-topbar">
        <button
          type="button"
          className="circle-btn circle-btn-dark"
          aria-label="IronLog home"
          onClick={() => setSelectedOffset(0)}
        >
          <Dumbbell size={18} strokeWidth={2.2} />
        </button>

        <button
          type="button"
          className="avatar-btn"
          aria-label="Open profile"
          onClick={onOpenProfileTab}
        >
          {initials || "A"}
        </button>
      </div>

      <div className="greeting-block">
        <span className="greeting-sub">Welcome back</span>
        <h1 className="greeting-name">{userName}</h1>
      </div>

      <div className="date-strip" role="tablist" aria-label="Recent days">
        {days.map((d) => (
          <button
            key={d.offset}
            type="button"
            role="tab"
            aria-selected={selectedOffset === d.offset}
            className={`date-pill ${selectedOffset === d.offset ? "active" : ""}`}
            onClick={() => setSelectedOffset(d.offset)}
          >
            <span className="date-pill-day">{d.dayLabel}</span>
            <span className="date-pill-num tabular">{d.dateNum}</span>
            {d.hasWorkout && <span className="date-pill-dot" aria-hidden="true" />}
          </button>
        ))}
      </div>

      {activeWorkout && activeMetrics && (
        <button
          type="button"
          className="active-draft-card"
          onClick={onResumeWorkout}
        >
          <ProgressRing value={activePct} size={52} strokeWidth={5}>
            <span className="tabular" style={{ fontSize: "0.7rem", fontWeight: 700 }}>
              {activePct}%
            </span>
          </ProgressRing>
          <div className="active-draft-info">
            <div className="active-draft-label">In progress</div>
            <div className="active-draft-title">
              {activeWorkout.name || "Active workout"}
            </div>
            <div className="active-draft-sub tabular">
              {activeMetrics.completedSets}/{activeMetrics.totalSets} sets done · Tap to continue
            </div>
          </div>
          <Play size={18} fill="currentColor" aria-hidden="true" />
        </button>
      )}

      <div className="card goal-card">
        <div className="goal-card-left">
          <span className="goal-eyebrow">Weekly goal</span>
          <div className="goal-headline tabular">
            {weeklyWorkouts}/{weeklyGoal} workouts
          </div>
          <p className="goal-sub">
            {remainingWorkouts === 0
              ? "Target hit for the week. Keep it up!"
              : `${remainingWorkouts} session${remainingWorkouts === 1 ? "" : "s"} left. About ${remainingWorkouts * 35} minutes.`}
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onOpenPlanTab}
          >
            Open plan
          </button>
        </div>

        <div className="goal-rings">
          <ProgressRing value={weeklyPct} size={62} strokeWidth={7}>
            <span className="tabular" style={{ fontSize: "0.74rem", fontWeight: 700 }}>
              {weeklyPct}%
            </span>
          </ProgressRing>
          <ProgressRing
            value={activeWorkout ? activePct : daySetsPct}
            size={62}
            strokeWidth={7}
          >
            <span className="tabular" style={{ fontSize: "0.74rem", fontWeight: 700 }}>
              {activeWorkout ? activePct : daySetsPct}%
            </span>
          </ProgressRing>
        </div>
      </div>

      <div className="section-block">
        <div className="section-header">
          <h2 className="section-title">{sectionHeading}</h2>
          {daySessions.length === 0 && scheduledWorkout ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onStartPlannedWorkout(scheduledWorkout)}
            >
              <Play size={13} fill="currentColor" aria-hidden="true" />
              Start
            </button>
          ) : (
            <button
              type="button"
              className="text-link-btn"
              onClick={onOpenPlanTab}
            >
              {activeSplit ? "Edit split" : "Choose split"}
            </button>
          )}
        </div>

        <div className="plan-list">
          {daySessions.length > 0 ? (
            daySessions.flatMap((session) =>
              session.exercises.slice(0, 4).map((ex) => {
                const avgReps =
                  ex.sets.reduce((s, r) => s + (Number(r.reps) || 0), 0) /
                  Math.max(1, ex.sets.length);
                const kcal = estimateExerciseCalories(
                  ex.sets.length,
                  avgReps,
                  ex.type
                );
                return (
                  <button
                    key={`${session.id}_${ex.id}`}
                    type="button"
                    className="exercise-row-card"
                    onClick={() => onStartWithExercise(ex.exerciseId)}
                  >
                    <span className="exercise-thumb" aria-hidden="true">
                      <ExerciseIcon
                        icon={ex.icon}
                        name={ex.name}
                        equipment={ex.equipment}
                        muscleGroup={ex.muscleGroup}
                      />
                    </span>
                    <div className="exercise-row-info">
                      <span className="exercise-row-title">{ex.name}</span>
                      <span className="exercise-row-meta tabular">
                        {ex.sets.length} sets · {Math.round(avgReps)} reps
                      </span>
                    </div>
                    <div className="exercise-row-right">
                      <span className="exercise-row-stat tabular">{kcal}</span>
                      <span className="exercise-row-unit">kcal</span>
                    </div>
                  </button>
                );
              })
            )
          ) : scheduledWorkout ? (
            scheduledWorkout.exercises.length === 0 ? (
              <div className="empty-card empty-card-compact">
                <p className="muted-sm">
                  No exercises added to &ldquo;{scheduledWorkout.name}&rdquo; yet.
                </p>
              </div>
            ) : (
              scheduledWorkout.exercises.map((item) => {
                const def = allExercises.find((e) => e.id === item.exerciseId);
                if (!def) return null;
                const kcal = estimateExerciseCalories(
                  item.sets,
                  item.reps,
                  def.type
                );
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="exercise-row-card"
                    onClick={() => onStartPlannedWorkout(scheduledWorkout)}
                  >
                    <span className="exercise-thumb" aria-hidden="true">
                      <ExerciseIcon
                        icon={def.icon}
                        name={def.name}
                        equipment={def.equipment}
                        muscleGroup={def.muscleGroup}
                      />
                    </span>
                    <div className="exercise-row-info">
                      <span className="exercise-row-title">{def.name}</span>
                      <span className="exercise-row-meta tabular">
                        {item.sets} sets · {item.reps} reps
                      </span>
                    </div>
                    <div className="exercise-row-right">
                      <span className="exercise-row-stat tabular">{kcal}</span>
                      <span className="exercise-row-unit">kcal</span>
                    </div>
                  </button>
                );
              })
            )
          ) : activeSplit ? (
            <div className="empty-card empty-card-compact">
              <Calendar size={20} className="muted-icon" aria-hidden="true" />
              <p className="muted-sm">
                Rest day — no workout scheduled for {selectedWeekdayName} in{" "}
                &ldquo;{activeSplit.name}&rdquo;.
              </p>
            </div>
          ) : (
            <div className="empty-card empty-card-compact">
              <Calendar size={20} className="muted-icon" aria-hidden="true" />
              <p className="muted-sm">
                No weekly split applied yet. Create or select a split in Plan to
                see your scheduled workouts here.
              </p>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={onOpenPlanTab}
              >
                Open plan
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
