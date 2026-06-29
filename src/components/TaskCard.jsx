import { useState } from "react";
import {
  getUrgencyLevel,
  getTimeLeft,
  formatDeadline,
  getCategoryIcon,
} from "../utils/helpers";

const URGENCY_CONFIG = {
  overdue: { label: "OVERDUE", cls: "urgency-overdue" },
  critical: { label: "CRITICAL", cls: "urgency-critical" },
  urgent: { label: "DUE SOON", cls: "urgency-urgent" },
  soon: { label: "TODAY", cls: "urgency-soon" },
  upcoming: { label: "UPCOMING", cls: "urgency-upcoming" },
  comfortable: { label: "AHEAD", cls: "urgency-comfortable" },
};

const PRIORITY_CONFIG = {
  critical: { label: "Critical", cls: "priority-critical" },
  high: { label: "High", cls: "priority-high" },
  medium: { label: "Medium", cls: "priority-medium" },
  low: { label: "Low", cls: "priority-low" },
};

export default function TaskCard({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
  onToggleSubtask,
}) {
  const [expanded, setExpanded] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const urgency = getUrgencyLevel(task.deadline);
  const urgencyConf = URGENCY_CONFIG[urgency] || URGENCY_CONFIG.comfortable;
  const priorityConf = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
  const timeLeft = getTimeLeft(task.deadline);
  const deadline = formatDeadline(task.deadline);
  const catIcon = getCategoryIcon(task.category);

  const subtasksDone = task.subtasks.filter((s) => s.done).length;
  const subtasksTotal = task.subtasks.length;
  const subtaskPct = subtasksTotal > 0 ? (subtasksDone / subtasksTotal) * 100 : 0;

  return (
    <div
      className={`task-card ${task.completed ? "task-card--done" : ""} task-card--${urgency}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Left accent bar */}
      <div className={`task-accent task-accent--${urgency}`} />

      <div className="task-inner">
        {/* Top row */}
        <div className="task-top">
          {/* Checkbox */}
          <button
            className={`task-check ${task.completed ? "task-check--done" : ""}`}
            onClick={() => onToggleComplete(task.id)}
            title={task.completed ? "Mark incomplete" : "Mark complete"}
          >
            {task.completed && <CheckIcon />}
          </button>

          {/* Title & meta */}
          <div className="task-body" onClick={() => setExpanded(!expanded)}>
            <div className="task-title-row">
              <span className="task-cat-icon">{catIcon}</span>
              <span className={`task-title ${task.completed ? "task-title--done" : ""}`}>
                {task.title}
              </span>
            </div>
            <div className="task-meta">
              <span className={`urgency-badge ${urgencyConf.cls}`}>{urgencyConf.label}</span>
              <span className="task-deadline">📅 {deadline}</span>
              <span className={`task-timeleft timeleft--${urgency}`}>{timeLeft}</span>
              <span className={`priority-dot ${priorityConf.cls}`} title={`${priorityConf.label} priority`} />
            </div>
          </div>

          {/* Actions */}
          <div className={`task-actions ${showActions ? "task-actions--visible" : ""}`}>
            <button className="action-btn" onClick={() => onEdit(task)} title="Edit">
              <EditIcon />
            </button>
            <button className="action-btn action-btn--danger" onClick={() => onDelete(task.id)} title="Delete">
              <TrashIcon />
            </button>
            {task.subtasks.length > 0 && (
              <button className="action-btn" onClick={() => setExpanded(!expanded)} title="Toggle subtasks">
                <ChevronIcon open={expanded} />
              </button>
            )}
          </div>
        </div>

        {/* Subtask progress bar */}
        {subtasksTotal > 0 && (
          <div className="subtask-progress">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${subtaskPct}%` }}
              />
            </div>
            <span className="progress-label">
              {subtasksDone}/{subtasksTotal} subtasks
            </span>
          </div>
        )}

        {/* Expanded: subtasks & notes */}
        {expanded && (
          <div className="task-expanded">
            {task.subtasks.length > 0 && (
              <div className="subtask-list">
                {task.subtasks.map((s) => (
                  <div key={s.id} className="subtask-item">
                    <button
                      className={`subtask-check ${s.done ? "subtask-check--done" : ""}`}
                      onClick={() => onToggleSubtask(task.id, s.id)}
                    >
                      {s.done && <CheckIcon size={10} />}
                    </button>
                    <span className={s.done ? "subtask-text--done" : ""}>{s.text}</span>
                  </div>
                ))}
              </div>
            )}
            {task.notes && (
              <div className="task-notes">
                <span className="notes-icon">💬</span>
                <span>{task.notes}</span>
              </div>
            )}
            {task.effort && (
              <div className="task-effort">
                Effort: <span className={`effort-badge effort-${task.effort}`}>{task.effort}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function CheckIcon({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

function ChevronIcon({ open }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      style={{ transform: open ? "rotate(180deg)" : "rotate(0)", transition: "0.2s" }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
