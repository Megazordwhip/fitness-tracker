import { useMemo, useState } from "react";
import { Dumbbell, Play } from "lucide-react";
import type {
  ExerciseDef,
  UserPrefs,
  WorkoutDraft,
  WorkoutPlanTemplate,
  WorkoutRecord
} from "../types";
import {
  computeWorkoutMetrics,
  estimateExerciseCalories,
  isSameDay
} from "../utils/format";
import { ProgressRing } from "./ProgressRing";
import { ExerciseIcon } from "./ExerciseIcon";

interface HomeViewProps {
  prefs: UserPrefs;
  history: WorkoutRecord[];
  activeWorkout: WorkoutDraft | null;
  allExercises: ExerciseDef[];
  starterPlans: WorkoutPlanTemplate[];
  onResumeWorkout: () => void;
  onStartPlan: (plan: WorkoutPlanTemplate) => void;
  onStartWithExercise: (exerciseId: string) => void;
  onOpenPlanTab: () => void;
  onOpenProfileTab: () => void;
}

export function HomeView({
  prefs,
  history,
  activeWorkout,
  allExercises,
  starterPlans,
  onResumeWorkout,
  onStartPlan,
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

  const selectedDayTs = useMemo(() => {
    const d = new Date(today);
    d.setDate(today.getDate() + selectedOffset);
    return d.getTime();
  }, [today, selectedOffset]);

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

  const recommendedPlan = starterPlans[0];
  const recommendedExercises = (recommendedPlan?.exerciseIds || [])
    .map((id) => allExercises.find((e) => e.id === id))
    .filter((e): e is ExerciseDef => Boolean(e))
    .slice(0, 3);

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
          <h2 className="section-title">
            {daySessions.length > 0 ? "Completed this day" : "Today's plan"}
          </h2>
          <button
            type="button"
            className="text-link-btn"
            onClick={onOpenPlanTab}
          >
            See all
          </button>
        </div>

        <div className="plan-list">
          {daySessions.length > 0
            ? daySessions.flatMap((session) =>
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
            : recommendedExercises.map((ex) => {
                const kcal = estimateExerciseCalories(
                  3,
                  ex.defaultReps,
                  ex.type
                );
                return (
                  <button
                    key={ex.id}
                    type="button"
                    className="exercise-row-card"
                    onClick={() =>
                      recommendedPlan
                        ? onStartPlan(recommendedPlan)
                        : onStartWithExercise(ex.id)
                    }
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
                        3 sets · {ex.defaultReps} reps
                      </span>
                    </div>
                    <div className="exercise-row-right">
                      <span className="exercise-row-stat tabular">{kcal}</span>
                      <span className="exercise-row-unit">kcal</span>
                    </div>
                  </button>
                );
              })}
        </div>
      </div>
    </section>
  );
}
