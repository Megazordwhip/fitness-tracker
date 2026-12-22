import { Dumbbell } from "lucide-react";
import type { WeightUnit } from "../types";

interface HeaderProps {
  unit: WeightUnit;
  onUnitChange: (unit: WeightUnit) => void;
  onGoHome: () => void;
  onGoHistory: () => void;
}

export function Header({
  unit,
  onUnitChange,
  onGoHome,
  onGoHistory
}: HeaderProps) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button
          className="brand"
          type="button"
          onClick={onGoHome}
          aria-label="Go to dashboard"
        >
          <span className="brand-mark" aria-hidden="true">
            <Dumbbell size={19} strokeWidth={2.4} />
          </span>
          <span className="brand-text">IronLog</span>
        </button>

        <div className="topbar-actions">
          <div className="unit-toggle" role="group" aria-label="Weight unit">
            {(["kg", "lb"] as const).map((u) => (
              <button
                key={u}
                type="button"
                className="unit-btn"
                aria-pressed={unit === u}
                onClick={() => onUnitChange(u)}
              >
                {u}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onGoHistory}
          >
            History
          </button>
        </div>
      </div>
    </header>
  );
}
