import type { Equipment, ExerciseIconKey, MuscleGroup } from "../types";

interface ExerciseIconProps {
  icon?: ExerciseIconKey;
  name?: string;
  equipment?: Equipment;
  muscleGroup?: MuscleGroup;
  size?: number;
}

export function resolveExerciseIconKey(
  name = "",
  equipment: Equipment = "Dumbbell",
  muscleGroup?: MuscleGroup
): ExerciseIconKey {
  const n = name.toLowerCase();

  if (n.includes("rowing machine")) return "rowing-machine";
  if (n.includes("stationary bike") || n.includes("bike")) return "stationary-bike";
  if (/\bneck\b/.test(n)) return "neck";
  if (/\bkettlebell|\bkb\b/.test(n)) return "kettlebell";
  if (/\bmedicine ball|\bball slam|\bwall ball/.test(n)) return "medicine-ball";
  if (/\bband\b|\bbanded\b/.test(n) && !n.includes("bench press")) return "band";

  if (/incline.*bench|incline.*press/.test(n) && equipment !== "Machine" && equipment !== "Cable") {
    return "incline-bench";
  }
  if (/chest fly|cable fly|crossover|pec deck|flye|fly\b/.test(n) && (equipment === "Cable" || muscleGroup === "Chest")) {
    return "cable-machine";
  }
  if (/\bbench press|board press|decline bench|floor press|jm press/.test(n)) {
    return equipment === "Dumbbell" ? "dumbbell-bench" : "bench-press";
  }
  if (/chest press|pec deck/.test(n) && equipment === "Machine") return "chest-machine";
  if (/push-?up/.test(n)) return "pushup";
  if (/\bdip\b/.test(n)) return "dip-bars";

  if (/lat pulldown|lateral pulldown|pulldown/.test(n)) return "lat-pulldown";
  if (/pull-?up|chin-?up|muscle-?up|bar hang|hanging leg|hanging knee|toes to bar/.test(n)) {
    return "pullup-bar";
  }
  if (equipment === "Cable") return "cable-machine";

  if (/leg press|hack squat|belt squat|pendulum squat/.test(n)) return "leg-press";
  if (/leg extension|leg curl|glute ham|abduction|adduction/.test(n)) return "leg-machine";
  if (/calf raise|heel drop|heel raise/.test(n)) return "calf-raise";
  if (/hip thrust|glute bridge|frog pump/.test(n)) return "hip-thrust";
  if (/lunge|split squat|step-?up|cossack|pistol/.test(n)) return "lunge";
  if (/trap bar|hex bar/.test(n)) return "trap-bar";
  if (/deadlift|rack pull|good morning|clean|snatch|rdl|romanian/.test(n)) return "deadlift";
  if (/squat/.test(n)) return equipment === "Bodyweight" ? "lunge" : "squat-rack";

  if (/overhead press|military press|shoulder press|arnold press|push press|landmine press/.test(n)) {
    return "shoulder-press";
  }
  if (/lateral raise|front raise|rear delt|reverse fly|upright row/.test(n)) {
    return "lateral-raise";
  }

  if (/wrist|grip|gripper|farmers? walk|fat bar/.test(n)) return "grip";
  if (/ez[- ]?bar|preacher curl|skullcrusher/.test(n) && equipment === "Barbell") return "ez-bar";
  if (muscleGroup === "Core" || /crunch|plank|sit-?up|twist|ab wheel|rollout/.test(n)) return "ab-core";

  if (equipment === "Barbell") return "barbell";
  if (equipment === "Machine") return "weight-machine";
  if (equipment === "Bodyweight") return "pushup";
  return "dumbbell";
}

