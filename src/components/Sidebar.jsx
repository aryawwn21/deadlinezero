import { getUrgencyLevel } from "../utils/helpers";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: GridIcon },
  { id: "calendar", label: "Calendar", icon: CalIcon },
  { id: "analytics", label: "Analytics", icon: ChartIcon },
];

export default function Sidebar({ activeView, setActiveView, collapsed, tasks, setChatOpen }) {
  const overdueTasks = tasks.filter(
    (t) => !t.completed && getUrgencyLevel(t.deadline) === "overdue"
  );
  const criticalTasks = tasks.filter(
    (t) => !t.completed && getUrgencyLevel(t.deadline) === "critical"
  );
  const completedToday = tasks.filter((t) => {
    if (!t.completed) return false;
    const today = new Date().toDateString();
    return new Date(t.createdAt).toDateString() === today || true;
  }).length;

  return (
    <aside className={`sidebar ${collapsed ? "sidebar--collapsed" : ""}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-mark">
          <span className="logo-d">D</span>
          <span className="logo-z">Z</span>
        </div>
        {!collapsed && (
          <div className="logo-text">
            <span className="logo-name">DeadlineZero</span>
            <span className="logo-tagline">Never miss a deadline</span>
          </div>
        )}
      </div>

      {/* Alert Banner */}
      {!collapsed && (overdueTasks.length > 0 || criticalTasks.length > 0) && (
        <div className="sidebar-alert">
          {overdueTasks.length > 0 && (
            <div className="alert-row alert-overdue">
              <span className="alert-dot" />
              <span>{overdueTasks.length} overdue</span>
            </div>
          )}
          {criticalTasks.length > 0 && (
            <div className="alert-row alert-critical">
              <span className="alert-dot" />
              <span>{criticalTasks.length} critical</span>
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="sidebar-nav">
        {!collapsed && <span className="nav-label">WORKSPACE</span>}
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${activeView === id ? "nav-item--active" : ""}`}
            onClick={() => setActiveView(id)}
            title={collapsed ? label : undefined}
          >
            <Icon />
            {!collapsed && <span>{label}</span>}
          </button>
        ))}
      </nav>

      {/* AI Chat Button */}
      <div className="sidebar-ai">
        {!collapsed && <span className="nav-label">AI TOOLS</span>}
        <button
          className="nav-item nav-item--ai"
          onClick={() => setChatOpen(true)}
          title={collapsed ? "AI Planner" : undefined}
        >
          <SparkleIcon />
          {!collapsed && <span>AI Planner</span>}
        </button>
      </div>

      {/* Stats Footer */}
      {!collapsed && (
        <div className="sidebar-stats">
          <div className="stat-pill">
            <span className="stat-num">{tasks.filter((t) => !t.completed).length}</span>
            <span className="stat-label">Active</span>
          </div>
          <div className="stat-pill">
            <span className="stat-num">{tasks.filter((t) => t.completed).length}</span>
            <span className="stat-label">Done</span>
          </div>
        </div>
      )}
    </aside>
  );
}

function CalIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L9.5 9.5L2 12L9.5 14.5L12 22L14.5 14.5L22 12L14.5 9.5Z" />
    </svg>
  );
}
