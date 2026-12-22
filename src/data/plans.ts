import type { WorkoutPlanTemplate } from "../types";

export const STARTER_PLANS: WorkoutPlanTemplate[] = [
  {
    id: "upper-body-strength",
    name: "Upper body strength",
    description: "Balanced pressing, pulling, and shoulder work",
    estimatedMinutes: 40,
    estimatedKcal: 320,
    exerciseIds: ["shoulder-press", "lateral-pulldowns", "bench-press-dumbbell", "pushups"]
  },
  {
    id: "push-day",
    name: "Push essentials",
    description: "Chest, shoulders, and pressing power",
    estimatedMinutes: 35,
    estimatedKcal: 280,
    exerciseIds: ["bench-press-barbell", "chest-flys", "lateral-raises", "pushups"]
  },
  {
    id: "pull-and-arms",
    name: "Pull & arms",
    description: "Back width with focused arm finishers",
    estimatedMinutes: 30,
    estimatedKcal: 250,
    exerciseIds: ["pullups", "lateral-pulldowns", "bicep-curls"]
  },
  {
    id: "quick-bodyweight",
    name: "Quick bodyweight",
    description: "No equipment needed — great anywhere",
    estimatedMinutes: 20,
    estimatedKcal: 180,
    exerciseIds: ["pushups", "pullups"]
  }
];
