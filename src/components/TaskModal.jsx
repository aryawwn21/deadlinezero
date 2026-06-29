import { useState, useEffect } from "react";
import { generateId } from "../utils/helpers";

const CATEGORIES = ["academic", "project", "career", "personal", "health", "finance", "other"];
const PRIORITIES = ["critical", "high", "medium", "low"];
const EFFORTS = ["low", "medium", "high"];

export default function TaskModal({ task, onSave, onClose }) {
  const isEditing = !!task;

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(23, 59, 0, 0);
  const defaultDeadline = tomorrow.toISOString().slice(0, 16);

  const [form, setForm] = useState({
    title: task?.title || "",
    deadline: task?.deadline ? new Date(task.deadline).toISOString().slice(0, 16) : defaultDeadline,
    priority: task?.priority || "medium",
    category: task?.category || "academic",
    effort: task?.effort || "medium",
    notes: task?.notes || "",
    subtasks: task?.subtasks || [],
  });
  const [newSubtask, setNewSubtask] = useState("");
  const [errors, setErrors] = useState({});

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const addSubtask = () => {
    const text = newSubtask.trim();
    if (!text) return;
    set("subtasks", [...form.subtasks, { id: generateId(), text, done: false }]);
    setNewSubtask("");
  };

  const removeSubtask = (id) => {
    set("subtasks", form.subtasks.filter((s) => s.id !== id));
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = "Task title is required.";
    if (!form.deadline) errs.deadline = "Deadline is required.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave({
      ...form,
      deadline: new Date(form.deadline).toISOString(),
    });
  };

  const handleKey = (e) => {
    if (e.key === "Escape") onClose();
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{isEditing ? "Edit Task" : "New Task"}</h2>
          <button className="icon-btn" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="modal-body">
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Task Title *</label>
            <input
              className={`form-input ${errors.title ? "form-input--error" : ""}`}
              placeholder="e.g. Submit lab report, Deploy project..."
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              autoFocus
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          {/* Deadline */}
          <div className="form-group">
            <label className="form-label">Deadline *</label>
            <input
              type="datetime-local"
              className={`form-input ${errors.deadline ? "form-input--error" : ""}`}
              value={form.deadline}
              onChange={(e) => set("deadline", e.target.value)}
            />
            {errors.deadline && <span className="form-error">{errors.deadline}</span>}
          </div>

          {/* Priority + Category row */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Priority</label>
              <div className="seg-control">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    className={`seg-btn seg-${p} ${form.priority === p ? "seg-btn--active" : ""}`}
                    onClick={() => set("priority", p)}
                  >
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-input form-select"
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Effort</label>
              <div className="seg-control">
                {EFFORTS.map((e) => (
                  <button
                    key={e}
                    className={`seg-btn ${form.effort === e ? "seg-btn--active seg-effort" : ""}`}
                    onClick={() => set("effort", e)}
                  >
                    {e.charAt(0).toUpperCase() + e.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Subtasks */}
          <div className="form-group">
            <label className="form-label">Subtasks</label>
            <div className="subtask-input-row">
              <input
                className="form-input"
                placeholder="Add a subtask..."
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addSubtask()}
              />
              <button className="btn-add-subtask" onClick={addSubtask}>
                +
              </button>
            </div>
            {form.subtasks.length > 0 && (
              <div className="subtask-list-modal">
                {form.subtasks.map((s) => (
                  <div key={s.id} className="subtask-modal-item">
                    <span className="subtask-dot" />
                    <span className="subtask-text">{s.text}</span>
                    <button
                      className="subtask-remove"
                      onClick={() => removeSubtask(s.id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea
              className="form-input form-textarea"
              placeholder="Any extra context or reminders..."
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              rows={2}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-save" onClick={handleSave}>
            {isEditing ? "Save Changes" : "Add Task"}
          </button>
        </div>
      </div>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
