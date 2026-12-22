import type { UserPrefs, WeightUnit } from "../types";

interface ProfileViewProps {
  prefs: UserPrefs;
  totalWorkouts: number;
  customExerciseCount: number;
  onUpdatePrefs: (patch: Partial<UserPrefs>) => void;
  onUnitChange: (unit: WeightUnit) => void;
  onClearHistory: () => void;
}

export function ProfileView({
  prefs,
  totalWorkouts,
  customExerciseCount,
  onUpdatePrefs,
  onUnitChange,
  onClearHistory
}: ProfileViewProps) {
  const userName = prefs.userName || "Athlete";
  const weeklyGoal = prefs.weeklyWorkoutGoal || 4;
  const calorieGoal = prefs.dailyCalorieGoal || 2200;
  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <section className="view" aria-label="Profile">
      <div className="page-header">
        <h1 className="page-title">Profile</h1>
      </div>

      <div className="card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          className="avatar-btn"
          style={{ width: 58, height: 58, fontSize: "1.15rem", cursor: "default" }}
          aria-hidden="true"
        >
          {initials || "A"}
        </div>
        <div>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
            {userName}
          </h2>
          <p className="muted-sm tabular">
            {totalWorkouts} workout{totalWorkouts === 1 ? "" : "s"} logged ·{" "}
            {customExerciseCount} custom exercise{customExerciseCount === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="card" style={{ padding: "8px 22px" }}>
        <div className="profile-row">
          <label htmlFor="profileNameInput" className="profile-row-label">
            Display name
          </label>
          <input
            id="profileNameInput"
            type="text"
            className="profile-input"
            maxLength={32}
            value={prefs.userName ?? "Athlete"}
            onChange={(e) => onUpdatePrefs({ userName: e.target.value })}
          />
        </div>

        <div className="profile-row">
          <span className="profile-row-label">Weight unit</span>
          <div className="unit-toggle" role="group" aria-label="Weight unit">
            {(["kg", "lb"] as const).map((u) => (
              <button
                key={u}
                type="button"
                className="unit-btn"
                aria-pressed={prefs.unit === u}
                onClick={() => onUnitChange(u)}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <div className="profile-row">
          <span className="profile-row-label">Weekly workouts</span>
          <div className="goal-stepper">
            <button
              type="button"
              aria-label="Decrease weekly goal"
              onClick={() =>
                onUpdatePrefs({
                  weeklyWorkoutGoal: Math.max(1, weeklyGoal - 1)
                })
              }
            >
              −
            </button>
            <span className="tabular">{weeklyGoal}</span>
            <button
              type="button"
              aria-label="Increase weekly goal"
              onClick={() =>
                onUpdatePrefs({
                  weeklyWorkoutGoal: Math.min(7, weeklyGoal + 1)
                })
              }
            >
              +
            </button>
          </div>
        </div>

        <div className="profile-row">
          <span className="profile-row-label">Weekly kcal target</span>
          <div className="goal-stepper">
            <button
              type="button"
              aria-label="Decrease calorie target"
              onClick={() =>
                onUpdatePrefs({
                  dailyCalorieGoal: Math.max(500, calorieGoal - 100)
                })
              }
            >
              −
            </button>
            <span className="tabular" style={{ minWidth: 46 }}>
              {calorieGoal}
            </span>
            <button
              type="button"
              aria-label="Increase calorie target"
              onClick={() =>
                onUpdatePrefs({
                  dailyCalorieGoal: Math.min(10000, calorieGoal + 100)
                })
              }
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div>
          <h3 style={{ fontSize: "0.96rem", fontWeight: 700 }}>Local storage</h3>
          <p className="muted-sm">
            All workouts and preferences are stored privately on this device.
          </p>
        </div>
        {totalWorkouts > 0 && (
          <button
            type="button"
            className="btn btn-danger-ghost btn-sm"
            style={{ alignSelf: "flex-start" }}
            onClick={onClearHistory}
          >
            Clear workout history
          </button>
        )}
      </div>
    </section>
  );
}
