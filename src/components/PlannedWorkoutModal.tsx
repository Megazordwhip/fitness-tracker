import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2, X } from "lucide-react";
import type { ExerciseDef, PlannedExercise, PlannedWorkout } from "../types";
import { uid } from "../utils/format";
import { ExerciseIcon } from "./ExerciseIcon";
import { ExercisePickerModal } from "./ExercisePickerModal";

interface PlannedWorkoutModalProps {
  initial?: PlannedWorkout | null;
  exercises: ExerciseDef[];
  onClose: () => void;
  onSave: (workout: PlannedWorkout) => void;
  onDelete?: (workoutId: string) => void;
  onCreateCustomExercise: (exercise: ExerciseDef) => void;
}

export function PlannedWorkoutModal({
  initial,
  exercises,
  onClose,
  onSave,
  onDelete,
  onCreateCustomExercise
}: PlannedWorkoutModalProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [items, setItems] = useState<PlannedExercise[]>(
    initial?.exercises ? initial.exercises.map((e) => ({ ...e })) : []
  );
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pickerOpen) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, pickerOpen]);

  const handleConfirmExercises = (selectedIds: string[]) => {
    setPickerOpen(false);
    if (selectedIds.length === 0) return;
    setItems((prev) => {
      const existing = new Set(prev.map((p) => p.exerciseId));
      const next = [...prev];
      for (const id of selectedIds) {
        if (existing.has(id)) continue;
        const def = exercises.find((e) => e.id === id);
        next.push({
          id: uid("pex"),
          exerciseId: id,
          sets: 3,
          reps: def?.defaultReps || 10
        });
        existing.add(id);
      }
      return next;
    });
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    setItems((prev) => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handleUpdate = (
    id: string,
    field: "sets" | "reps",
    deltaOrValue: number,
    isDelta = false
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextVal = isDelta
          ? Math.max(1, item[field] + deltaOrValue)
          : Math.max(1, deltaOrValue);
        return { ...item, [field]: nextVal };
      })
    );
  };

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave({
      id: initial?.id ?? uid("pworkout"),
      name: trimmed,
      exercises: items
    });
  };

  const canSave = name.trim().length > 0 && items.length > 0;

  return (
    <>
      <div
        className="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label={initial ? "Edit planned workout" : "Create planned workout"}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="modal-sheet planner-modal-sheet">
          <div className="modal-header">
            <h2 className="modal-title">
              {initial ? "Edit workout" : "New workout"}
            </h2>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close"
              onClick={onClose}
            >
              <X size={20} />
            </button>
          </div>

          <div className="planner-modal-body">
            <label className="planner-field">
              <span className="planner-label">Workout name</span>
              <input
                type="text"
                className="text-input"
                placeholder="e.g. Upper A, Lower B, Push Day"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus={!initial}
              />
            </label>

            <div className="planner-exercises-head">
              <span className="planner-label">
                Exercises ({items.length})
              </span>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setPickerOpen(true)}
              >
                <Plus size={14} strokeWidth={2.4} />
                Add exercises
              </button>
            </div>

            {items.length === 0 ? (
              <div className="empty-card empty-card-compact">
                <p className="muted-sm">
                  Tap &ldquo;Add exercises&rdquo; to pick movements and set
                  your target sets &amp; reps.
                </p>
              </div>
            ) : (
              <div className="planner-exercise-list">
                {items.map((item, idx) => {
                  const def = exercises.find((e) => e.id === item.exerciseId);
                  if (!def) return null;
                  return (
                    <div key={item.id} className="planner-exercise-card">
                      <div className="planner-exercise-top">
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
                          <span className="exercise-row-meta">
                            {def.muscleGroup} · {def.equipment}
                          </span>
                        </div>
                        <div className="workout-exercise-controls">
                          <button
                            type="button"
                            className="icon-btn icon-btn-sm"
                            aria-label="Move up"
                            disabled={idx === 0}
                            onClick={() => handleMove(idx, -1)}
                          >
                            <ChevronUp size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-sm"
                            aria-label="Move down"
                            disabled={idx === items.length - 1}
                            onClick={() => handleMove(idx, 1)}
                          >
                            <ChevronDown size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-sm icon-btn-danger"
                            aria-label={`Remove ${def.name}`}
                            onClick={() => handleRemove(item.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="planner-targets-row">
                        <div className="planner-target-group">
                          <span className="planner-target-label">Sets</span>
                          <div className="stepper stepper-compact">
                            <button
                              type="button"
                              className="stepper-btn"
                              aria-label="Decrease sets"
                              onClick={() =>
                                handleUpdate(item.id, "sets", -1, true)
                              }
                            >
                              −
                            </button>
                            <input
                              type="number"
                              className="stepper-input tabular"
                              min={1}
                              value={item.sets}
                              aria-label={`${def.name} target sets`}
                              onChange={(e) => {
                                const v = parseInt(e.target.value, 10);
                                if (!Number.isNaN(v)) {
                                  handleUpdate(item.id, "sets", v);
                                }
                              }}
                            />
                            <button
                              type="button"
                              className="stepper-btn"
                              aria-label="Increase sets"
                              onClick={() =>
                                handleUpdate(item.id, "sets", 1, true)
                              }
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="planner-target-group">
                          <span className="planner-target-label">Reps</span>
                          <div className="stepper stepper-compact">
                            <button
                              type="button"
                              className="stepper-btn"
                              aria-label="Decrease reps"
                              onClick={() =>
                                handleUpdate(item.id, "reps", -1, true)
                              }
                            >
                              −
                            </button>
                            <input
                              type="number"
                              className="stepper-input tabular"
                              min={1}
                              value={item.reps}
                              aria-label={`${def.name} target reps`}
                              onChange={(e) => {
                                const v = parseInt(e.target.value, 10);
                                if (!Number.isNaN(v)) {
                                  handleUpdate(item.id, "reps", v);
                                }
                              }}
                            />
                            <button
                              type="button"
                              className="stepper-btn"
                              aria-label="Increase reps"
                              onClick={() =>
                                handleUpdate(item.id, "reps", 1, true)
                              }
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="modal-footer planner-modal-footer">
            {initial && onDelete && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ color: "var(--danger, #c43b3b)" }}
                onClick={() => onDelete(initial.id)}
              >
                Delete
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={!canSave}
              onClick={handleSubmit}
            >
              {initial ? "Save changes" : "Save workout"}
            </button>
          </div>
        </div>
      </div>

      {pickerOpen && (
        <ExercisePickerModal
          mode="add"
          exercises={exercises}
          alreadyAddedIds={new Set(items.map((i) => i.exerciseId))}
          onClose={() => setPickerOpen(false)}
          onConfirm={handleConfirmExercises}
          onCreateCustom={onCreateCustomExercise}
        />
      )}
    </>
  );
}
