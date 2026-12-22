import { useCallback, useEffect, useMemo, useState } from "react";
import { STARTER_EXERCISES } from "./data/exercises";
import { STARTER_PLANS } from "./data/plans";
import { BottomNav } from "./components/BottomNav";
import { HomeView } from "./components/HomeView";
import { PlanView } from "./components/PlanView";
import { ProgressView } from "./components/ProgressView";
import { ProfileView } from "./components/ProfileView";
import { ActiveWorkout } from "./components/ActiveWorkout";
import { ExercisePickerModal } from "./components/ExercisePickerModal";
import { WorkoutSummaryModal } from "./components/WorkoutSummaryModal";
import type {
  AppTab,
  ExerciseDef,
  PlannedWorkout,
  UserPrefs,
  WeekdayKey,
  WeeklySplit,
  WeightUnit,
  WorkoutDraft,
  WorkoutExercise,
  WorkoutPlanTemplate,
  WorkoutRecord,
  WorkoutSet
} from "./types";
import {
  computeWorkoutMetrics,
  convertWeight,
  formatDefaultWorkoutName,
  getLastPerformed,
  uid
} from "./utils/format";
import { storage } from "./utils/storage";

interface ToastItem {
  id: string;
  message: string;
}

export default function App() {
  const [prefs, setPrefs] = useState<UserPrefs>(() => storage.getPrefs());
  const unit: WeightUnit = prefs.unit;

  const [customExercises, setCustomExercises] = useState<ExerciseDef[]>(() =>
    storage.getCustomExercises()
  );
  const [history, setHistory] = useState<WorkoutRecord[]>(() =>
    storage.getHistory()
  );
  const [activeWorkout, setActiveWorkout] = useState<WorkoutDraft | null>(() =>
    storage.getDraft()
  );
  const [plannedWorkouts, setPlannedWorkouts] = useState<PlannedWorkout[]>(() =>
    storage.getPlannedWorkouts()
  );
  const [splits, setSplits] = useState<WeeklySplit[]>(() =>
    storage.getSplits()
  );
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [inWorkout, setInWorkout] = useState(false);

  const [pickerMode, setPickerMode] = useState<"add" | "browse" | null>(null);
  const [summaryRecord, setSummaryRecord] = useState<WorkoutRecord | null>(
    null
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const allExercises = useMemo(
    () => [...STARTER_EXERCISES, ...customExercises],
    [customExercises]
  );

  useEffect(() => {
    storage.saveDraft(activeWorkout);
  }, [activeWorkout]);

  useEffect(() => {
    storage.saveHistory(history);
  }, [history]);

  useEffect(() => {
    storage.saveCustomExercises(customExercises);
  }, [customExercises]);

  useEffect(() => {
    storage.savePrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    storage.savePlannedWorkouts(plannedWorkouts);
  }, [plannedWorkouts]);

  useEffect(() => {
    storage.saveSplits(splits);
  }, [splits]);

  const showToast = useCallback((message: string) => {
    const id = uid("toast");
    setToasts((prev) => [...prev, { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2500);
  }, []);

  const handleUpdatePrefs = (patch: Partial<UserPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  };

  const handleUnitChange = (nextUnit: WeightUnit) => {
    if (nextUnit === unit) return;
    setPrefs((prev) => ({ ...prev, unit: nextUnit }));

    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const fromUnit = prev.unit || unit;
      return {
        ...prev,
        unit: nextUnit,
        exercises: prev.exercises.map((ex) => ({
          ...ex,
          sets: ex.sets.map((s) => ({
            ...s,
            weight:
              s.weight === ""
                ? ""
                : convertWeight(s.weight, fromUnit, nextUnit)
          }))
        }))
      };
    });

    showToast(`Switched units to ${nextUnit.toUpperCase()}`);
  };

  const buildExerciseInstance = (
    def: ExerciseDef,
    targetUnit: WeightUnit
  ): WorkoutExercise => {
    const last = getLastPerformed(history, def.id);
    const sets: WorkoutSet[] =
      last && last.sets.length > 0
        ? last.sets.map((s) => ({
            id: uid("set"),
            weight:
              s.weight === ""
                ? ""
                : convertWeight(s.weight, last.unit, targetUnit),
            reps: s.reps,
            completed: false
          }))
        : Array.from({ length: 3 }, () => ({
            id: uid("set"),
            weight:
              def.type === "bodyweight"
                ? 0
                : targetUnit === "lb"
                  ? def.defaultWeightLb || 20
                  : def.defaultWeightKg || 10,
            reps: def.defaultReps || 10,
            completed: false
          }));

    return {
      id: uid("ex"),
      exerciseId: def.id,
      name: def.name,
      muscleGroup: def.muscleGroup,
      equipment: def.equipment,
      type: def.type,
      icon: def.icon,
      sets
    };
  };

  const createNewWorkout = (initialIds: string[], customName?: string) => {
    const initialExercises: WorkoutExercise[] = [];
    const seen = new Set<string>();

    for (const id of initialIds) {
      if (seen.has(id)) continue;
      const def = allExercises.find((e) => e.id === id);
      if (def) {
        seen.add(id);
        initialExercises.push(buildExerciseInstance(def, unit));
      }
    }

    setActiveWorkout({
      id: uid("workout"),
      name: customName || formatDefaultWorkoutName(),
      startedAt: Date.now(),
      unit,
      notes: "",
      exercises: initialExercises
    });
    setInWorkout(true);
    window.scrollTo({ top: 0 });
  };

  const handleQuickAdd = () => {
    if (activeWorkout) {
      setInWorkout(true);
      window.scrollTo({ top: 0 });
      return;
    }
    createNewWorkout([]);
    setPickerMode("add");
  };

  const handleStartPlan = (plan: WorkoutPlanTemplate) => {
    createNewWorkout(plan.exerciseIds, plan.name);
    showToast(`Started "${plan.name}"`);
  };

  const handleSavePlannedWorkout = (workout: PlannedWorkout) => {
    setPlannedWorkouts((prev) => {
      const exists = prev.some((w) => w.id === workout.id);
      if (exists) {
        return prev.map((w) => (w.id === workout.id ? workout : w));
      }
      return [...prev, workout];
    });
    showToast(`Saved "${workout.name}"`);
  };

  const handleDeletePlannedWorkout = (workoutId: string) => {
    if (!window.confirm("Delete this planned workout?")) return;
    setPlannedWorkouts((prev) => prev.filter((w) => w.id !== workoutId));
    setSplits((prev) =>
      prev.map((split) => {
        const nextSchedule = { ...split.schedule };
        (Object.keys(nextSchedule) as WeekdayKey[]).forEach((day) => {
          if (nextSchedule[day] === workoutId) nextSchedule[day] = null;
        });
        return { ...split, schedule: nextSchedule };
      })
    );
    showToast("Workout deleted");
  };

  const handleStartPlannedWorkout = (workout: PlannedWorkout) => {
    const built: WorkoutExercise[] = [];
    for (const item of workout.exercises) {
      const def = allExercises.find((e) => e.id === item.exerciseId);
      if (!def) continue;
      const last = getLastPerformed(history, def.id);
      const sets: WorkoutSet[] = Array.from(
        { length: Math.max(1, item.sets) },
        (_, idx) => {
          const prevSet = last?.sets[idx] ?? last?.sets[last.sets.length - 1];
          const weight = prevSet
            ? prevSet.weight === ""
              ? ""
              : convertWeight(prevSet.weight, last!.unit, unit)
            : def.type === "bodyweight"
              ? 0
              : unit === "lb"
                ? def.defaultWeightLb || 20
                : def.defaultWeightKg || 10;
          return {
            id: uid("set"),
            weight,
            reps: item.reps,
            completed: false
          };
        }
      );
      built.push({
        id: uid("ex"),
        exerciseId: def.id,
        name: def.name,
        muscleGroup: def.muscleGroup,
        equipment: def.equipment,
        type: def.type,
        icon: def.icon,
        sets
      });
    }

    setActiveWorkout({
      id: uid("workout"),
      name: workout.name,
      startedAt: Date.now(),
      unit,
      notes: "",
      exercises: built
    });
    setInWorkout(true);
    window.scrollTo({ top: 0 });
    showToast(`Started "${workout.name}"`);
  };

  const handleCreateSplit = (name: string) => {
    const next: WeeklySplit = {
      id: uid("split"),
      name,
      schedule: {
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null
      }
    };
    setSplits((prev) => [...prev, next]);
    if (!prefs.activeSplitId) {
      setPrefs((prev) => ({ ...prev, activeSplitId: next.id }));
    }
    showToast(`Created split "${name}"`);
  };

  const handleSetActiveSplit = (splitId: string | null) => {
    setPrefs((prev) => ({ ...prev, activeSplitId: splitId }));
    if (splitId) {
      const target = splits.find((s) => s.id === splitId);
      if (target) showToast(`Applied "${target.name}" to dashboard`);
    } else {
      showToast("Cleared active split");
    }
  };

  const handleDeleteSplit = (splitId: string) => {
    if (!window.confirm("Delete this weekly split?")) return;
    setSplits((prev) => prev.filter((s) => s.id !== splitId));
    if (prefs.activeSplitId === splitId) {
      setPrefs((prev) => ({ ...prev, activeSplitId: null }));
    }
    showToast("Split deleted");
  };

  const handleAssignDay = (
    splitId: string,
    day: WeekdayKey,
    workoutId: string | null
  ) => {
    setSplits((prev) =>
      prev.map((s) =>
        s.id === splitId
          ? { ...s, schedule: { ...s.schedule, [day]: workoutId } }
          : s
      )
    );
  };

  const handleStartWithExercise = (exerciseId: string) => {
    const def = allExercises.find((e) => e.id === exerciseId);
    createNewWorkout([exerciseId], def?.name);
  };

  const handlePickerConfirm = (selectedIds: string[]) => {
    const mode = pickerMode;
    setPickerMode(null);

    if (mode === "browse") {
      createNewWorkout(selectedIds);
      if (selectedIds.length > 0) {
        showToast(
          `Started workout with ${selectedIds.length} exercise${
            selectedIds.length > 1 ? "s" : ""
          }`
        );
      }
      return;
    }

    if (selectedIds.length === 0) return;

    let addedCount = 0;
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const existing = new Set(prev.exercises.map((e) => e.exerciseId));
      const toAdd: WorkoutExercise[] = [];
      for (const id of selectedIds) {
        if (existing.has(id)) continue;
        const def = allExercises.find((e) => e.id === id);
        if (def) {
          toAdd.push(buildExerciseInstance(def, unit));
          existing.add(id);
        }
      }
      addedCount = toAdd.length;
      return { ...prev, exercises: [...prev.exercises, ...toAdd] };
    });

    if (addedCount > 0) {
      showToast(`Added ${addedCount} exercise${addedCount > 1 ? "s" : ""}`);
    }
  };

  const handleCreateCustomExercise = (exercise: ExerciseDef) => {
    setCustomExercises((prev) => [...prev, exercise]);
    showToast(`Saved "${exercise.name}"`);
  };

  const handleMoveExercise = (exId: string, direction: -1 | 1) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const list = [...prev.exercises];
      const idx = list.findIndex((e) => e.id === exId);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= list.length) return prev;
      [list[idx], list[target]] = [list[target], list[idx]];
      return { ...prev, exercises: list };
    });
  };

  const handleRemoveExercise = (exId: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return { ...prev, exercises: prev.exercises.filter((e) => e.id !== exId) };
    });
  };

  const handleAddSet = (exId: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) => {
          if (ex.id !== exId) return ex;
          const last = ex.sets[ex.sets.length - 1];
          return {
            ...ex,
            sets: [
              ...ex.sets,
              {
                id: uid("set"),
                weight: last ? last.weight : 0,
                reps: last ? last.reps : 10,
                completed: false
              }
            ]
          };
        })
      };
    });
  };

  const handleRemoveSet = (exId: string, setId: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const target = prev.exercises.find((e) => e.id === exId);
      if (target && target.sets.length <= 1) {
        showToast("Keep at least 1 set per exercise");
        return prev;
      }
      return {
        ...prev,
        exercises: prev.exercises.map((ex) =>
          ex.id === exId
            ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
            : ex
        )
      };
    });
  };

  const handleUpdateSet = (
    exId: string,
    setId: string,
    field: keyof Omit<WorkoutSet, "id">,
    value: number | "" | boolean
  ) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) => {
          if (ex.id !== exId) return ex;
          return {
            ...ex,
            sets: ex.sets.map((s) =>
              s.id === setId ? { ...s, [field]: value } : s
            )
          };
        })
      };
    });
  };

  const handleFinishWorkout = () => {
    if (!activeWorkout) return;
    if (activeWorkout.exercises.length === 0) {
      showToast("Add at least one exercise before finishing");
      return;
    }

    const metrics = computeWorkoutMetrics(activeWorkout, activeWorkout.unit);
    let exercisesToSave: WorkoutExercise[] = [];

    if (metrics.completedSets === 0) {
      const saveAll = window.confirm(
        "No sets are checked off yet. Save all entered sets as completed?"
      );
      if (!saveAll) return;

      exercisesToSave = activeWorkout.exercises
        .map((ex) => ({
          ...ex,
          sets: ex.sets
            .filter((s) => Number(s.reps) > 0)
            .map((s) => ({ ...s, completed: true }))
        }))
        .filter((ex) => ex.sets.length > 0);
    } else {
      exercisesToSave = activeWorkout.exercises
        .map((ex) => ({
          ...ex,
          sets: ex.sets.filter((s) => s.completed)
        }))
        .filter((ex) => ex.sets.length > 0);
    }

    if (exercisesToSave.length === 0) {
      showToast("Enter at least one set with reps to save");
      return;
    }

    const completedAt = Date.now();
    const record: WorkoutRecord = {
      id: activeWorkout.id,
      name: activeWorkout.name.trim() || formatDefaultWorkoutName(),
      startedAt: activeWorkout.startedAt,
      completedAt,
      durationMs: completedAt - activeWorkout.startedAt,
      unit: activeWorkout.unit || unit,
      notes: activeWorkout.notes?.trim() || undefined,
      exercises: exercisesToSave
    };

    setHistory((prev) => [record, ...prev]);
    setActiveWorkout(null);
    setSummaryRecord(record);
    setInWorkout(false);
    setActiveTab("home");
    window.scrollTo({ top: 0 });
  };

  const handleDiscardWorkout = () => {
    if (!activeWorkout) return;
    if (
      !window.confirm(
        "Discard this workout? Your logged sets for this session will be removed."
      )
    ) {
      return;
    }
    setActiveWorkout(null);
    setInWorkout(false);
    showToast("Workout discarded");
  };

  const handleDeleteWorkout = (id: string) => {
    if (!window.confirm("Delete this workout from history?")) return;
    setHistory((prev) => prev.filter((h) => h.id !== id));
    showToast("Workout deleted");
  };

  const handleClearHistory = () => {
    if (!window.confirm("Clear all saved workout history on this device?")) {
      return;
    }
    setHistory([]);
    showToast("History cleared");
  };

  const handleRepeatWorkout = (record: WorkoutRecord) => {
    createNewWorkout(
      record.exercises.map((e) => e.exerciseId),
      record.name
    );
    showToast(`Repeated "${record.name}"`);
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    setInWorkout(false);
    window.scrollTo({ top: 0 });
  };

  const alreadyAddedIds = useMemo(() => {
    if (pickerMode === "add" && activeWorkout) {
      return new Set(activeWorkout.exercises.map((e) => e.exerciseId));
    }
    return new Set<string>();
  }, [pickerMode, activeWorkout]);

  const showActiveWorkout = inWorkout && activeWorkout;

  return (
    <div className="app-shell">
      <main className={`main-content ${showActiveWorkout ? "is-workout" : ""}`}>
        {showActiveWorkout ? (
          <ActiveWorkout
            workout={activeWorkout}
            unit={unit}
            history={history}
            allExercises={allExercises}
            onBack={() => setInWorkout(false)}
            onRename={(name) =>
              setActiveWorkout((prev) => (prev ? { ...prev, name } : prev))
            }
            onUpdateNotes={(notes) =>
              setActiveWorkout((prev) => (prev ? { ...prev, notes } : prev))
            }
            onOpenPicker={() => setPickerMode("add")}
            onMoveExercise={handleMoveExercise}
            onRemoveExercise={handleRemoveExercise}
            onAddSet={handleAddSet}
            onRemoveSet={handleRemoveSet}
            onUpdateSet={handleUpdateSet}
            onFinish={handleFinishWorkout}
            onDiscard={handleDiscardWorkout}
            onToast={showToast}
          />
        ) : activeTab === "plan" ? (
          <PlanView
            starterPlans={STARTER_PLANS}
            exercises={allExercises}
            plannedWorkouts={plannedWorkouts}
            splits={splits}
            activeSplitId={prefs.activeSplitId ?? null}
            onSetActiveSplit={handleSetActiveSplit}
            onSavePlannedWorkout={handleSavePlannedWorkout}
            onDeletePlannedWorkout={handleDeletePlannedWorkout}
            onStartPlannedWorkout={handleStartPlannedWorkout}
            onCreateSplit={handleCreateSplit}
            onDeleteSplit={handleDeleteSplit}
            onAssignDay={handleAssignDay}
            onCreateCustomExercise={handleCreateCustomExercise}
            onStartPlan={handleStartPlan}
            onStartWithExercise={handleStartWithExercise}
            onOpenNewWorkout={handleQuickAdd}
            onOpenBrowsePicker={() => setPickerMode("browse")}
          />
        ) : activeTab === "progress" ? (
          <ProgressView
            prefs={prefs}
            unit={unit}
            history={history}
            onRepeatWorkout={handleRepeatWorkout}
            onDeleteWorkout={handleDeleteWorkout}
            onToast={showToast}
          />
        ) : activeTab === "profile" ? (
          <ProfileView
            prefs={prefs}
            totalWorkouts={history.length}
            customExerciseCount={customExercises.length}
            onUpdatePrefs={handleUpdatePrefs}
            onUnitChange={handleUnitChange}
            onClearHistory={handleClearHistory}
          />
        ) : (
          <HomeView
            prefs={prefs}
            history={history}
            activeWorkout={activeWorkout}
            allExercises={allExercises}
            activeSplit={
              splits.find((s) => s.id === prefs.activeSplitId) ?? null
            }
            plannedWorkouts={plannedWorkouts}
            onResumeWorkout={() => setInWorkout(true)}
            onStartPlannedWorkout={handleStartPlannedWorkout}
            onStartWithExercise={handleStartWithExercise}
            onOpenPlanTab={() => handleSelectTab("plan")}
            onOpenProfileTab={() => handleSelectTab("profile")}
          />
        )}
      </main>

      {!showActiveWorkout && (
        <BottomNav
          activeTab={activeTab}
          showFab={activeTab === "home" || activeTab === "plan"}
          onSelectTab={handleSelectTab}
          onQuickAdd={handleQuickAdd}
        />
      )}

      {pickerMode && (
        <ExercisePickerModal
          mode={pickerMode}
          exercises={allExercises}
          alreadyAddedIds={alreadyAddedIds}
          onClose={() => setPickerMode(null)}
          onConfirm={handlePickerConfirm}
          onCreateCustom={handleCreateCustomExercise}
        />
      )}

      {summaryRecord && (
        <WorkoutSummaryModal
          record={summaryRecord}
          unit={unit}
          onClose={() => setSummaryRecord(null)}
        />
      )}

      <div className="toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
