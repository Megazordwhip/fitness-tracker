import { useMemo, useState } from "react";
import { Play, Plus, Search } from "lucide-react";
import type {
  ExerciseDef,
  MuscleGroup,
  WorkoutPlanTemplate
} from "../types";
import { estimateExerciseCalories } from "../utils/format";
import { ExerciseIcon } from "./ExerciseIcon";

interface PlanViewProps {
  starterPlans: WorkoutPlanTemplate[];
  exercises: ExerciseDef[];
  onStartPlan: (plan: WorkoutPlanTemplate) => void;
  onStartWithExercise: (exerciseId: string) => void;
  onOpenNewWorkout: () => void;
  onOpenBrowsePicker: () => void;
}

const MUSCLE_FILTERS: ("All" | MuscleGroup | "Bodyweight")[] = [
  "All",
  "Chest",
  "Back",
  "Shoulders",
  "Arms",
  "Legs",
  "Core",
  "Cardio",
  "Bodyweight"
];

export function PlanView({
  starterPlans,
  exercises,
  onStartPlan,
  onStartWithExercise,
  onOpenNewWorkout,
  onOpenBrowsePicker
}: PlanViewProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | MuscleGroup | "Bodyweight">("All");

  const filteredExercises = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises.filter((ex) => {
      const groupMatch =
        filter === "All" ||
        (filter === "Bodyweight"
          ? ex.type === "bodyweight" || ex.equipment === "Bodyweight"
          : ex.muscleGroup === filter);
      if (!groupMatch) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q)
      );
    });
  }, [exercises, search, filter]);

  return (
    <section className="view" aria-label="Workout plans">
      <div className="page-header">
        <h1 className="page-title">Plan</h1>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onOpenNewWorkout}
        >
          <Plus size={16} strokeWidth={2.4} />
          New
        </button>
      </div>

      <div className="section-block">
        <div className="section-header">
          <h2 className="section-title">Quick templates</h2>
          <span className="muted-xs">1-tap start</span>
        </div>

        <div className="plan-list">
          {starterPlans.map((plan) => (
            <button
              key={plan.id}
              type="button"
              className="exercise-row-card"
              onClick={() => onStartPlan(plan)}
            >
              <span className="exercise-thumb" aria-hidden="true">
                <Play size={18} fill="currentColor" />
              </span>
              <div className="exercise-row-info">
                <span className="exercise-row-title">{plan.name}</span>
                <span className="exercise-row-meta">
                  {plan.exerciseIds.length} exercises · ~{plan.estimatedMinutes} min
                </span>
              </div>
              <div className="exercise-row-right">
                <span className="exercise-row-stat tabular">
                  {plan.estimatedKcal}
                </span>
                <span className="exercise-row-unit">kcal</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="section-block">
        <div className="section-header">
          <h2 className="section-title">Exercise library</h2>
          <button
            type="button"
            className="text-link-btn"
            onClick={onOpenBrowsePicker}
          >
            + Build custom
          </button>
        </div>

        <div className="search-wrap">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder="Search exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-pills" role="tablist" aria-label="Filter muscle groups">
          {MUSCLE_FILTERS.map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={filter === g}
              className={`filter-pill ${filter === g ? "active" : ""}`}
              onClick={() => setFilter(g)}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="plan-list">
          {filteredExercises.length === 0 ? (
            <div className="empty-card empty-card-compact">
              <p className="muted-sm">No exercises match &ldquo;{search}&rdquo;.</p>
            </div>
          ) : (
            filteredExercises.map((ex) => {
              const kcal = estimateExerciseCalories(3, ex.defaultReps, ex.type);
              return (
                <button
                  key={ex.id}
                  type="button"
                  className="exercise-row-card"
                  onClick={() => onStartWithExercise(ex.id)}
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
                    <span className="exercise-row-meta">
                      {ex.muscleGroup} · {ex.equipment}
                      {ex.isCustom ? " · Custom" : ""}
                    </span>
                  </div>
                  <div className="exercise-row-right">
                    <span className="exercise-row-stat tabular">{kcal}</span>
                    <span className="exercise-row-unit">kcal</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
