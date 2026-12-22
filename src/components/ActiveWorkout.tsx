import { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Play,
  Plus,
  Timer,
  Trash2,
  X
} from "lucide-react";
import type {
  ExerciseDef,
  WeightUnit,
  WorkoutDraft,
  WorkoutRecord,
  WorkoutSet
} from "../types";
import {
  computeWorkoutMetrics,
  convertWeight,
  estimateExerciseCalories,
  formatDuration,
  formatNumber,
  formatShortDate,
  getLastPerformed
} from "../utils/format";
import { ProgressRing } from "./ProgressRing";
import { ExerciseIcon } from "./ExerciseIcon";

interface ActiveWorkoutProps {
  workout: WorkoutDraft;
  unit: WeightUnit;
  history: WorkoutRecord[];
  allExercises: ExerciseDef[];
  onBack: () => void;
  onRename: (name: string) => void;
  onUpdateNotes: (notes: string) => void;
  onOpenPicker: () => void;
  onMoveExercise: (exId: string, direction: -1 | 1) => void;
  onRemoveExercise: (exId: string) => void;
  onAddSet: (exId: string) => void;
  onRemoveSet: (exId: string, setId: string) => void;
  onUpdateSet: (
    exId: string,
    setId: string,
    field: keyof Omit<WorkoutSet, "id">,
    value: number | "" | boolean
  ) => void;
  onFinish: () => void;
  onDiscard: () => void;
  onToast: (message: string) => void;
}

const REST_PRESETS = [
  { label: "60s", seconds: 60 },
  { label: "90s", seconds: 90 },
  { label: "2m", seconds: 120 }
];

