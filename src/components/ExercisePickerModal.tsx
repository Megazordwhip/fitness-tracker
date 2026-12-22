import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, Search, X } from "lucide-react";
import type { Equipment, ExerciseDef, MuscleGroup } from "../types";
import { uid } from "../utils/format";
import { ExerciseIcon } from "./ExerciseIcon";

interface ExercisePickerModalProps {
  mode: "add" | "browse";
  exercises: ExerciseDef[];
  alreadyAddedIds: Set<string>;
  onClose: () => void;
  onConfirm: (selectedIds: string[]) => void;
  onCreateCustom: (exercise: ExerciseDef) => void;
}

const MUSCLE_ORDER: MuscleGroup[] = [
  "Chest",
  "Back",
  "Shoulders",
  "Arms",
  "Legs",
  "Core",
  "Cardio"
];

export function ExercisePickerModal({
  mode,
  exercises,
  alreadyAddedIds,
  onClose,
  onConfirm,
  onCreateCustom
}: ExercisePickerModalProps) {
  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customMuscle, setCustomMuscle] = useState<MuscleGroup>("Chest");
  const [customEquipment, setCustomEquipment] = useState<Equipment>("Dumbbell");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const groups = useMemo(() => {
    const present = new Set(exercises.map((e) => e.muscleGroup));
    const hasBW = exercises.some(
      (e) => e.type === "bodyweight" || e.equipment === "Bodyweight"
    );
    const list = ["All"];
    for (const g of MUSCLE_ORDER) {
      if (present.has(g)) list.push(g);
    }
    if (hasBW) list.push("Bodyweight");
    return list;
  }, [exercises]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises.filter((ex) => {
      const groupMatch =
        activeGroup === "All" ||
        (activeGroup === "Bodyweight"
          ? ex.type === "bodyweight" || ex.equipment === "Bodyweight"
          : ex.muscleGroup === activeGroup);
      if (!groupMatch) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q)
      );
    });
  }, [exercises, search, activeGroup]);

  const toggleSelect = (id: string) => {
    if (alreadyAddedIds.has(id)) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    const isBW = customEquipment === "Bodyweight";
    const newEx: ExerciseDef = {
      id: uid("custom"),
      name: trimmed,
      muscleGroup: customMuscle,
      equipment: customEquipment,
      type: isBW ? "bodyweight" : "weighted",
      defaultReps: 10,
      defaultWeightKg: isBW ? 0 : 15,
      defaultWeightLb: isBW ? 0 : 30,
      incrementKg: 2.5,
      incrementLb: 5,
      isCustom: true
    };
    onCreateCustom(newEx);
    setSelected((prev) => new Set(prev).add(newEx.id));
    setCustomName("");
    setShowCustomForm(false);
  };

  const selectedExercises = useMemo(() => {
    const byId = new Map(exercises.map((e) => [e.id, e]));
    return Array.from(selected)
      .map((id) => byId.get(id))
      .filter((e): e is ExerciseDef => Boolean(e));
  }, [exercises, selected]);

  const count = selected.size;
  const confirmLabel =
    mode === "browse"
      ? count > 0
        ? `Start Workout (${count})`
        : "Start Empty Workout"
      : count > 0
        ? `Add ${count} Exercise${count > 1 ? "s" : ""}`
        : "Done";

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exerciseModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet picker-modal-sheet">
        <div className="picker-main">
          <div className="modal-header">
            <div>
              <h2 id="exerciseModalTitle">
                {mode === "browse" ? "Exercise Library" : "Customize Workout"}
              </h2>
              <p className="muted-sm">
                {mode === "browse"
                  ? "Select exercises to start a customized workout right away."
                  : "Tap exercises to add them to your active session."}
              </p>
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close modal"
              onClick={onClose}
            >
              <X size={20} />
            </button>
          </div>

          <div className="modal-toolbar">
            <div className="search-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                className="search-input"
                placeholder="Search exercises (e.g. bench, curls)..."
                value={search}
                autoFocus
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div
              className="filter-pills"
              role="tablist"
              aria-label="Filter by muscle group"
            >
              {groups.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={g === activeGroup}
                  className={`filter-pill ${g === activeGroup ? "active" : ""}`}
                  onClick={() => setActiveGroup(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-body">
            {filtered.length === 0 ? (
              <div className="empty-card empty-card-compact">
                <p className="muted-sm">No exercises match &ldquo;{search}&rdquo;.</p>
              </div>
            ) : (
              filtered.map((ex) => {
                const isAdded = alreadyAddedIds.has(ex.id);
                const isSelected = selected.has(ex.id);
                const meta: string[] = [ex.muscleGroup, ex.equipment];
                if (ex.isCustom) meta.push("Custom");

                return (
                  <button
                    key={ex.id}
                    type="button"
                    className={`picker-item ${isSelected ? "selected" : ""} ${
                      isAdded ? "already-added" : ""
                    }`}
                    aria-disabled={isAdded || undefined}
                    onClick={() => toggleSelect(ex.id)}
                  >
                    <div className="picker-item-left">
                      <span className="picker-thumb" aria-hidden="true">
                        <ExerciseIcon
                          icon={ex.icon}
                          name={ex.name}
                          equipment={ex.equipment}
                          muscleGroup={ex.muscleGroup}
                          size={20}
                        />
                      </span>
                      <div className="picker-item-info">
                        <span className="picker-item-name">{ex.name}</span>
                        <span className="picker-item-meta">{meta.join(" · ")}</span>
                      </div>
                    </div>
                    {isAdded ? (
                      <span className="badge badge-dark">Added</span>
                    ) : (
                      <span className="picker-check" aria-hidden="true">
                        <Check size={15} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <div className="custom-exercise-box">
            <button
              type="button"
              className="custom-toggle-btn"
              aria-expanded={showCustomForm}
              onClick={() => setShowCustomForm((prev) => !prev)}
            >
              + Create custom exercise
            </button>

            {showCustomForm && (
              <form
                className="custom-exercise-form"
                onSubmit={handleCustomSubmit}
              >
                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="customExerciseName">Name</label>
                    <input
                      id="customExerciseName"
                      type="text"
                      placeholder="e.g. Incline Dumbbell Press"
                      maxLength={50}
                      required
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="customExerciseMuscle">Muscle group</label>
                    <select
                      id="customExerciseMuscle"
                      value={customMuscle}
                      onChange={(e) =>
                        setCustomMuscle(e.target.value as MuscleGroup)
                      }
                    >
                      {MUSCLE_ORDER.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="customExerciseEquipment">Equipment</label>
                    <select
                      id="customExerciseEquipment"
                      value={customEquipment}
                      onChange={(e) =>
                        setCustomEquipment(e.target.value as Equipment)
                      }
                    >
                      {(
                        [
                          "Barbell",
                          "Dumbbell",
                          "Machine",
                          "Cable",
                          "Bodyweight"
                        ] as const
                      ).map((eq) => (
                        <option key={eq} value={eq}>
                          {eq}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field form-field-end">
                    <button type="submit" className="btn btn-secondary">
                      Save &amp; Add
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>

          <div className="modal-footer">
            <span className="muted-sm tabular">{count} selected</span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onConfirm(Array.from(selected))}
            >
              {confirmLabel}
            </button>
          </div>
        </div>

        <aside
          className={`picker-sidebar ${count === 0 ? "is-empty" : ""}`}
          aria-label="Selected exercises"
        >
          <div className="picker-sidebar-header">
            <h3>Selected</h3>
            <span className="badge tabular">{count}</span>
          </div>
          {selectedExercises.length === 0 ? (
            <p className="muted-sm picker-sidebar-empty">
              Tap exercises to build your list.
            </p>
          ) : (
            <ul className="picker-sidebar-list">
              {selectedExercises.map((ex) => (
                <li key={ex.id} className="picker-sidebar-item">
                  <span className="picker-sidebar-name">{ex.name}</span>
                  <button
                    type="button"
                    className="icon-btn picker-sidebar-remove"
                    aria-label={`Remove ${ex.name}`}
                    onClick={() => toggleSelect(ex.id)}
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
