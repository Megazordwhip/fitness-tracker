import { useEffect } from "react";
import { Check } from "lucide-react";
import type { WeightUnit, WorkoutRecord } from "../types";
import {
  computeWorkoutMetrics,
  formatDate,
  formatDuration,
  formatNumber
} from "../utils/format";

interface WorkoutSummaryModalProps {
  record: WorkoutRecord;
  unit: WeightUnit;
  onClose: () => void;
}

export function WorkoutSummaryModal({
  record,
  unit,
  onClose
}: WorkoutSummaryModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const metrics = computeWorkoutMetrics(record, unit);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summaryModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet modal-sheet-sm">
        <div className="summary-hero">
          <div className="summary-badge" aria-hidden="true">
            <Check size={26} strokeWidth={2.6} />
          </div>
          <h2 id="summaryModalTitle">Workout Complete</h2>
          <p className="muted-sm">
            {record.name} · {formatDate(record.completedAt)}
          </p>
        </div>

        <div className="summary-stats">
          <div className="stat-tile">
            <span className="stat-label">Duration</span>
            <span className="stat-value tabular">
              {formatDuration(record.durationMs)}
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Exercises</span>
            <span className="stat-value tabular">
              {record.exercises.length}
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Sets Done</span>
            <span className="stat-value tabular">{metrics.completedSets}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Volume</span>
            <span className="stat-value tabular">
              {formatNumber(metrics.totalVolume)} {unit}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={onClose}
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
