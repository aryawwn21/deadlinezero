import { getUrgencyLevel, getCategoryIcon, getCompletionRate } from "../utils/helpers";

export default function Analytics({ tasks }) {
  const completed = tasks.filter((t) => t.completed);
  const active = tasks.filter((t) => !t.completed);
  const completionRate = getCompletionRate(tasks);
  const streak = Math.min(completed.length * 2, 14);

  // By category breakdown
  const categories = ["academic", "project", "career", "personal", "health", "finance", "other"];
  const categoryData = categories
    .map((cat) => ({
      cat,
      total: tasks.filter((t) => t.category === cat).length,
      done: tasks.filter((t) => t.category === cat && t.completed).length,
    }))
    .filter((d) => d.total > 0);

  // Urgency breakdown of active tasks
  const urgencyGroups = {
    overdue: active.filter((t) => getUrgencyLevel(t.deadline) === "overdue"),
    critical: active.filter((t) => getUrgencyLevel(t.deadline) === "critical"),
    urgent: active.filter((t) => getUrgencyLevel(t.deadline) === "urgent"),
    upcoming: active.filter(
      (t) => !["overdue", "critical", "urgent"].includes(getUrgencyLevel(t.deadline))
    ),
  };

  // Priority breakdown
  const priorityGroups = {
    critical: tasks.filter((t) => t.priority === "critical"),
    high: tasks.filter((t) => t.priority === "high"),
    medium: tasks.filter((t) => t.priority === "medium"),
    low: tasks.filter((t) => t.priority === "low"),
  };

  const maxPriority = Math.max(...Object.values(priorityGroups).map((g) => g.length), 1);

  // Subtask completion
  const totalSubtasks = tasks.reduce((acc, t) => acc + t.subtasks.length, 0);
  const doneSubtasks = tasks.reduce((acc, t) => acc + t.subtasks.filter((s) => s.done).length, 0);

  return (
    <div className="analytics">
      <div className="analytics-header">
        <h1 className="dash-greeting">Analytics</h1>
        <p className="dash-subtitle">Your productivity at a glance</p>
      </div>

      {/* Top KPIs */}
      <div className="kpi-grid">
        <KPICard label="Completion Rate" value={`${completionRate}%`} icon="🎯" color="var(--indigo)" />
        <KPICard label="Tasks Completed" value={completed.length} icon="✅" color="var(--green)" />
        <KPICard label="Active Tasks" value={active.length} icon="⏳" color="var(--blue)" />
        <KPICard label="Day Streak" value={`${streak} days`} icon="🔥" color="var(--orange)" />
        <KPICard
          label="Subtasks Done"
          value={`${doneSubtasks}/${totalSubtasks}`}
          icon="📋"
          color="var(--purple)"
        />
        <KPICard
          label="Overdue"
          value={urgencyGroups.overdue.length}
          icon="🚨"
          color="var(--red)"
        />
      </div>

      <div className="analytics-grid">
        {/* Category Breakdown */}
        <div className="analytics-card">
          <h3 className="analytics-card-title">By Category</h3>
          <div className="category-bars">
            {categoryData.map(({ cat, total, done }) => {
              const pct = total > 0 ? (done / total) * 100 : 0;
              return (
                <div key={cat} className="cat-bar-row">
                  <div className="cat-bar-label">
                    <span>{getCategoryIcon(cat)}</span>
                    <span className="cat-bar-name">{cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                  </div>
                  <div className="cat-bar-track">
                    <div className="cat-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="cat-bar-count">{done}/{total}</span>
                </div>
              );
            })}
            {categoryData.length === 0 && (
              <p className="analytics-empty">No tasks yet.</p>
            )}
          </div>
        </div>

        {/* Urgency Distribution */}
        <div className="analytics-card">
          <h3 className="analytics-card-title">Urgency Distribution</h3>
          <div className="urgency-bars">
            {[
              { key: "overdue", label: "Overdue", color: "var(--red)" },
              { key: "critical", label: "Critical", color: "var(--orange)" },
              { key: "urgent", label: "Due Soon", color: "var(--yellow)" },
              { key: "upcoming", label: "Upcoming", color: "var(--blue)" },
            ].map(({ key, label, color }) => {
              const count = urgencyGroups[key].length;
              const maxCount = Math.max(...Object.values(urgencyGroups).map((g) => g.length), 1);
              return (
                <div key={key} className="urgency-bar-row">
                  <span className="urgency-bar-label">{label}</span>
                  <div className="cat-bar-track">
                    <div
                      className="cat-bar-fill"
                      style={{ width: `${(count / maxCount) * 100}%`, background: color }}
                    />
                  </div>
                  <span className="cat-bar-count">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="analytics-card">
          <h3 className="analytics-card-title">By Priority</h3>
          <div className="priority-chart">
            {[
              { key: "critical", label: "Critical", color: "#ef4444" },
              { key: "high", label: "High", color: "#f97316" },
              { key: "medium", label: "Medium", color: "#eab308" },
              { key: "low", label: "Low", color: "#22c55e" },
            ].map(({ key, label, color }) => {
              const count = priorityGroups[key].length;
              return (
                <div key={key} className="priority-bar-row">
                  <span className="priority-bar-label">{label}</span>
                  <div className="priority-bar-track">
                    <div
                      className="priority-bar-fill"
                      style={{
                        width: `${(count / maxPriority) * 100}%`,
                        background: color,
                      }}
                    />
                  </div>
                  <span className="priority-bar-count">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Completion Ring */}
        <div className="analytics-card analytics-card--center">
          <h3 className="analytics-card-title">Overall Progress</h3>
          <div className="big-ring-wrap">
            <svg width="140" height="140" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="56" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" />
              <circle
                cx="70"
                cy="70"
                r="56"
                fill="none"
                stroke="url(#bigRingGrad)"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${(completionRate / 100) * 351.8} 351.8`}
                strokeDashoffset="88"
                transform="rotate(-90 70 70)"
              />
              <defs>
                <linearGradient id="bigRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
            </svg>
            <div className="big-ring-label">
              <span className="big-ring-pct">{completionRate}%</span>
              <span className="big-ring-sub">complete</span>
            </div>
          </div>
          <div className="progress-details">
            <span className="pd-item"><span style={{ color: "var(--green)" }}>●</span> {completed.length} done</span>
            <span className="pd-item"><span style={{ color: "var(--blue)" }}>●</span> {active.length} active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function KPICard({ label, value, icon, color }) {
  return (
    <div className="kpi-card">
      <div className="kpi-icon">{icon}</div>
      <div className="kpi-value" style={{ color }}>{value}</div>
      <div className="kpi-label">{label}</div>
    </div>
  );
}
