export function generateId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function getUrgencyLevel(deadline) {
  const now = Date.now();
  const diff = new Date(deadline).getTime() - now;
  const hours = diff / (1000 * 60 * 60);
  if (diff < 0) return "overdue";
  if (hours < 2) return "critical";
  if (hours < 6) return "urgent";
  if (hours < 24) return "soon";
  if (hours < 72) return "upcoming";
  return "comfortable";
}

export function getTimeLeft(deadline) {
  const now = Date.now();
  const diff = new Date(deadline).getTime() - now;
  if (diff < 0) {
    const absDiff = Math.abs(diff);
    const h = Math.floor(absDiff / (1000 * 60 * 60));
    const m = Math.floor((absDiff % (1000 * 60 * 60)) / (1000 * 60));
    if (h > 24) return `${Math.floor(h / 24)}d overdue`;
    if (h > 0) return `${h}h overdue`;
    return `${m}m overdue`;
  }
  const h = Math.floor(diff / (1000 * 60 * 60));
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (h > 48) return `${Math.floor(h / 24)}d left`;
  if (h > 0) return `${h}h ${m}m left`;
  return `${m}m left`;
}

export function formatDeadline(deadline) {
  const d = new Date(deadline);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const isTomorrow =
    d.toDateString() ===
    new Date(now.getTime() + 86400000).toDateString();

  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (isToday) return `Today, ${time}`;
  if (isTomorrow) return `Tomorrow, ${time}`;
  return d.toLocaleDateString([], { month: "short", day: "numeric" }) + `, ${time}`;
}

export function sortTasksByPriority(tasks) {
  const priorityScore = { critical: 4, high: 3, medium: 2, low: 1 };
  const urgencyScore = { overdue: 6, critical: 5, urgent: 4, soon: 3, upcoming: 2, comfortable: 1 };

  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const urgA = urgencyScore[getUrgencyLevel(a.deadline)] || 0;
    const urgB = urgencyScore[getUrgencyLevel(b.deadline)] || 0;
    const pA = priorityScore[a.priority] || 0;
    const pB = priorityScore[b.priority] || 0;
    const scoreA = urgA * 2 + pA;
    const scoreB = urgB * 2 + pB;
    return scoreB - scoreA;
  });
}

export function getCategoryIcon(category) {
  const icons = {
    academic: "📚",
    project: "💻",
    career: "🚀",
    personal: "🎯",
    health: "💪",
    finance: "💰",
    other: "📌",
  };
  return icons[category] || "📌";
}

export function getCompletionRate(tasks) {
  if (!tasks.length) return 0;
  return Math.round((tasks.filter((t) => t.completed).length / tasks.length) * 100);
}

export function getStreak(tasks) {
  // Simulate streak based on completed tasks
  const completed = tasks.filter((t) => t.completed);
  return Math.min(completed.length * 2, 14);
}

export function buildTaskContext(tasks) {
  const active = tasks.filter((t) => !t.completed);
  const lines = active.map((t) => {
    const urgency = getUrgencyLevel(t.deadline);
    const timeLeft = getTimeLeft(t.deadline);
    const subtasksDone = t.subtasks.filter((s) => s.done).length;
    const subtasksTotal = t.subtasks.length;
    return `- "${t.title}" | Priority: ${t.priority} | Urgency: ${urgency} | ${timeLeft} | Category: ${t.category} | Effort: ${t.effort}${subtasksTotal ? ` | Subtasks: ${subtasksDone}/${subtasksTotal} done` : ""}${t.notes ? ` | Notes: ${t.notes}` : ""}`;
  });
  return lines.join("\n");
}
