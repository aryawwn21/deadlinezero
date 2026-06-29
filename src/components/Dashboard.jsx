import { useState } from "react";
import TaskCard from "./TaskCard";
import {
  getUrgencyLevel,
  getCompletionRate,
  getTimeLeft,
} from "../utils/helpers";

const CATEGORIES = [
  { id: "all", label: "All Tasks" },
  { id: "academic", label: "Academic" },
  { id: "project", label: "Projects" },
  { id: "career", label: "Career" },
  { id: "personal", label: "Personal" },
];

export default function Dashboard({
  tasks,
  filterCategory,
  setFilterCategory,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onToggleSubtask,
  onAddTask,
}) {
  const [showCompleted, setShowCompleted] = useState(false);

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  const overdueTasks = activeTasks.filter((t) => getUrgencyLevel(t.deadline) === "overdue");
  const criticalTasks = activeTasks.filter((t) => getUrgencyLevel(t.deadline) === "critical");
  const urgentTasks = activeTasks.filter((t) => getUrgencyLevel(t.deadline) === "urgent");
  const upcomingTasks = activeTasks.filter(
    (t) => !["overdue", "critical", "urgent"].includes(getUrgencyLevel(t.deadline))
  );

  const completionRate = getCompletionRate(tasks);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dash-header">
        <div>
          <h1 className="dash-greeting">{greeting()}, Aryan 👋</h1>
          <p className="dash-subtitle">
            {activeTasks.length === 0
              ? "All clear! No pending tasks."
              : `You have ${activeTasks.length} active task${activeTasks.length > 1 ? "s" : ""}${overdueTasks.length > 0 ? ` — ${overdueTasks.length} overdue` : ""}.`}
          </p>
        </div>
        <div className="dash-completion-ring">
          <svg width="72" height="72" viewBox="0 0 72 72">
            <circle cx="36" cy="36" r="28" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
            <circle
              cx="36"
              cy="36"
              r="28"
              fill="none"
              stroke="url(#ringGrad)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={`${(completionRate / 100) * 175.9} 175.9`}
              strokeDashoffset="44"
              transform="rotate(-90 36 36)"
            />
            <defs>
              <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#a78bfa" />
              </linearGradient>
            </defs>
          </svg>
          <div className="ring-label">
            <span className="ring-pct">{completionRate}%</span>
            <span className="ring-sub">done</span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="stat-row">
        <StatCard
          label="Overdue"
          value={overdueTasks.length}
          color="var(--red)"
          icon="🔥"
        />
        <StatCard
          label="Critical"
          value={criticalTasks.length}
          color="var(--orange)"
          icon="⚡"
        />
        <StatCard
          label="Due Today"
          value={urgentTasks.length}
          color="var(--yellow)"
          icon="📅"
        />
        <StatCard
          label="Completed"
          value={completedTasks.length}
          color="var(--green)"
          icon="✅"
        />
      </div>

      {/* Category Filter */}
      <div className="category-filter">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            className={`cat-btn ${filterCategory === cat.id ? "cat-btn--active" : ""}`}
            onClick={() => setFilterCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Task Sections */}
      <div className="task-sections">
        {overdueTasks.length > 0 && (
          <TaskSection
            title="Overdue"
            badge={overdueTasks.length}
            badgeColor="red"
            tasks={overdueTasks}
            onToggleComplete={onToggleComplete}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onToggleSubtask={onToggleSubtask}
            defaultOpen
          />
        )}

        {criticalTasks.length > 0 && (
          <TaskSection
            title="Critical — Act Now"
            badge={criticalTasks.length}
            badgeColor="orange"
            tasks={criticalTasks}
            onToggleComplete={onToggleComplete}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onToggleSubtask={onToggleSubtask}
            defaultOpen
          />
        )}

        {urgentTasks.length > 0 && (
          <TaskSection
            title="Due Soon"
            badge={urgentTasks.length}
            badgeColor="yellow"
            tasks={urgentTasks}
            onToggleComplete={onToggleComplete}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onToggleSubtask={onToggleSubtask}
            defaultOpen
          />
        )}

        {upcomingTasks.length > 0 && (
          <TaskSection
            title="Upcoming"
            badge={upcomingTasks.length}
            badgeColor="blue"
            tasks={upcomingTasks}
            onToggleComplete={onToggleComplete}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onToggleSubtask={onToggleSubtask}
            defaultOpen
          />
        )}

        {activeTasks.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <h3>Nothing pending!</h3>
            <p>You're all caught up. Add a new task to stay ahead.</p>
            <button className="btn-add-task" onClick={onAddTask}>
              + Add Task
            </button>
          </div>
        )}

        {/* Completed Tasks */}
        {completedTasks.length > 0 && (
          <div className="completed-section">
            <button
              className="completed-toggle"
              onClick={() => setShowCompleted(!showCompleted)}
            >
              <ChevronIcon open={showCompleted} />
              Completed ({completedTasks.length})
            </button>
            {showCompleted && (
              <div className="task-list">
                {completedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleComplete={onToggleComplete}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                    onToggleSubtask={onToggleSubtask}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, color, icon }) {
  return (
    <div className="stat-card" style={{ "--accent": color }}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-value" style={{ color }}>{value}</div>
      <div className="stat-lbl">{label}</div>
    </div>
  );
}

function TaskSection({
  title,
  badge,
  badgeColor,
  tasks,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onToggleSubtask,
  defaultOpen = true,
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="task-section">
      <button className="section-header" onClick={() => setOpen(!open)}>
        <ChevronIcon open={open} />
        <span className="section-title">{title}</span>
        <span className={`section-badge badge-${badgeColor}`}>{badge}</span>
      </button>
      {open && (
        <div className="task-list">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={onToggleComplete}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onToggleSubtask={onToggleSubtask}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ChevronIcon({ open }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)", transition: "transform 0.2s" }}
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
