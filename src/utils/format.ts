import type {
  WeightUnit,
  WorkoutDraft,
  WorkoutMetrics,
  WorkoutRecord,
  WorkoutSet
} from "../types";

const KG_TO_LB = 2.20462;

export function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function convertWeight(
  value: number | "" | null | undefined,
  fromUnit: WeightUnit,
  toUnit: WeightUnit
): number | "" {
  if (value === "" || value === null || value === undefined) return "";
  const num = Number(value);
  if (Number.isNaN(num)) return "";
  if (num === 0) return 0;
  if (fromUnit === toUnit) return num;
  const raw = fromUnit === "kg" ? num * KG_TO_LB : num / KG_TO_LB;
  return Math.round(raw * 2) / 2;
}

export function formatNumber(n: number): string {
  const rounded = Math.round(Number(n) * 10) / 10;
  return rounded.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (v: number) => String(v).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
}

export function formatDefaultWorkoutName(): string {
  const label = new Date().toLocaleDateString(undefined, {
    month: "short",
    day: "numeric"
  });
  return `Workout · ${label}`;
}

export function computeWorkoutMetrics(
  workout: WorkoutDraft | WorkoutRecord,
  displayUnit?: WeightUnit
): WorkoutMetrics {
  const targetUnit = displayUnit || workout.unit || "kg";
  const srcUnit = workout.unit || "kg";
  let totalSets = 0;
  let completedSets = 0;
  let totalVolume = 0;

  for (const ex of workout.exercises) {
    for (const set of ex.sets) {
      totalSets += 1;
      if (set.completed) {
        completedSets += 1;
        const reps = Number(set.reps) || 0;
        const w = Number(set.weight) || 0;
        const converted = srcUnit === targetUnit ? w : Number(convertWeight(w, srcUnit, targetUnit)) || 0;
        totalVolume += reps * converted;
      }
    }
  }

  return { totalSets, completedSets, totalVolume: Math.round(totalVolume) };
}

export function formatShortDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

export function estimateCalories(
  durationMs: number,
  completedSets: number
): number {
  const mins = Math.max(0, durationMs / 60000);
  const fromTime = mins * 6.2;
  const fromSets = completedSets * 8;
  return Math.round(Math.max(fromTime, fromSets));
}

export function estimateExerciseCalories(
  setsCount: number,
  avgReps: number,
  type: "weighted" | "bodyweight"
): number {
  const basePerSet = type === "weighted" ? 12 : 9;
  const repBonus = Math.min(10, avgReps * 0.45);
  return Math.round(Math.max(0, setsCount * (basePerSet + repBonus)));
}

export function isSameDay(a: number, b: number): boolean {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

export function getStartOfDay(date: Date): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function getLastPerformed(
  history: WorkoutRecord[],
  exerciseId: string
): { sets: WorkoutSet[]; unit: WeightUnit; date: number } | null {
  for (const session of history) {
    const match = session.exercises.find((ex) => ex.exerciseId === exerciseId);
    if (match && match.sets.length > 0) {
      return {
        sets: match.sets,
        unit: session.unit || "kg",
        date: session.completedAt || session.startedAt
      };
    }
  }
  return null;
}
