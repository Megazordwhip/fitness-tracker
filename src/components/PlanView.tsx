import { useMemo, useState } from "react";
import { Calendar, Check, Pencil, Play, Plus, Search, Trash2 } from "lucide-react";
import type {
  ExerciseDef,
  MuscleGroup,
  PlannedWorkout,
  WeekdayKey,
  WeeklySplit,
  WorkoutPlanTemplate
} from "../types";
import { estimateExerciseCalories } from "../utils/format";
import { ExerciseIcon } from "./ExerciseIcon";
import { PlannedWorkoutModal } from "./PlannedWorkoutModal";

interface PlanViewProps {
  starterPlans: WorkoutPlanTemplate[];
  exercises: ExerciseDef[];
  plannedWorkouts: PlannedWorkout[];
  splits: WeeklySplit[];
  activeSplitId: string | null;
  onSetActiveSplit: (splitId: string | null) => void;
  onSavePlannedWorkout: (workout: PlannedWorkout) => void;
  onDeletePlannedWorkout: (workoutId: string) => void;
  onStartPlannedWorkout: (workout: PlannedWorkout) => void;
  onCreateSplit: (name: string) => void;
  onDeleteSplit: (splitId: string) => void;
  onAssignDay: (splitId: string, day: WeekdayKey, workoutId: string | null) => void;
  onCreateCustomExercise: (exercise: ExerciseDef) => void;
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

const WEEKDAYS: { key: WeekdayKey; short: string; label: string; jsDay: number }[] = [
  { key: "mon", short: "Mon", label: "Monday", jsDay: 1 },
  { key: "tue", short: "Tue", label: "Tuesday", jsDay: 2 },
  { key: "wed", short: "Wed", label: "Wednesday", jsDay: 3 },
  { key: "thu", short: "Thu", label: "Thursday", jsDay: 4 },
  { key: "fri", short: "Fri", label: "Friday", jsDay: 5 },
  { key: "sat", short: "Sat", label: "Saturday", jsDay: 6 },
  { key: "sun", short: "Sun", label: "Sunday", jsDay: 0 }
];

export function PlanView({
  starterPlans,
  exercises,
  plannedWorkouts,
  splits,
  activeSplitId,
  onSetActiveSplit,
  onSavePlannedWorkout,
  onDeletePlannedWorkout,
  onStartPlannedWorkout,
  onCreateSplit,
  onDeleteSplit,
  onAssignDay,
  onCreateCustomExercise,
  onStartPlan,
  onStartWithExercise,
  onOpenNewWorkout,
  onOpenBrowsePicker
}: PlanViewProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | MuscleGroup | "Bodyweight">("All");

  const [selectedSplitId, setSelectedSplitId] = useState<string | null>(
    splits[0]?.id ?? null
  );
  const [creatingSplit, setCreatingSplit] = useState(false);
  const [newSplitName, setNewSplitName] = useState("");

  const [editingWorkout, setEditingWorkout] = useState<PlannedWorkout | "new" | null>(
    null
  );

  const activeSplit =
    splits.find((s) => s.id === selectedSplitId) ?? splits[0] ?? null;
  const todayJsDay = new Date().getDay();

  const handleConfirmNewSplit = () => {
    const trimmed = newSplitName.trim();
    if (!trimmed) return;
    onCreateSplit(trimmed);
    setNewSplitName("");
    setCreatingSplit(false);
  };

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

  const estimatePlannedKcal = (pw: PlannedWorkout) =>
    pw.exercises.reduce((sum, item) => {
      const def = exercises.find((e) => e.id === item.exerciseId);
      if (!def) return sum;
      return sum + estimateExerciseCalories(item.sets, item.reps, def.type);
    }, 0);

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

      {/* Weekly Splits */}
      <div className="section-block">
        <div className="section-header">
          <h2 className="section-title">Weekly split</h2>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => setCreatingSplit((v) => !v)}
          >
            {creatingSplit ? "Cancel" : "+ New split"}
          </button>
        </div>

