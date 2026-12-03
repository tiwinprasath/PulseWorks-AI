import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown, ArrowUpRight, Check, ChevronDown, CircleHelp, Plus, Sparkles, Target,
} from "lucide-react";
import Navbar from "./components/Navbar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import ModulePage from "./components/ModulePage.jsx";
import SystemBanner from "./components/SystemBanner.jsx";
import TaskCard from "./components/TaskCard.jsx";
import TaskForm from "./components/TaskForm.jsx";
import AuthPage from "./components/AuthPage.jsx";

const todayLabel = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
const assigneeColors = { "Jordan Davis": ["JD", "profile"], "Sam Rivera": ["SR", "sam"], "Morgan Lee": ["ML", "morgan"], "Alex Chen": ["AC", "alex"] };

function normalizeTask(task) {
  const [initials, color] = assigneeColors[task.assignee] ?? ["JD", "profile"];
  const date = task.dueDate?.slice(0, 10);
  return {
    id: task._id,
    ...task,
    dueDate: date ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(`${date}T00:00:00`)) : "",
    assignee: { name: task.assignee, initials, color },
    attachments: task.attachments ?? [],
  };
}

async function readApiResponse(response) {
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message ?? "The request couldn't be completed.");
  return body.data;
}

function StatCard({ icon: Icon, label, value, note, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon stat-icon--${tone}`}><Icon size={18} /></div>
      <div className="stat-content"><span className="stat-label">{label}</span><strong>{value}</strong><span className="stat-note">{note}</span></div>
    </article>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All tasks");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState("overview");
  const [taskLoadError, setTaskLoadError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${apiUrl}/api/users/me`, { credentials: "include" })
      .then(readApiResponse)
      .then((data) => {
        if (!active) return;
        setUser(data);
        return fetch(`${apiUrl}/api/tasks`, { credentials: "include" })
          .then(readApiResponse)
          .then((taskData) => {
            if (active) setTasks(taskData.map(normalizeTask));
          });
      })
      .catch((error) => {
        if (active) setTaskLoadError(error instanceof Error ? error.message : "Tasks couldn't be loaded.");
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });
    return () => { active = false; };
  }, []);

  const filteredTasks = useMemo(() => {
    if (activeFilter === "In progress") return tasks.filter((task) => !task.completed);
    if (activeFilter === "Completed") return tasks.filter((task) => task.completed);
    return tasks;
  }, [activeFilter, tasks]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const completionRate = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
  const toggleTask = async (id) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    try {
      const updated = await fetch(`${apiUrl}/api/tasks/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed }),
      }).then(readApiResponse);
      setTasks((current) => current.map((item) => item.id === id ? normalizeTask(updated) : item));
    } catch (error) {
      setTaskLoadError(error instanceof Error ? error.message : "The task couldn't be updated.");
    }
  };
  const navigatePage = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  const createTask = async ({ attachmentFiles, ...values }) => {
    let attachments = [];
    if (attachmentFiles.length) {
      const uploadForm = new FormData();
      attachmentFiles.forEach((file) => uploadForm.append("attachments", file));
      attachments = await fetch(`${apiUrl}/api/tasks/attachments`, {
        method: "POST",
        credentials: "include",
        body: uploadForm,
      }).then(readApiResponse);
    }

    const task = await fetch(`${apiUrl}/api/tasks`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, attachments }),
    }).then(readApiResponse);
    setTasks((current) => [normalizeTask(task), ...current]);
    setTaskLoadError("");
  };

  const logout = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/users/logout`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("You couldn't be signed out. Please try again.");
      setUser(null);
      setTasks([]);
    } catch (error) {
      setTaskLoadError(error instanceof Error ? error.message : "You couldn't be signed out.");
    }
  };

  if (authChecking) return <main className="auth-loading" aria-live="polite">Loading your workspace...</main>;
  if (!user) return <AuthPage onAuthenticated={(authenticatedUser) => {
    setUser(authenticatedUser);
    setTaskLoadError("");
    fetch(`${apiUrl}/api/tasks`, { credentials: "include" })
      .then(readApiResponse)
      .then((data) => setTasks(data.map(normalizeTask)))
      .catch((error) => setTaskLoadError(error instanceof Error ? error.message : "Tasks couldn't be loaded."));
  }} />;

  return (
    <div className="app-shell">
      <Navbar
        onMenuClick={() => setSidebarOpen(true)}
        onHome={() => navigatePage("overview")}
        activePage={activePage}
        onNavigate={navigatePage}
        user={user}
        onLogout={logout}
      />
      <SystemBanner />
      <div className="workspace">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} activePage={activePage} onNavigate={navigatePage} />
        <main className="main-content" id="overview">
          {activePage === "overview" ? (
            <div className="dashboard-grid">
            <section className="dashboard-primary">
              <div className="welcome-row">
                <div>
                  <div className="eyebrow date-eyebrow">{todayLabel}</div>
                  <h1>Good morning, {user.name.split(/\s+/)[0]} <span className="wave">✦</span></h1>
                  <p className="welcome-subtitle">Here’s what’s happening with your team today.</p>
                </div>
                <button className="button button--primary create-button" onClick={() => setShowForm(true)}><Plus size={17} /> New task</button>
              </div>

              <div className="stats-grid">
                <StatCard
                  icon={Target}
                  label="Tasks completed"
                  value={`${completedCount} / ${tasks.length}`}
                  note={tasks.length ? `${completionRate}% of tasks complete` : "Add your first task to get started"}
                  tone="violet"
                />
              </div>

              <section className="tasks-section">
                <div className="section-heading">
                  <div><h2>Your tasks <span className="task-count">{tasks.filter((task) => !task.completed).length}</span></h2><p>Stay on top of what matters most.</p></div>
                  <button className="text-button" onClick={() => navigatePage("my-tasks")}>View all <ArrowUpRight size={14} /></button>
                </div>
                <div className="task-toolbar">
                  <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
                    {["All tasks", "In progress", "Completed"].map((filter) => (
                      <button key={filter} role="tab" aria-selected={activeFilter === filter} className={activeFilter === filter ? "filter-tab filter-tab--active" : "filter-tab"} onClick={() => setActiveFilter(filter)}>{filter}</button>
                    ))}
                  </div>
                  <button className="sort-button"><ArrowDown size={14} /> Due date <ChevronDown size={13} /></button>
                </div>
                <div className="task-list">
                  {taskLoadError && <p className="submit-error" role="alert">{taskLoadError}</p>}
                  {filteredTasks.length ? filteredTasks.map((task) => <TaskCard task={task} onToggle={toggleTask} key={task.id} />) : (
                    <div className="empty-tasks"><span className="empty-check"><Check size={18} /></span><strong>Nothing here just yet</strong><span>{activeFilter === "Completed" ? "Complete a task and it will show up here." : "Create a task to get your team moving."}</span></div>
                  )}
                </div>
                <button className="add-task-inline" onClick={() => setShowForm(true)}><Plus size={16} /> Add a task</button>
              </section>
            </section>

            <aside className="dashboard-aside">
              <section className="ai-card">
                <div className="ai-card-top"><span className="ai-orb"><Sparkles size={16} /></span><span className="ai-label">PULSE AI</span><span className="ai-live"><i /> READY</span></div>
                <h2>Your work, <span>in sync.</span></h2>
                <p>Ask anything about your projects, tasks, and team documents.</p>
                <button className="ai-prompt">What should I focus on today? <ArrowUpRight size={15} /></button>
                <div className="ai-suggestion"><span>✦</span> Your project insights will appear here.</div>
              </section>

              <section className="progress-card">
                <div className="aside-heading"><h2>Weekly progress</h2><button className="icon-button" aria-label="More progress options">···</button></div>
                <div className="progress-summary"><strong>{completionRate}%</strong><span>{completedCount} of {tasks.length} complete</span></div>
                <div className="progress-track"><span style={{ width: `${completionRate}%` }} /></div>
                <div className="progress-labels"><span>0%</span><span>Task completion</span><span>100%</span></div>
                <div className="progress-footer">
                  <span className="progress-check"><Check size={12} /></span>
                  <span>{tasks.length ? "Progress updates as you complete tasks" : "Add tasks to start tracking progress"}</span>
                </div>
              </section>

              <section className="activity-card">
                <div className="aside-heading"><h2>Team activity</h2><button className="text-button">See all <ArrowUpRight size={13} /></button></div>
                <div className="activity-empty">Team activity will appear here as work gets underway.</div>
              </section>

              <div className="aside-help"><CircleHelp size={14} /> Need help getting started? <button>Take a tour <ArrowUpRight size={12} /></button></div>
            </aside>
          </div>
          ) : (
            <ModulePage
              page={activePage}
              tasks={tasks}
              onToggleTask={toggleTask}
              onCreateTask={() => setShowForm(true)}
              onNavigate={navigatePage}
            />
          )}
          <footer className="page-footer"><span>© 2025 PulseWorks AI</span><span>Built for teams that do great work <span className="footer-heart">♥</span></span></footer>
        </main>
      </div>
      {showForm && <TaskForm onClose={() => setShowForm(false)} onCreate={createTask} />}
    </div>
  );
}
