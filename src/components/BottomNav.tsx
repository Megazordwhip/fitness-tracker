import {
  Activity,
  Calendar,
  Home,
  Plus,
  User
} from "lucide-react";
import type { AppTab } from "../types";

interface BottomNavProps {
  activeTab: AppTab;
  showFab?: boolean;
  onSelectTab: (tab: AppTab) => void;
  onQuickAdd: () => void;
}

export function BottomNav({
  activeTab,
  showFab = true,
  onSelectTab,
  onQuickAdd
}: BottomNavProps) {
  return (
    <div className="bottom-nav-wrap">
      <nav
        className={`bottom-nav ${showFab ? "" : "bottom-nav-no-fab"}`}
        aria-label="Primary navigation"
      >
        <button
          type="button"
          className={`nav-item ${activeTab === "home" ? "active" : ""}`}
          onClick={() => onSelectTab("home")}
        >
          <Home size={21} strokeWidth={activeTab === "home" ? 2.3 : 1.7} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === "plan" ? "active" : ""}`}
          onClick={() => onSelectTab("plan")}
        >
          <Calendar size={21} strokeWidth={activeTab === "plan" ? 2.3 : 1.7} />
          <span>Plan</span>
        </button>

        {showFab && (
          <div className="nav-fab-slot">
            <button
              type="button"
              className="nav-fab"
              aria-label="Start or resume workout"
              onClick={onQuickAdd}
            >
              <Plus size={25} strokeWidth={2.2} />
            </button>
          </div>
        )}

        <button
          type="button"
          className={`nav-item ${activeTab === "progress" ? "active" : ""}`}
          onClick={() => onSelectTab("progress")}
        >
          <Activity
            size={21}
            strokeWidth={activeTab === "progress" ? 2.3 : 1.7}
          />
          <span>Progress</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => onSelectTab("profile")}
        >
          <User size={21} strokeWidth={activeTab === "profile" ? 2.3 : 1.7} />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}