        {creatingSplit && (
          <div className="split-create-row">
            <input
              type="text"
              className="text-input"
              placeholder="e.g. 4-Day Upper / Lower"
              value={newSplitName}
              onChange={(e) => setNewSplitName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleConfirmNewSplit();
              }}
              autoFocus
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!newSplitName.trim()}
              onClick={handleConfirmNewSplit}
            >
              Create
            </button>
          </div>
        )}

        {splits.length === 0 ? (
          <div className="empty-card empty-card-compact">
            <Calendar size={20} className="muted-icon" aria-hidden="true" />
            <p className="muted-sm">
              Create a split (like Upper/Lower) and assign workouts to days of
              the week.
            </p>
            {!creatingSplit && (
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setCreatingSplit(true)}
              >
                <Plus size={14} strokeWidth={2.4} />
                Create split
              </button>
            )}
          </div>
        ) : (
          <div className="split-card">
            {splits.length > 1 && (
              <div className="filter-pills" role="tablist" aria-label="Splits">
                {splits.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={activeSplit?.id === s.id}
                    className={`filter-pill ${activeSplit?.id === s.id ? "active" : ""}`}
                    onClick={() => setSelectedSplitId(s.id)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            )}

            {activeSplit && (
              <>
                <div className="split-card-head">
                  <span className="split-card-title">{activeSplit.name}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        activeSplitId === activeSplit.id ? "btn-primary" : "btn-soft"
                      }`}
                      onClick={() =>
                        onSetActiveSplit(
                          activeSplitId === activeSplit.id ? null : activeSplit.id
                        )
                      }
                    >
                      {activeSplitId === activeSplit.id ? (
                        <>
                          <Check size={14} strokeWidth={2.4} />
                          Applied
                        </>
                      ) : (
                        "Apply to dashboard"
                      )}
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn-sm icon-btn-danger"
                      aria-label={`Delete split ${activeSplit.name}`}
                      onClick={() => {
                        onDeleteSplit(activeSplit.id);
                        setSelectedSplitId(null);
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="split-days-list">
                  {WEEKDAYS.map((day) => {
                    const assignedId = activeSplit.schedule[day.key] ?? null;
                    const assigned = assignedId
                      ? plannedWorkouts.find((w) => w.id === assignedId) ?? null
                      : null;
                    const isToday = day.jsDay === todayJsDay;

                    return (
                      <div
                        key={day.key}
                        className={`split-day-row ${isToday ? "is-today" : ""}`}
                      >
                        <div className="split-day-label">
                          <span className="split-day-short">{day.short}</span>
                          {isToday && (
                            <span className="split-today-dot" aria-label="Today" />
                          )}
                        </div>

                        <select
                          className="split-day-select"
                          aria-label={`${day.label} workout`}
                          value={assigned?.id ?? ""}
                          onChange={(e) =>
                            onAssignDay(
                              activeSplit.id,
                              day.key,
                              e.target.value || null
                            )
                          }
                        >
                          <option value="">Rest day</option>
                          {plannedWorkouts.map((pw) => (
                            <option key={pw.id} value={pw.id}>
                              {pw.name}
                            </option>
                          ))}
                        </select>

                        {assigned && (
                          <button
                            type="button"
                            className="icon-btn icon-btn-sm split-start-btn"
                            aria-label={`Start ${assigned.name}`}
                            onClick={() => onStartPlannedWorkout(assigned)}
                          >
                            <Play size={13} fill="currentColor" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* My Planned Workouts */}
      <div className="section-block">
        <div className="section-header">
          <h2 className="section-title">My workouts</h2>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => setEditingWorkout("new")}
          >
            + New workout
          </button>
        </div>

        {plannedWorkouts.length === 0 ? (
          <div className="empty-card empty-card-compact">
            <p className="muted-sm">
              Build reusable workouts (e.g. Upper A, Lower A) with your chosen
              exercises, sets, and reps.
            </p>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => setEditingWorkout("new")}
            >
              <Plus size={14} strokeWidth={2.4} />
              Create workout
            </button>
          </div>
        ) : (
          <div className="plan-list">
            {plannedWorkouts.map((pw) => {
              const totalSets = pw.exercises.reduce((s, e) => s + e.sets, 0);
              const kcal = estimatePlannedKcal(pw);
              return (
                <div key={pw.id} className="exercise-row-card planned-workout-card">
                  <button
                    type="button"
                    className="planned-workout-main"
                    onClick={() => onStartPlannedWorkout(pw)}
                  >
                    <span className="exercise-thumb" aria-hidden="true">
                      <Play size={18} fill="currentColor" />
                    </span>
                    <div className="exercise-row-info">
                      <span className="exercise-row-title">{pw.name}</span>
                      <span className="exercise-row-meta tabular">
                        {pw.exercises.length} exercises · {totalSets} sets
                        {kcal > 0 ? ` · ${kcal} kcal` : ""}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-sm"
                    aria-label={`Edit ${pw.name}`}
                    onClick={() => setEditingWorkout(pw)}
                  >
                    <Pencil size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick templates */}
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

      {editingWorkout && (
        <PlannedWorkoutModal
          initial={editingWorkout === "new" ? null : editingWorkout}
          exercises={exercises}
          onClose={() => setEditingWorkout(null)}
          onSave={(w) => {
            onSavePlannedWorkout(w);
            setEditingWorkout(null);
          }}
          onDelete={(id) => {
            onDeletePlannedWorkout(id);
            setEditingWorkout(null);
          }}
          onCreateCustomExercise={onCreateCustomExercise}
        />
      )}
    </section>
  );
}