export function ActiveWorkout({
  workout,
  unit,
  history,
  allExercises,
  onBack,
  onRename,
  onUpdateNotes,
  onOpenPicker,
  onMoveExercise,
  onRemoveExercise,
  onAddSet,
  onRemoveSet,
  onUpdateSet,
  onFinish,
  onDiscard,
  onToast
}: ActiveWorkoutProps) {
  const [elapsedMs, setElapsedMs] = useState(() =>
    Math.max(0, Date.now() - workout.startedAt)
  );
  const [restPreset, setRestPreset] = useState(0);
  const [restRemaining, setRestRemaining] = useState(0);
  const [panelTab, setPanelTab] = useState<"exercises" | "notes">("exercises");
  const [expandedExId, setExpandedExId] = useState<string | null>(
    () => workout.exercises[0]?.id ?? null
  );

  useEffect(() => {
    setElapsedMs(Math.max(0, Date.now() - workout.startedAt));
    const id = window.setInterval(() => {
      setElapsedMs(Math.max(0, Date.now() - workout.startedAt));
    }, 1000);
    return () => window.clearInterval(id);
  }, [workout.startedAt]);

  useEffect(() => {
    if (restRemaining <= 0) return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          setRestPreset(0);
          onToast("Rest complete — ready for your next set!");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRemaining > 0, onToast]);

  // Auto-expand first exercise if newly added
  useEffect(() => {
    if (!expandedExId && workout.exercises.length > 0) {
      setExpandedExId(workout.exercises[0].id);
    }
  }, [workout.exercises, expandedExId]);

  const startRest = (seconds: number) => {
    setRestPreset(seconds);
    setRestRemaining(seconds);
  };

  const stopRest = () => {
    setRestPreset(0);
    setRestRemaining(0);
  };

  const metrics = computeWorkoutMetrics(workout, unit);
  const progressPct =
    metrics.totalSets > 0
      ? Math.round((metrics.completedSets / metrics.totalSets) * 100)
      : 0;
  const remainingSets = Math.max(0, metrics.totalSets - metrics.completedSets);

  const getIncrement = (exerciseId: string): number => {
    const def = allExercises.find((e) => e.id === exerciseId);
    if (def) return unit === "lb" ? def.incrementLb || 5 : def.incrementKg || 2.5;
    return unit === "lb" ? 5 : 2.5;
  };

  const toggleExpand = (id: string) => {
    setExpandedExId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="view" aria-label="Active workout">
      <div className="workout-topbar">
        <button
          type="button"
          className="circle-btn circle-btn-dark"
          aria-label="Back to home"
          onClick={onBack}
        >
          <ChevronLeft size={20} strokeWidth={2.3} />
        </button>

        <span className="workout-date-label">
          {formatShortDate(workout.startedAt)}
        </span>

        <button
          type="button"
          className="circle-btn circle-btn-outline"
          aria-label="Discard workout"
          title="Discard workout"
          onClick={onDiscard}
        >
          <Trash2 size={17} strokeWidth={1.9} />
        </button>
      </div>

      <div className="workout-hero">
        <ProgressRing value={progressPct} size={156} strokeWidth={13}>
          <span
            className="tabular"
            style={{ fontSize: "2.35rem", fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.04em" }}
          >
            {progressPct}%
          </span>
          <span className="muted-xs" style={{ marginTop: 2 }}>
            Completed
          </span>
        </ProgressRing>

        <label htmlFor="workoutNameInput" className="sr-only">
          Workout name
        </label>
        <input
          id="workoutNameInput"
          type="text"
          className="workout-title-input"
          value={workout.name}
          placeholder="Workout name"
          maxLength={60}
          onChange={(e) => onRename(e.target.value)}
        />
        <p className="workout-hero-sub tabular">
          {workout.exercises.length === 0
            ? "Add exercises to begin your session"
            : remainingSets === 0
              ? `All sets completed · ${formatDuration(elapsedMs)}`
              : `${remainingSets} set${remainingSets === 1 ? "" : "s"} left · ${formatDuration(elapsedMs)} elapsed`}
        </p>
      </div>

      <div className="rest-strip">
        <div className="rest-strip-left">
          <Timer size={15} />
          <span>Rest</span>
          {restRemaining > 0 && (
            <span className="rest-badge tabular">
              {formatDuration(restRemaining * 1000)}
            </span>
          )}
        </div>
        <div className="rest-presets">
          {REST_PRESETS.map((p) => (
            <button
              key={p.seconds}
              type="button"
              className={`chip-btn ${restPreset === p.seconds ? "active" : ""}`}
              onClick={() => startRest(p.seconds)}
            >
              {p.label}
            </button>
          ))}
          {restRemaining > 0 && (
            <button type="button" className="chip-btn" onClick={stopRest}>
              Stop
            </button>
          )}
        </div>
      </div>

      <div className="card workout-panel">
        <div className="segmented-pills" role="tablist" aria-label="Workout details">
          <button
            type="button"
            role="tab"
            aria-selected={panelTab === "exercises"}
            className={`seg-pill ${panelTab === "exercises" ? "active" : ""}`}
            onClick={() => setPanelTab("exercises")}
          >
            Exercises
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={panelTab === "notes"}
            className={`seg-pill ${panelTab === "notes" ? "active" : ""}`}
            onClick={() => setPanelTab("notes")}
          >
            Notes
          </button>
        </div>

        {panelTab === "notes" ? (
          <div>
            <label htmlFor="workoutNotesInput" className="sr-only">
              Workout notes
            </label>
            <textarea
              id="workoutNotesInput"
              className="notes-textarea"
              placeholder="Write cues, how you felt, or targets for next time..."
              value={workout.notes || ""}
              onChange={(e) => onUpdateNotes(e.target.value)}
            />
          </div>
        ) : workout.exercises.length === 0 ? (
          <div style={{ textAlign: "center", padding: "20px 10px" }}>
            <p className="muted-sm" style={{ marginBottom: 14 }}>
              No exercises added yet. Build your session in seconds.
            </p>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={onOpenPicker}
            >
              <Plus size={16} strokeWidth={2.3} />
              Add exercises
            </button>
          </div>
        ) : (
          <div>
            {workout.exercises.map((ex, index) => {
              const isExpanded = expandedExId === ex.id;
              const isBodyweight = ex.type === "bodyweight";
              const inc = getIncrement(ex.exerciseId);
              const doneCount = ex.sets.filter((s) => s.completed).length;
              const avgReps =
                ex.sets.reduce((acc, s) => acc + (Number(s.reps) || 0), 0) /
                Math.max(1, ex.sets.length);
              const estKcal = estimateExerciseCalories(
                ex.sets.length,
                avgReps,
                ex.type
              );

              const last = getLastPerformed(history, ex.exerciseId);
              let lastSummary = "First time logging";
              if (last && last.sets.length > 0) {
                const top = last.sets.reduce((best, s) => {
                  const bw = Number(best.weight) || 0;
                  const sw = Number(s.weight) || 0;
                  if (sw > bw) return s;
                  if (
                    sw === bw &&
                    (Number(s.reps) || 0) > (Number(best.reps) || 0)
                  )
                    return s;
                  return best;
                }, last.sets[0]);
                const convW =
                  Number(convertWeight(top.weight || 0, last.unit, unit)) || 0;
                const wText =
                  isBodyweight && convW === 0
                    ? "BW"
                    : `${formatNumber(convW)} ${unit}`;
                lastSummary = `Last: ${wText} × ${top.reps}`;
              }

              return (
                <div key={ex.id} className="workout-exercise-item">
                  <button
                    type="button"
                    className="workout-exercise-trigger"
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpand(ex.id)}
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
                        {doneCount > 0 ? ` · ${doneCount} done` : ""}
                      </span>
                    </div>
                    <div className="exercise-row-right">
                      <span className="exercise-row-stat tabular">
                        {estKcal}
                      </span>
                      <span className="exercise-row-unit">kcal</span>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="workout-exercise-body">
                      <div className="workout-exercise-toolbar">
                        <span>{lastSummary}</span>
                        <div className="workout-exercise-controls">
                          <button
                            type="button"
                            className="icon-btn icon-btn-sm"
                            aria-label="Move exercise up"
                            disabled={index === 0}
                            onClick={() => onMoveExercise(ex.id, -1)}
                          >
                            <ChevronUp size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-sm"
                            aria-label="Move exercise down"
                            disabled={index === workout.exercises.length - 1}
                            onClick={() => onMoveExercise(ex.id, 1)}
                          >
                            <ChevronDown size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-sm icon-btn-danger"
                            aria-label={`Remove ${ex.name}`}
                            onClick={() => onRemoveExercise(ex.id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      <div className="set-table-head">
                        <span>Set</span>
                        <span>{isBodyweight ? `Add (${unit})` : unit}</span>
                        <span>Reps</span>
                        <span>Done</span>
                        <span />
                      </div>

                      {ex.sets.map((set, setIdx) => (
                        <div
                          key={set.id}
                          className={`set-row ${set.completed ? "completed" : ""}`}
                        >
                          <div className="set-num tabular">{setIdx + 1}</div>

                          <div className="stepper">
                            <button
                              type="button"
                              className="stepper-btn"
                              aria-label="Decrease weight"
                              onClick={() => {
                                const current = Number(set.weight) || 0;
                                const next = Math.max(
                                  0,
                                  Math.round((current - inc) * 100) / 100
                                );
                                onUpdateSet(ex.id, set.id, "weight", next);
                              }}
                            >
                              −
                            </button>
                            <input
                              type="number"
                              className="stepper-input tabular"
                              min={0}
                              step={0.5}
                              inputMode="decimal"
                              placeholder={isBodyweight ? "BW" : "0"}
                              value={set.weight}
                              aria-label={`Set ${setIdx + 1} weight in ${unit}`}
                              onChange={(e) => {
                                const raw = e.target.value;
                                if (raw === "") {
                                  onUpdateSet(ex.id, set.id, "weight", "");
                                } else {
                                  const parsed = parseFloat(raw);
                                  onUpdateSet(
                                    ex.id,
                                    set.id,
                                    "weight",
                                    Number.isNaN(parsed)
                                      ? 0
                                      : Math.max(0, parsed)
                                  );
                                }
                              }}
                            />
                            <button
                              type="button"
                              className="stepper-btn"
                              aria-label="Increase weight"
                              onClick={() => {
                                const current = Number(set.weight) || 0;
                                const next =
                                  Math.round((current + inc) * 100) / 100;
                                onUpdateSet(ex.id, set.id, "weight", next);
                              }}
                            >
                              +
                            </button>
                          </div>

                          <div className="stepper">
                            <button
                              type="button"
                              className="stepper-btn"
                              aria-label="Decrease reps"
                              onClick={() => {
                                const current = Number(set.reps) || 0;
                                onUpdateSet(
                                  ex.id,
                                  set.id,
                                  "reps",
                                  Math.max(0, current - 1)
                                );
                              }}
                            >
                              −
                            </button>
                            <input
                              type="number"
                              className="stepper-input tabular"
                              min={0}
                              step={1}
                              inputMode="numeric"
                              placeholder="0"
                              value={set.reps}
                              aria-label={`Set ${setIdx + 1} reps`}
                              onChange={(e) => {
                                const raw = e.target.value;
                                if (raw === "") {
                                  onUpdateSet(ex.id, set.id, "reps", "");
                                } else {
                                  const parsed = parseInt(raw, 10);
                                  onUpdateSet(
                                    ex.id,
                                    set.id,
                                    "reps",
                                    Number.isNaN(parsed)
                                      ? 0
                                      : Math.max(0, parsed)
                                  );
                                }
                              }}
                            />
                            <button
                              type="button"
                              className="stepper-btn"
                              aria-label="Increase reps"
                              onClick={() => {
                                const current = Number(set.reps) || 0;
                                onUpdateSet(ex.id, set.id, "reps", current + 1);
                              }}
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            className="check-btn"
                            aria-label={`Mark set ${setIdx + 1} complete`}
                            aria-pressed={set.completed}
                            onClick={() =>
                              onUpdateSet(
                                ex.id,
                                set.id,
                                "completed",
                                !set.completed
                              )
                            }
                          >
                            <Check size={16} strokeWidth={2.8} />
                          </button>

                          <button
                            type="button"
                            className="icon-btn icon-btn-sm icon-btn-danger"
                            aria-label={`Remove set ${setIdx + 1}`}
                            onClick={() => onRemoveSet(ex.id, set.id)}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}

                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        style={{ alignSelf: "flex-start", marginTop: 4 }}
                        onClick={() => onAddSet(ex.id)}
                      >
                        <Plus size={14} strokeWidth={2.4} />
                        Add set
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            <div style={{ paddingTop: 14, borderTop: "1px solid var(--border)", marginTop: 12 }}>
              <button
                type="button"
                className="btn btn-soft btn-sm btn-block"
                onClick={onOpenPicker}
              >
                <Plus size={15} strokeWidth={2.4} />
                Add exercise
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="workout-sticky-cta">
        <div className="workout-sticky-cta-inner">
          {workout.exercises.length === 0 ? (
            <button
              type="button"
              className="btn btn-primary btn-lg workout-sticky-btn"
              onClick={onOpenPicker}
            >
              <Plus size={18} strokeWidth={2.4} />
              Add exercises
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-lg workout-sticky-btn"
              onClick={onFinish}
            >
              <Play size={16} fill="currentColor" aria-hidden="true" />
              {metrics.completedSets > 0 ? "Finish workout" : "Save workout"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
