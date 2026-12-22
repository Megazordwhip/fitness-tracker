import type { ExerciseDef } from "../types";
import { STRENGTHLOG_EXERCISES } from "./strengthLogExercises";

const CORE_STARTER_EXERCISES: ExerciseDef[] = [
  {
    id: "pushups",
    name: "Pushups",
    muscleGroup: "Chest",
    equipment: "Bodyweight",
    type: "bodyweight",
    icon: "pushup",
    defaultReps: 12,
    defaultWeightKg: 0,
    defaultWeightLb: 0,
    incrementKg: 2.5,
    incrementLb: 5
  },
  {
    id: "pullups",
    name: "Pullups",
    muscleGroup: "Back",
    equipment: "Bodyweight",
    type: "bodyweight",
    icon: "pullup-bar",
    defaultReps: 8,
    defaultWeightKg: 0,
    defaultWeightLb: 0,
    incrementKg: 2.5,
    incrementLb: 5
  },
  {
    id: "bench-press-barbell",
    name: "Bench Press (Barbell)",
    muscleGroup: "Chest",
    equipment: "Barbell",
    type: "weighted",
    icon: "bench-press",
    defaultReps: 8,
    defaultWeightKg: 60,
    defaultWeightLb: 135,
    incrementKg: 2.5,
    incrementLb: 5
  },
  {
    id: "bench-press-dumbbell",
    name: "Bench Press (Dumbbell)",
    muscleGroup: "Chest",
    equipment: "Dumbbell",
    type: "weighted",
    icon: "dumbbell-bench",
    defaultReps: 10,
    defaultWeightKg: 20,
    defaultWeightLb: 45,
    incrementKg: 2,
    incrementLb: 5
  },
  {
    id: "chest-flys",
    name: "Chest Flys",
    muscleGroup: "Chest",
    equipment: "Cable",
    type: "weighted",
    icon: "cable-machine",
    defaultReps: 12,
    defaultWeightKg: 10,
    defaultWeightLb: 20,
    incrementKg: 2,
    incrementLb: 5
  },
  {
    id: "bicep-curls",
    name: "Bicep Curls",
    muscleGroup: "Arms",
    equipment: "Dumbbell",
    type: "weighted",
    icon: "dumbbell",
    defaultReps: 12,
    defaultWeightKg: 10,
    defaultWeightLb: 25,
    incrementKg: 2,
    incrementLb: 5
  },
  {
    id: "lateral-raises",
    name: "Lateral Raises",
    muscleGroup: "Shoulders",
    equipment: "Dumbbell",
    type: "weighted",
    icon: "lateral-raise",
    defaultReps: 12,
    defaultWeightKg: 8,
    defaultWeightLb: 15,
    incrementKg: 1,
    incrementLb: 2.5
  },
  {
    id: "lateral-pulldowns",
    name: "Lateral Pulldowns",
    muscleGroup: "Back",
    equipment: "Cable",
    type: "weighted",
    icon: "lat-pulldown",
    defaultReps: 10,
    defaultWeightKg: 45,
    defaultWeightLb: 100,
    incrementKg: 5,
    incrementLb: 10
  },
  {
    id: "chest-press-machine",
    name: "Chest Press Machine",
    muscleGroup: "Chest",
    equipment: "Machine",
    type: "weighted",
    icon: "chest-machine",
    defaultReps: 10,
    defaultWeightKg: 40,
    defaultWeightLb: 90,
    incrementKg: 5,
    incrementLb: 10
  },
  {
    id: "shoulder-press",
    name: "Shoulder Press",
    muscleGroup: "Shoulders",
    equipment: "Dumbbell",
    type: "weighted",
    icon: "shoulder-press",
    defaultReps: 10,
    defaultWeightKg: 14,
    defaultWeightLb: 30,
    incrementKg: 2,
    incrementLb: 5
  }
];

export const STARTER_EXERCISES: ExerciseDef[] = [
  ...CORE_STARTER_EXERCISES,
  ...STRENGTHLOG_EXERCISES
];