function renderGlyph(key: ExerciseIconKey) {
  switch (key) {
    case "bench-press":
      // Minimalist flat bench with upright rack and loaded barbell
      return (
        <>
          <line x1="3" y1="6.5" x2="21" y2="6.5" />
          <line x1="5" y1="4" x2="5" y2="9" />
          <line x1="19" y1="4" x2="19" y2="9" />
          <line x1="8" y1="6.5" x2="8" y2="19" />
          <line x1="16" y1="6.5" x2="16" y2="19" />
          <line x1="4.5" y1="13.5" x2="19.5" y2="13.5" />
          <line x1="6.5" y1="13.5" x2="5.5" y2="19" />
          <line x1="17.5" y1="13.5" x2="18.5" y2="19" />
        </>
      );

    case "incline-bench":
      // Incline bench with barbell overhead
      return (
        <>
          <line x1="3" y1="5.5" x2="19" y2="5.5" />
          <line x1="4.5" y1="3.5" x2="4.5" y2="7.5" />
          <line x1="17.5" y1="3.5" x2="17.5" y2="7.5" />
          <line x1="7" y1="15.5" x2="13" y2="10" />
          <line x1="13" y1="14.5" x2="19.5" y2="14.5" />
          <line x1="8.5" y1="14.5" x2="7" y2="20" />
          <line x1="17.5" y1="14.5" x2="18.5" y2="20" />
        </>
      );

    case "dumbbell-bench":
      // Flat bench with a pair of dumbbells above
      return (
        <>
          <line x1="5" y1="7" x2="10" y2="7" />
          <line x1="5.5" y1="5.3" x2="5.5" y2="8.7" />
          <line x1="9.5" y1="5.3" x2="9.5" y2="8.7" />
          <line x1="14" y1="7" x2="19" y2="7" />
          <line x1="14.5" y1="5.3" x2="14.5" y2="8.7" />
          <line x1="18.5" y1="5.3" x2="18.5" y2="8.7" />
          <line x1="4" y1="14" x2="20" y2="14" />
          <line x1="6.5" y1="14" x2="5.5" y2="19.5" />
          <line x1="17.5" y1="14" x2="18.5" y2="19.5" />
        </>
      );

    case "cable-machine":
      // Minimalist dual pulley cable crossover machine
      return (
        <>
          <line x1="4" y1="4" x2="20" y2="4" />
          <line x1="5" y1="4" x2="5" y2="20" />
          <line x1="19" y1="4" x2="19" y2="20" />
          <line x1="3" y1="20" x2="7" y2="20" />
          <line x1="17" y1="20" x2="21" y2="20" />
          <circle cx="6.5" cy="7.5" r="1" />
          <circle cx="17.5" cy="7.5" r="1" />
          <line x1="6.5" y1="8.5" x2="10" y2="13.5" />
          <line x1="17.5" y1="8.5" x2="14" y2="13.5" />
          <path d="M9.2 14.2h1.6M13.2 14.2h1.6" />
        </>
      );

    case "lat-pulldown":
      // Overhead lat pulldown bar, pulley, cable, seat & knee pad
      return (
        <>
          <line x1="5" y1="4" x2="19" y2="4" />
          <line x1="6" y1="4" x2="6" y2="20" />
          <circle cx="15" cy="6" r="1" />
          <line x1="15" y1="7" x2="15" y2="10" />
          <line x1="10.5" y1="10" x2="19.5" y2="10" />
          <line x1="11.5" y1="16" x2="18.5" y2="16" />
          <line x1="15" y1="16" x2="15" y2="20" />
          <line x1="4" y1="20" x2="18" y2="20" />
          <line x1="10" y1="13.5" x2="13" y2="13.5" />
        </>
      );

    case "cable-row":
      // Low cable seated row stack
      return (
        <>
          <rect x="4" y="5" width="4" height="14" rx="1" />
          <line x1="8" y1="13" x2="14.5" y2="13" />
          <line x1="14.5" y1="11.5" x2="14.5" y2="14.5" />
          <line x1="13" y1="17" x2="20" y2="17" />
          <line x1="16.5" y1="17" x2="16.5" y2="20" />
          <line x1="3" y1="20" x2="20" y2="20" />
        </>
      );

    case "pushup":
      // Minimalist push-up silhouette
      return (
        <>
          <circle cx="17.5" cy="9" r="1.8" />
          <line x1="5" y1="14.5" x2="15.5" y2="10.5" />
          <line x1="14.5" y1="11" x2="16" y2="18" />
          <line x1="5" y1="14.5" x2="4" y2="18" />
          <line x1="2.5" y1="18.5" x2="21.5" y2="18.5" />
        </>
      );

    case "dip-bars":
      // Parallel dip station bars
      return (
        <>
          <line x1="6" y1="9" x2="10.5" y2="9" />
          <line x1="6" y1="9" x2="6" y2="20" />
          <line x1="4" y1="20" x2="8.5" y2="20" />
          <line x1="13.5" y1="9" x2="18" y2="9" />
          <line x1="18" y1="9" x2="18" y2="20" />
          <line x1="15.5" y1="20" x2="20" y2="20" />
          <line x1="6" y1="15" x2="18" y2="15" />
        </>
      );

    case "pullup-bar":
      // Pull-up bar with hanging grip marks
      return (
        <>
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="6" y1="6" x2="6" y2="20" />
          <line x1="18" y1="6" x2="18" y2="20" />
          <line x1="9.5" y1="6" x2="9.5" y2="9.5" />
          <line x1="14.5" y1="6" x2="14.5" y2="9.5" />
          <circle cx="12" cy="11.5" r="1.8" />
          <line x1="12" y1="13.3" x2="12" y2="18" />
        </>
      );

    case "squat-rack":
      // Squat rack uprights with loaded barbell on J-hooks
      return (
        <>
          <line x1="2.5" y1="8.5" x2="21.5" y2="8.5" />
          <line x1="4.5" y1="5.5" x2="4.5" y2="11.5" />
          <line x1="19.5" y1="5.5" x2="19.5" y2="11.5" />
          <line x1="7.5" y1="4.5" x2="7.5" y2="20" />
          <line x1="16.5" y1="4.5" x2="16.5" y2="20" />
          <line x1="5" y1="20" x2="19" y2="20" />
        </>
      );

    case "leg-press":
      // 45-degree leg press sled machine
      return (
        <>
          <line x1="4" y1="19" x2="20" y2="19" />
          <line x1="5" y1="15" x2="10" y2="19" />
          <line x1="7.5" y1="17" x2="17" y2="7.5" />
          <line x1="14.5" y1="5" x2="19.5" y2="10" />
          <circle cx="16.5" cy="9.5" r="2" />
        </>
      );

    case "leg-machine":
      // Leg curl / extension pivot machine
      return (
        <>
          <rect x="4" y="6" width="3.5" height="12" rx="1" />
          <line x1="9" y1="13.5" x2="16" y2="13.5" />
          <line x1="16" y1="13.5" x2="19" y2="18.5" />
          <circle cx="16" cy="13.5" r="1.2" />
          <circle cx="19" cy="18.5" r="1.2" />
          <line x1="11" y1="13.5" x2="11" y2="19.5" />
          <line x1="3" y1="19.5" x2="20" y2="19.5" />
        </>
      );

    case "deadlift":
      // Heavy loaded barbell resting on floor
      return (
        <>
          <line x1="2.5" y1="14.5" x2="21.5" y2="14.5" />
          <circle cx="6.5" cy="14.5" r="4.2" />
          <circle cx="17.5" cy="14.5" r="4.2" />
          <circle cx="6.5" cy="14.5" r="1" />
          <circle cx="17.5" cy="14.5" r="1" />
          <line x1="2.5" y1="19.5" x2="21.5" y2="19.5" />
        </>
      );

    case "trap-bar":
      // Hex / trap bar top-down view
      return (
        <>
          <polygon points="9,6 15,6 18,12 15,18 9,18 6,12" />
          <line x1="2.5" y1="12" x2="6" y2="12" />
          <line x1="18" y1="12" x2="21.5" y2="12" />
          <line x1="4" y1="8.5" x2="4" y2="15.5" />
          <line x1="20" y1="8.5" x2="20" y2="15.5" />
        </>
      );

    case "hip-thrust":
      // Low bench pad with barbell resting across hips
      return (
        <>
          <rect x="4" y="13.5" width="7" height="5" rx="1" />
          <line x1="10" y1="12" x2="20" y2="12" />
          <circle cx="15.5" cy="12" r="2.8" />
          <line x1="2.5" y1="19" x2="21.5" y2="19" />
        </>
      );

    case "lunge":
      // Minimalist lunge / split-stance figure
      return (
        <>
          <circle cx="12" cy="5.5" r="1.8" />
          <line x1="12" y1="7.5" x2="11.5" y2="13" />
          <line x1="11.5" y1="13" x2="16.5" y2="14" />
          <line x1="16.5" y1="14" x2="16.5" y2="19.5" />
          <line x1="11.5" y1="13" x2="7.5" y2="16.5" />
          <line x1="7.5" y1="16.5" x2="4.5" y2="19.5" />
        </>
      );

    case "calf-raise":
      // Heel raised on step block
      return (
        <>
          <rect x="3" y="16" width="8" height="4" rx="1" />
          <line x1="12" y1="5" x2="12" y2="11.5" />
          <line x1="12" y1="11.5" x2="9.5" y2="16" />
          <line x1="9.5" y1="16" x2="16.5" y2="14.5" />
          <line x1="3" y1="20" x2="21" y2="20" />
        </>
      );

    case "barbell":
      // Classic horizontal loaded barbell
      return (
        <>
          <line x1="2" y1="12" x2="22" y2="12" />
          <line x1="5" y1="7.5" x2="5" y2="16.5" />
          <line x1="7.5" y1="9" x2="7.5" y2="15" />
          <line x1="16.5" y1="9" x2="16.5" y2="15" />
          <line x1="19" y1="7.5" x2="19" y2="16.5" />
        </>
      );

    case "ez-bar":
      // Wavy EZ curl bar with plates
      return (
        <>
          <path d="M2.5 12h3.5l2.5-2.5 3.5 3.5 3.5-3.5 2.5 2.5h3.5" />
          <line x1="4.5" y1="8" x2="4.5" y2="16" />
          <line x1="19.5" y1="8" x2="19.5" y2="16" />
        </>
      );

    case "dumbbell":
      // Clean minimalist hex dumbbell
      return (
        <>
          <line x1="7.5" y1="12" x2="16.5" y2="12" />
          <rect x="4" y="8" width="3.5" height="8" rx="1" />
          <rect x="16.5" y="8" width="3.5" height="8" rx="1" />
        </>
      );

    case "kettlebell":
      // Classic minimalist kettlebell
      return (
        <>
          <path d="M8.5 9.5a3.5 3.5 0 0 1 7 0" />
          <path d="M7.2 10.5h9.6l1.7 7a2.5 2.5 0 0 1-2.4 3H7.9a2.5 2.5 0 0 1-2.4-3l1.7-7z" />
        </>
      );

    case "band":
      // Looped resistance band
      return (
        <>
          <ellipse cx="12" cy="12" rx="8" ry="4.5" transform="rotate(-25 12 12)" />
          <line x1="6.5" y1="14.5" x2="17.5" y2="9.5" strokeDasharray="2 2" />
        </>
      );

    case "shoulder-press":
      // Overhead press figure / arms holding barbell overhead
      return (
        <>
          <line x1="3" y1="5.5" x2="21" y2="5.5" />
          <line x1="4.5" y1="3.5" x2="4.5" y2="7.5" />
          <line x1="19.5" y1="3.5" x2="19.5" y2="7.5" />
          <line x1="8" y1="5.5" x2="9.5" y2="11" />
          <line x1="16" y1="5.5" x2="14.5" y2="11" />
          <circle cx="12" cy="11" r="2" />
          <line x1="12" y1="13" x2="12" y2="19.5" />
        </>
      );

    case "lateral-raise":
      // Arms raised outward with dumbbells
      return (
        <>
          <circle cx="12" cy="6.5" r="2" />
          <line x1="12" y1="8.5" x2="12" y2="19" />
          <line x1="12" y1="11" x2="4.5" y2="11" />
          <line x1="12" y1="11" x2="19.5" y2="11" />
          <line x1="3.5" y1="9.2" x2="3.5" y2="12.8" />
          <line x1="20.5" y1="9.2" x2="20.5" y2="12.8" />
        </>
      );

    case "chest-machine":
      // Selectorized chest press machine
      return (
        <>
          <rect x="4" y="4.5" width="4.5" height="14" rx="1" />
          <line x1="8.5" y1="9.5" x2="16.5" y2="9.5" />
          <line x1="16.5" y1="7" x2="16.5" y2="12" />
          <line x1="12" y1="14.5" x2="18.5" y2="14.5" />
          <line x1="15" y1="14.5" x2="15" y2="19.5" />
          <line x1="3" y1="19.5" x2="20" y2="19.5" />
        </>
      );

    case "weight-machine":
      // Weight stack tower with pin
      return (
        <>
          <rect x="6" y="4" width="12" height="16" rx="1.5" />
          <line x1="8.5" y1="8" x2="15.5" y2="8" />
          <line x1="8.5" y1="11" x2="15.5" y2="11" />
          <line x1="8.5" y1="14" x2="15.5" y2="14" />
          <line x1="8.5" y1="17" x2="15.5" y2="17" />
          <circle cx="12" cy="11" r="0.8" fill="currentColor" stroke="none" />
        </>
      );

    case "ab-core":
      // Minimalist core / abdominal contour
      return (
        <>
          <rect x="7" y="4.5" width="10" height="15" rx="3" />
          <line x1="12" y1="6.5" x2="12" y2="17.5" />
          <line x1="8.5" y1="10" x2="15.5" y2="10" />
          <line x1="8.5" y1="14" x2="15.5" y2="14" />
        </>
      );

    case "medicine-ball":
      // Minimalist medicine ball with seam
      return (
        <>
          <circle cx="12" cy="12" r="7.5" />
          <path d="M6.5 8.5c3 2.5 8 2.5 11 0" />
          <path d="M6.5 15.5c3-2.5 8-2.5 11 0" />
        </>
      );

    case "rowing-machine":
      // Minimalist rowing ergometer
      return (
        <>
          <circle cx="6.5" cy="11.5" r="2.8" />
          <line x1="9" y1="13" x2="19.5" y2="15.5" />
          <line x1="9" y1="10.5" x2="14" y2="10.5" />
          <line x1="13" y1="14" x2="15.5" y2="14.5" />
          <line x1="5" y1="14" x2="4" y2="19" />
          <line x1="18.5" y1="15.3" x2="19.5" y2="19" />
        </>
      );

    case "stationary-bike":
      // Minimalist stationary spin bike
      return (
        <>
          <circle cx="7" cy="15.5" r="3.5" />
          <line x1="7" y1="15.5" x2="13.5" y2="15.5" />
          <line x1="13.5" y1="15.5" x2="16.5" y2="10" />
          <line x1="14.5" y1="10" x2="18.5" y2="10" />
          <line x1="7" y1="15.5" x2="9.5" y2="8.5" />
          <line x1="7.5" y1="8.5" x2="11.5" y2="8.5" />
          <line x1="4" y1="19" x2="19.5" y2="19" />
        </>
      );

    case "grip":
      // Minimalist hand gripper spring
      return (
        <>
          <circle cx="12" cy="6.5" r="2" />
          <line x1="10.4" y1="8" x2="7.5" y2="19" />
          <line x1="13.6" y1="8" x2="16.5" y2="19" />
          <line x1="9.5" y1="13.5" x2="14.5" y2="13.5" />
        </>
      );

    case "neck":
      // Minimalist head & neck profile
      return (
        <>
          <circle cx="12" cy="8.5" r="4" />
          <path d="M9.5 12.2v6.3M14.5 12.2v6.3" />
          <path d="M6.5 19.5c1.5-1.5 3.3-2 5.5-2s4 .5 5.5 2" />
        </>
      );
  }
}

export function ExerciseIcon({
  icon,
  name,
  equipment = "Dumbbell",
  muscleGroup,
  size = 22
}: ExerciseIconProps) {
  const key = icon ?? resolveExerciseIconKey(name, equipment, muscleGroup);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {renderGlyph(key)}
    </svg>
  );
}
