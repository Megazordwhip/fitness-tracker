export type WeightUnit = "kg" | "lb";

export type MuscleGroup =
  | "Chest"
  | "Back"
  | "Shoulders"
  | "Arms"
  | "Legs"
  | "Core"
  | "Cardio";

export type Equipment =
  | "Barbell"
  | "Dumbbell"
  | "Machine"
  | "Cable"
  | "Bodyweight";

export type ExerciseIconKey =
  | "bench-press"
  | "incline-bench"
  | "dumbbell-bench"
  | "cable-machine"
  | "lat-pulldown"
  | "cable-row"
  | "pushup"
  | "dip-bars"
  | "pullup-bar"
  | "squat-rack"
  | "leg-press"
  | "leg-machine"
  | "deadlift"
  | "trap-bar"
  | "hip-thrust"
  | "lunge"
  | "calf-raise"
  | "barbell"
  | "ez-bar"
  | "dumbbell"
  | "kettlebell"
  | "band"
  | "shoulder-press"
  | "lateral-raise"
  | "chest-machine"
  | "weight-machine"
  | "ab-core"
  | "medicine-ball"
  | "rowing-machine"
  | "stationary-bike"
  | "grip"
  | "neck";

export type ExerciseType = "weighted" | "bodyweight";

export interface ExerciseDef {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  type: ExerciseType;
  icon?: ExerciseIconKey;
  defaultReps: number;
  defaultWeightKg: number;
  defaultWeightLb: number;
  incrementKg: number;
  incrementLb: number;
  isCustom?: boolean;
}

export interface WorkoutSet {
  id: string;
  weight: number | "";
  reps: number | "";
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  type: ExerciseType;
  icon?: ExerciseIconKey;
  sets: WorkoutSet[];
}

export type AppTab = "home" | "plan" | "progress" | "profile";

export interface WorkoutDraft {
  id: string;
  name: string;
  startedAt: number;
  unit: WeightUnit;
  notes?: string;
  exercises: WorkoutExercise[];
}

export interface WorkoutRecord extends WorkoutDraft {
  completedAt: number;
  durationMs: number;
}

export interface UserPrefs {
  unit: WeightUnit;
  userName?: string;
  weeklyWorkoutGoal?: number;
  dailyCalorieGoal?: number;
  dailyActiveMinutesGoal?: number;
  volumeGoalKg?: number;
  activeSplitId?: string | null;
}

export interface WorkoutPlanTemplate {
  id: string;
  name: string;
  description: string;
  estimatedMinutes: number;
  estimatedKcal: number;
  exerciseIds: string[];
}

export interface WorkoutMetrics {
  totalSets: number;
  completedSets: number;
  totalVolume: number;
}

export type WeekdayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export interface PlannedExercise {
  id: string;
  exerciseId: string;
  sets: number;
  reps: number;
}

export interface PlannedWorkout {
  id: string;
  name: string;
  exercises: PlannedExercise[];
}

export interface WeeklySplit {
  id: string;
  name: string;
  schedule: Record<WeekdayKey, string | null>;
}
