import { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import AIChat from "./components/AIChat";
import TaskModal from "./components/TaskModal";
import Sidebar from "./components/Sidebar";
import Analytics from "./components/Analytics";
import CalendarView from "./components/CalendarView";
import { generateId, getUrgencyLevel, sortTasksByPriority } from "./utils/helpers";

const SAMPLE_TASKS = [
  {
    id: "1",
    title: "Submit Wireless Networks Lab Report",
    deadline: new Date(Date.now() + 1.5 * 60 * 60 * 1000).toISOString(),
    priority: "critical",
    category: "academic",
    effort: "high",
    completed: false,
    subtasks: [
      { id: "s1", text: "Write NS-3 simulation results", done: true },
      { id: "s2", text: "Add AODV vs DSR comparison table", done: false },
      { id: "s3", text: "Conclusion paragraph", done: false },
    ],
    notes: "Professor wants IEEE format",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    title: "Vibe2Ship Hackathon Submission",
    deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    priority: "high",
    category: "project",
    effort: "high",
    completed: false,
    subtasks: [
      { id: "s4", text: "Deploy on Google Cloud Run", done: false },
      { id: "s5", text: "Write project description doc", done: false },
      { id: "s6", text: "Push code to GitHub", done: false },
    ],
    notes: "Deploy link must stay live during evaluation",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    title: "CareerMatrix MySQL Integration",
    deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    priority: "high",
    category: "project",
    effort: "medium",
    completed: false,
    subtasks: [
      { id: "s7", text: "Fix Affinda resume parsing endpoint", done: true },
      { id: "s8", text: "Connect JSearch API", done: false },
    ],
    notes: "",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "4",
    title: "Tabla Practice Session",
    deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    priority: "medium",
    category: "personal",
    effort: "low",
    completed: false,
    subtasks: [],
    notes: "Teentaal composition",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "5",
    title: "GSoC Meshery Proposal Follow-up",
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    priority: "medium",
    category: "career",
    effort: "medium",
    completed: true,
    subtasks: [
      { id: "s9", text: "Email mentors", done: true },
    ],
    notes: "",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export default function App() {
  const [tasks, setTasks] = useState(SAMPLE_TASKS);
  const [activeView, setActiveView] = useState("dashboard");
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filterCategory, setFilterCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState(null);
  const [calendarEvents, setCalendarEvents] = useState([]);

  // Check for upcoming deadlines every minute
  useEffect(() => {
    const check = () => {
      const urgentTasks = tasks.filter((t) => {
        if (t.completed) return false;
        const urgency = getUrgencyLevel(t.deadline);
        return urgency === "critical";
      });
      if (urgentTasks.length > 0) {
        showNotification(`⚡ "${urgentTasks[0].title}" is due very soon!`, "critical");
      }
    };
    check();
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, [tasks]);

  const showNotification = (message, type = "info") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const addTask = (taskData) => {
    const newTask = {
      ...taskData,
      id: generateId(),
      completed: false,
      createdAt: new Date().toISOString(),
      subtasks: taskData.subtasks || [],
    };
    setTasks((prev) => sortTasksByPriority([...prev, newTask]));
    showNotification("Task added and prioritized!", "success");
  };

  const updateTask = (id, updates) => {
    setTasks((prev) =>
      sortTasksByPriority(prev.map((t) => (t.id === id ? { ...t, ...updates } : t)))
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    showNotification("Task removed.", "info");
  };

  const toggleComplete = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const toggleSubtask = (taskId, subtaskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          subtasks: t.subtasks.map((s) =>
            s.id === subtaskId ? { ...s, done: !s.done } : s
          ),
        };
      })
    );
  };

  const filteredTasks = tasks
    .filter((t) => filterCategory === "all" || t.category === filterCategory)
    .filter(
      (t) =>
        !searchQuery ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const openEditTask = (task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleModalClose = () => {
    setShowTaskModal(false);
    setEditingTask(null);
  };

  const handleModalSave = (data) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
      showNotification("Task updated!", "success");
    } else {
      addTask(data);
    }
    handleModalClose();
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        tasks={tasks}
        setChatOpen={setChatOpen}
      />

      <main className={`main-content ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
        {/* Top Bar */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn collapse-btn"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              title="Toggle sidebar"
            >
              <MenuIcon />
            </button>
            <div className="search-wrap">
              <SearchIcon />
              <input
                className="search-input"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="topbar-right">
            <button
              className="btn-ai-chat"
              onClick={() => setChatOpen(true)}
            >
              <SparkleIcon />
              AI Planner
            </button>
            <button
              className="btn-add-task"
              onClick={() => setShowTaskModal(true)}
            >
              + Add Task
            </button>
          </div>
        </header>

        {/* Main Views */}
        <div className="view-container">
          {activeView === "dashboard" && (
            <Dashboard
              tasks={filteredTasks}
              filterCategory={filterCategory}
              setFilterCategory={setFilterCategory}
              onToggleComplete={toggleComplete}
              onEditTask={openEditTask}
              onDeleteTask={deleteTask}
              onToggleSubtask={toggleSubtask}
              onAddTask={() => setShowTaskModal(true)}
            />
          )}
          {activeView === "analytics" && (
            <Analytics tasks={tasks} />
          )}
          {activeView === "calendar" && (
            <CalendarView
              tasks={tasks}
              onEventsLoaded={setCalendarEvents}
            />
          )}
        </div>
      </main>

      {/* AI Chat Panel */}
      {chatOpen && (
        <AIChat
          tasks={tasks}
          calendarEvents={calendarEvents}
          onClose={() => setChatOpen(false)}
          onAddTask={addTask}
          onUpdateTask={updateTask}
        />
      )}

      {/* Task Modal */}
      {showTaskModal && (
        <TaskModal
          task={editingTask}
          onSave={handleModalSave}
          onClose={handleModalClose}
        />
      )}

      {/* Notification Toast */}
      {notification && (
        <div className={`toast toast-${notification.type}`}>
          {notification.message}
        </div>
      )}
    </div>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L9.5 9.5L2 12L9.5 14.5L12 22L14.5 14.5L22 12L14.5 9.5Z" />
    </svg>
  );
}
