import type {
  ExerciseDef,
  PlannedWorkout,
  UserPrefs,
  WeeklySplit,
  WorkoutDraft,
  WorkoutRecord
} from "../types";

const KEYS = {
  HISTORY: "ironlog_history_v1",
  DRAFT: "ironlog_active_draft_v1",
  CUSTOM_EXERCISES: "ironlog_custom_exercises_v1",
  PREFS: "ironlog_prefs_v1",
  PLANNED_WORKOUTS: "ironlog_planned_workouts_v1",
  SPLITS: "ironlog_splits_v1"
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const storage = {
  getHistory: (): WorkoutRecord[] => readJson<WorkoutRecord[]>(KEYS.HISTORY, []),
  saveHistory: (history: WorkoutRecord[]): void => writeJson(KEYS.HISTORY, history),

  getDraft: (): WorkoutDraft | null => readJson<WorkoutDraft | null>(KEYS.DRAFT, null),
  saveDraft: (draft: WorkoutDraft | null): void => {
    if (!draft) {
      try {
        window.localStorage.removeItem(KEYS.DRAFT);
      } catch {
        // Ignore
      }
      return;
    }
    writeJson(KEYS.DRAFT, draft);
  },

  getCustomExercises: (): ExerciseDef[] =>
    readJson<ExerciseDef[]>(KEYS.CUSTOM_EXERCISES, []),
  saveCustomExercises: (list: ExerciseDef[]): void =>
    writeJson(KEYS.CUSTOM_EXERCISES, list),

  getPrefs: (): UserPrefs =>
    readJson<UserPrefs>(KEYS.PREFS, {
      unit: "kg",
      userName: "Athlete",
      weeklyWorkoutGoal: 4,
      dailyCalorieGoal: 2200,
      dailyActiveMinutesGoal: 60,
      volumeGoalKg: 14000
    }),
  savePrefs: (prefs: UserPrefs): void => writeJson(KEYS.PREFS, prefs),

  getPlannedWorkouts: (): PlannedWorkout[] =>
    readJson<PlannedWorkout[]>(KEYS.PLANNED_WORKOUTS, []),
  savePlannedWorkouts: (list: PlannedWorkout[]): void =>
    writeJson(KEYS.PLANNED_WORKOUTS, list),

  getSplits: (): WeeklySplit[] => readJson<WeeklySplit[]>(KEYS.SPLITS, []),
  saveSplits: (list: WeeklySplit[]): void => writeJson(KEYS.SPLITS, list)
};
