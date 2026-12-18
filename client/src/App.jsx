
import { useEffect, useState } from "react";
import SprintsPage from "./pages/SprintsPage.jsx";
import {
  BrowserRouter, Routes, Route, Navigate, Link, NavLink, Outlet, useOutletContext
} from "react-router-dom";

import {
  login, getCurrentUser, logout, getIssues, getMembers,
  createIssue, updateIssue, deleteIssue, getIssueActivity,
  getIssueComments, createIssueComment, getNotifications, markNotificationRead, markAllNotificationsRead
} from "./services/api.js";

const STATUSES = ["Open", "In Progress", "Review", "Resolved", "Closed"];
const PRIORITIES = ["Critical", "High", "Medium", "Low"];

function LoginPage({ onLogin }) {
  const [form, setForm] = useState({
    workspaceSlug: "issuedesk-demo",
    email: "admin@issuedesk.demo",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(form);
      const result = await getCurrentUser();
      onLogin(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={submit}>
        <div className="brand-mark">I</div>
        <h1>Welcome to IssueDesk</h1>
        <p>Sign in to manage your team's work.</p>
        <label>Workspace slug</label>
        <input value={form.workspaceSlug} onChange={e => setForm({ ...form, workspaceSlug: e.target.value })} required />
        <label>Email</label>
        <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        <label>Password</label>
        <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
        {error && <p className="error-message">{error}</p>}
        <button className="primary-button full-button" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}

function AppIcon({ name, size = 18 }) {
  const icons = {
    overview: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="11" width="7" height="10" rx="1.5" /><rect x="3" y="14" width="8" height="7" rx="1.5" /></>,
    issues: <><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3 6h.01M3 12h.01M3 18h.01" strokeWidth="3" /></>,
    board: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M15 3v18" /></>,
    sprint: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    total: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
    open: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    progress: <><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 9 9" /></>,
    completed: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
    priority: <><path d="M5 21V4" /><path d="M5 4c5-4 9 4 14 0v11c-5 4-9-4-14 0" /></>,
    overdue: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5M12 16h.01" /></>,
    inbox: <><path d="M4 4h16l2 11v5H2v-5L4 4Z" /><path d="M2 14h6l2 3h4l2-3h6" /></>,
    issue: <><path d="M8 3h8l4 4v14H4V3h4Z" /><path d="M8 11h8M8 15h8M16 3v4h4" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    chevron: <path d="m7 10 5 5 5-5" />,
    arrowRight: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>
  };

  return (
    <svg
      className="app-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {icons[name] || icons.issue}
    </svg>
  );
}
function AppLayout({ user, onLogout }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [theme, setTheme] = useState(
    () => localStorage.getItem("issuedesk-theme") || "light"
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("issuedesk-theme", theme);
  }, [theme]);

  async function refreshNotifications() {
    setNotificationLoading(true);
    setNotificationError("");

    try {
      const result = await getNotifications();
      setNotifications(result.notifications || []);
      setUnreadCount(result.unreadCount || 0);
    } catch (error) {
      setNotificationError(error.message);
    } finally {
      setNotificationLoading(false);
    }
  }

  useEffect(() => {
    refreshNotifications();
  }, []);

  async function toggleNotifications() {
    const nextOpen = !notificationOpen;
    setNotificationOpen(nextOpen);

    if (nextOpen) {
      await refreshNotifications();
    }
  }

  async function handleMarkRead(notificationId) {
    try {
      await markNotificationRead(notificationId);
      setNotifications((current) =>
        current.map((item) =>
          item._id === notificationId
            ? { ...item, readAt: new Date().toISOString() }
            : item
        )
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      setNotificationError(error.message);
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsRead();
      const readAt = new Date().toISOString();

      setNotifications((current) =>
        current.map((item) => ({ ...item, readAt }))
      );
      setUnreadCount(0);
    } catch (error) {
      setNotificationError(error.message);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/">
          <span className="brand-mark">I</span>
          <span>IssueDesk</span>
        </Link>
        <p className="nav-heading">WORKSPACE</p>
        <nav aria-label="Main navigation">
          <NavLink end to="/" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><span className="nav-icon"><AppIcon name="overview" /></span><span>Overview</span></NavLink>
          <NavLink to="/issues" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><span className="nav-icon"><AppIcon name="issues" /></span><span>All issues</span></NavLink>
          <NavLink to="/board" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><span className="nav-icon"><AppIcon name="board" /></span><span>Kanban board</span></NavLink>
          <NavLink to="/sprints" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><span className="nav-icon"><AppIcon name="sprint" /></span><span>Sprints</span></NavLink>
        </nav>
        <div className="sidebar-bottom">
          <span className="muted">IssueDesk | Workspace</span>
          <button className="logout-button" onClick={onLogout}>Sign out</button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <span className="workspace-label">Personal workspace</span>

          <div className="topbar-actions">
            <button
  type="button"
  className={`theme-toggle ${theme === "dark" ? "is-dark" : ""}`}
  onClick={() => setTheme(current => current === "light" ? "dark" : "light")}
  aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
  title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
>
  <span className="theme-switch-track" aria-hidden="true">
    <span className="theme-switch-sun"><AppIcon name="sun" size={14} /></span>
    <span className="theme-switch-moon"><AppIcon name="moon" size={14} /></span>
    <span className="theme-switch-thumb"></span>
  </span>
  <span className="theme-toggle-label">{theme === "light" ? "Light" : "Dark"}</span>
</button>
            <div className="notification-container">
              <button
                type="button"
                className="notification-bell"
                aria-label={`Notifications, ${unreadCount} unread`}
                aria-expanded={notificationOpen}
                onClick={toggleNotifications}
              >
                <AppIcon name="bell" size={20} />
                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <section className="notification-dropdown" aria-label="Notifications">
                  <div className="notification-heading">
                    <div>
                      <h2>Notifications</h2>
                      <span>{unreadCount} unread</span>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="notification-mark-all"
                        onClick={handleMarkAllRead}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  {notificationError && (
                    <p className="notification-error">{notificationError}</p>
                  )}

                  {notificationLoading ? (
                    <p className="notification-empty">Loading notifications...</p>
                  ) : notifications.length === 0 ? (
                    <p className="notification-empty">You're all caught up.</p>
                  ) : (
                    <div className="notification-list">
                      {notifications.map((notification) => (
                        <article
                          key={notification._id}
                          className={`notification-item ${notification.readAt ? "" : "unread"}`}
                        >
                          <div className="notification-item-content">
                            <p>{notification.message}</p>
                            <span>
                              {new Date(notification.createdAt).toLocaleString()}
                            </span>
                          </div>
                          {!notification.readAt && (
                            <button
                              type="button"
                              className="notification-read-button"
                              aria-label="Mark notification as read"
                              onClick={() => handleMarkRead(notification._id)}
                            >
                              Mark read
                            </button>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>

            <div className="profile-chip">
              <span className="profile-avatar">{user?.name?.[0] || "U"}</span>
              {user?.name}
            </div>
          </div>
        </header>
        <Outlet context={{ user }} />
      </main>
    </div>
  );
}
function useIssueData() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    try {
      const result = await getIssues();
      setIssues(result.issues || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);
  return { issues, loading, error, refresh };
}

function Stats({ issues }) {
  const now = new Date();

  const stats = [
    { label: "Total issues", value: issues.length, hint: "All tracked work", icon: "total", color: "violet" },
    { label: "Open", value: issues.filter(i => i.status === "Open").length, hint: "Waiting to start", icon: "open", color: "blue" },
    { label: "In progress", value: issues.filter(i => i.status === "In Progress").length, hint: "Currently being worked on", icon: "progress", color: "orange" },
    { label: "Completed", value: issues.filter(i => ["Resolved", "Closed"].includes(i.status)).length, hint: "Resolved or closed", icon: "completed", color: "green" },
    { label: "High priority", value: issues.filter(i => i.priority === "High").length, hint: "Needs close attention", icon: "priority", color: "red" },
    { label: "Overdue", value: issues.filter(i =>
      i.dueDate &&
      new Date(i.dueDate) < now &&
      !["Resolved", "Closed"].includes(i.status)
    ).length, hint: "Past due and still active", icon: "overdue", color: "pink" }
  ];

  return (
    <div className="dashboard-stats">
      {stats.map(item => (
        <article className={`dashboard-stat ${item.color}`} key={item.label}>
          <div className="dashboard-stat-top">
            <span>{item.label}</span>
            <span className="dashboard-stat-icon"><AppIcon name={item.icon} size={20} /></span>
          </div>
          <strong>{item.value}</strong>
          <small>{item.hint}</small>
        </article>
      ))}
    </div>
  );
}


function IssueTable({ issues, members = [], onDelete, onEdit, onActivity, isAdmin = false }) {
  if (!issues.length) {
    return <div className="empty-state"><h3>No issues found</h3><p>Try changing your filters or create an issue.</p></div>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Issue</th><th>Priority</th><th>Story points</th><th>Status</th>
            <th>Assignee</th><th>Due date</th><th>Created</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {issues.map(issue => {
            const overdue = issue.dueDate &&
              new Date(issue.dueDate) < new Date() &&
              !["Resolved", "Closed"].includes(issue.status);

            return (
              <tr key={issue._id || issue.id}>
                <td>
                  <strong>{issue.title}</strong>
                  <small className="issue-number">ISSUE-{issue.issueNumber}</small>
                </td>
                <td><span className={`priority ${issue.priority?.toLowerCase()}`}>{issue.priority}</span></td>
                <td>{(issue.storyPoints ?? 0) === 0 ? "Unestimated" : issue.storyPoints}</td>
                <td><span className={`status ${issue.status?.toLowerCase().replace(" ", "-")}`}>{issue.status}</span></td>
                <td>{issue.assigneeName || members.find(member => String(member._id) === String(issue.assigneeId))?.name || "Unassigned"}</td>
                <td>
                  {issue.dueDate
                    ? <span className={overdue ? "overdue-label" : ""}>
                        {new Date(issue.dueDate).toLocaleDateString()}
                        {overdue ? " - Overdue" : ""}
                      </span>
                    : "—"}
                </td>
                <td>{new Date(issue.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="table-actions">
                    <button className="text-button" onClick={() => onEdit(issue)}>Edit</button>
                    {onActivity && <button className="text-button" onClick={() => onActivity(issue)}>Activity</button>}
                    {isAdmin && <button className="text-button danger-text" onClick={() => onDelete(issue._id || issue.id)}>Delete</button>}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function IssueCharts({ issues }) {
  const statuses = ["Open", "In Progress", "Review", "Resolved", "Closed"];
  const priorities = ["Low", "Medium", "High", "Critical"];

  const statusCounts = statuses.map(status => ({
    label: status,
    count: issues.filter(issue => issue.status === status).length
  }));

  const priorityCounts = priorities.map(priority => ({
    label: priority,
    count: issues.filter(issue => issue.priority === priority).length
  }));

  const maxStatus = Math.max(1, ...statusCounts.map(item => item.count));
  const maxPriority = Math.max(1, ...priorityCounts.map(item => item.count));

  function renderBars(items, max, type) {
    return items.map(item => (
      <div className="dashboard-chart-row" key={item.label}>
        <div className="dashboard-chart-label">
          <span>{item.label}</span>
          <strong>{item.count}</strong>
        </div>
        <div className="dashboard-chart-track">
          <div
            className={`dashboard-chart-bar ${type} ${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            style={{ width: `${(item.count / max) * 100}%` }}
          />
        </div>
      </div>
    ));
  }

  return (
    <div className="dashboard-chart-grid">
      <article className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <span className="dashboard-kicker">WORKFLOW</span>
            <h2>Issues by status</h2>
          </div>
          <span className="dashboard-total">{issues.length} total</span>
        </div>
        {renderBars(statusCounts, maxStatus, "status")}
      </article>

      <article className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <span className="dashboard-kicker">PRIORITIZATION</span>
            <h2>Issues by priority</h2>
          </div>
          <span className="dashboard-total">{issues.length} total</span>
        </div>
        {renderBars(priorityCounts, maxPriority, "priority")}
      </article>
    </div>
  );
}

function OverviewPage() {
  const { issues, loading, error } = useIssueData();
  const [members, setMembers] = useState([]);

  useEffect(() => {
    getMembers()
      .then(result => setMembers(result.members || []))
      .catch(err => console.error("Could not load workspace members:", err));
  }, []);

  const recent = [...issues]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const workload = members.map(member => {
    const assigned = issues.filter(issue =>
      String(issue.assigneeId) === String(member._id)
    );
    const completed = assigned.filter(issue =>
      ["Resolved", "Closed"].includes(issue.status)
    ).length;

    return {
      ...member,
      total: assigned.length,
      completed,
      active: assigned.length - completed
    };
  }).sort((a, b) => b.total - a.total).slice(0, 5);

  return (
    <section className="page-content dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <span className="dashboard-kicker">WORKSPACE OVERVIEW</span>
          <h1>Your workspace at a glance</h1>
          <p>Track progress, understand priorities and keep your team moving.</p>
        </div>
        <Link className="primary-button dashboard-create" to="/issues">
          <span>+</span> Create issue
        </Link>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="dashboard-section-title">
        <div>
          <h2>Workspace performance</h2>
          <p>Live snapshot of workload, delivery and priorities</p>
        </div>
      </div>

      {loading ? (
        <div className="dashboard-loading">Loading workspace metrics...</div>
      ) : (
        <>
          <Stats issues={issues} />
          <IssueCharts issues={issues} />

          <div className="dashboard-lower-grid">
            <article className="dashboard-panel dashboard-recent">
              <div className="dashboard-panel-heading">
                <div>
                  <span className="dashboard-kicker">LATEST WORK</span>
                  <h2>Recently created issues</h2>
                </div>
                <Link to="/issues" className="subtle-link">View all <AppIcon name="arrowRight" size={14} /></Link>
              </div>

              {recent.length === 0 ? (
                <div className="dashboard-empty">
                  <AppIcon name="inbox" size={28} />
                  <h3>No issues yet</h3>
                  <p>Create your first issue to get work moving.</p>
                </div>
              ) : (
                <div className="dashboard-recent-list">
                  {recent.map(issue => (
                    <div className="dashboard-recent-item" key={issue._id || issue.id}>
                      <div className="dashboard-recent-icon"><AppIcon name="issue" size={18} /></div>
                      <div className="dashboard-recent-info">
                        <strong>{issue.title}</strong>
                        <span>ISSUE-{issue.issueNumber} � {issue.assigneeName || "Unassigned"}</span>
                      </div>
                      <div className="dashboard-recent-meta">
                        <span className={`status ${issue.status?.toLowerCase().replace(" ", "-")}`}>
                          {issue.status}
                        </span>
                        <small>{issue.priority}</small>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>

            <article className="dashboard-panel dashboard-workload">
              <div className="dashboard-panel-heading">
                <div>
                  <span className="dashboard-kicker">TEAM</span>
                  <h2>Team workload</h2>
                </div>
                <span className="dashboard-total">{members.length} members</span>
              </div>

              {workload.length === 0 ? (
                <div className="dashboard-empty">
                  <AppIcon name="users" size={28} />
                  <h3>No team workload yet</h3>
                  <p>Assigned issues will appear here.</p>
                </div>
              ) : (
                workload.map(member => (
                  <div className="dashboard-member" key={member._id}>
                    <div className="dashboard-member-top">
                      <div className="dashboard-avatar">
                        {(member.name || "?").charAt(0).toUpperCase()}
                      </div>
                      <div className="dashboard-member-name">
                        <strong>{member.name}</strong>
                        <small>{member.total} assigned � {member.active} active</small>
                      </div>
                      <span className="dashboard-member-completed">{member.completed} done</span>
                    </div>
                    <div className="dashboard-member-track">
                      <div
                        style={{
                          width: `${member.total ? (member.completed / member.total) * 100 : 0}%`
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </article>
          </div>
        </>
      )}
    </section>
  );
}


function IssueForm({ initialIssue, members, onSave, onCancel, saving, error }) {
  const [form, setForm] = useState({
    title: initialIssue?.title || "",
    description: initialIssue?.description || "",
    priority: initialIssue?.priority || "Medium",
    storyPoints: initialIssue?.storyPoints ?? 0,
    status: initialIssue?.status || "Open",
    assigneeId: initialIssue?.assigneeId || "",
    dueDate: initialIssue?.dueDate ? new Date(initialIssue.dueDate).toISOString().slice(0, 10) : ""
  });

  function change(field, value) {
    setForm(current => ({ ...current, [field]: value }));
  }

  function submit(e) {
    e.preventDefault();
    onSave({
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      storyPoints: Number(form.storyPoints),
      ...(initialIssue ? { status: form.status } : {}),
      assigneeId: form.assigneeId || null,
      dueDate: form.dueDate ? new Date(`${form.dueDate}T12:00:00`).toISOString() : null
    });
  }

  return (
    <form className="issue-form" onSubmit={submit}>
      <h2>{initialIssue ? `Edit ISSUE-${initialIssue.issueNumber}` : "Create a new issue"}</h2>

      <label>Title</label>
      <input maxLength="200" required value={form.title} onChange={e => change("title", e.target.value)} placeholder="What needs to be done?" />

      <label>Description</label>
      <textarea rows="3" maxLength="10000" value={form.description} onChange={e => change("description", e.target.value)} placeholder="Add more details..." />

      <div className="form-grid">
        <div>
          <label>Priority</label>
          <select value={form.priority} onChange={e => change("priority", e.target.value)}>
            {PRIORITIES.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>

        <div>
          <label>Story points</label>
          <select
            value={form.storyPoints}
            onChange={e => change("storyPoints", e.target.value)}
          >
            <option value="0">Unestimated</option>
            {[1, 2, 3, 5, 8, 13].map(points => (
              <option key={points} value={points}>{points}</option>
            ))}
          </select>
        </div>

        {initialIssue && (
          <div>
            <label>Status</label>
            <select value={form.status} onChange={e => change("status", e.target.value)}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        )}

        <div>
          <label>Assignee</label>
          <select value={form.assigneeId} onChange={e => change("assigneeId", e.target.value)}>
            <option value="">Unassigned</option>
            {members.map(member => (
              <option key={member._id} value={member._id}>
                {member.name} ({member.role})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Due date</label>
          <input type="date" value={form.dueDate} onChange={e => change("dueDate", e.target.value)} />
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
        <button disabled={saving} className="primary-button">
          {saving ? "Saving..." : initialIssue ? "Save changes" : "Create issue"}
        </button>
      </div>
    </form>
  );
}

function IssuesPage() {
  const { user } = useOutletContext();
  const { issues, loading, error, refresh } = useIssueData();
  const [members, setMembers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    priority: "",
    assigneeId: "",
    due: "",
    sortBy: "updatedAt",
    order: "desc"
  });
  const [activityIssue, setActivityIssue] = useState(null);
  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  const [comments, setComments] = useState([]);
  const [commentDraft, setCommentDraft] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [activeDrawerTab, setActiveDrawerTab] = useState("activity");

  useEffect(() => {
    getMembers()
      .then(result => setMembers(result.members || []))
      .catch(err => setMessage(`Could not load workspace members: ${err.message}`));
  }, []);

  async function saveIssue(data) {
    setSaving(true);
    setMessage("");
    try {
      if (editing) {
        await updateIssue(editing._id || editing.id, data);
      } else {
        await createIssue(data);
      }
      setShowForm(false);
      setEditing(null);
      await refresh();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this issue?")) return;
    try {
      await deleteIssue(id);
      await refresh();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function openActivity(issue) {
    setActivityIssue(issue);
    setActivities([]);
    setComments([]);
    setActivityError("");
    setCommentError("");
    setCommentDraft("");
    setActivityLoading(true);
    setCommentsLoading(true);

    const issueId = issue._id || issue.id;

    try {
      const result = await getIssueActivity(issueId);
      setActivities(result.activities || []);
    } catch (err) {
      setActivityError(err.message);
    } finally {
      setActivityLoading(false);
    }

    try {
      const result = await getIssueComments(issueId);
      setComments(result.comments || []);
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setCommentsLoading(false);
    }
  }
  async function submitComment(event) {
    event.preventDefault();
    const body = commentDraft.trim();
    if (!body || !activityIssue || commentSubmitting) return;

    setCommentSubmitting(true);
    setCommentError("");

    try {
      const result = await createIssueComment(
        activityIssue._id || activityIssue.id,
        body
      );
      setComments(current => [...current, result.comment]);
      setCommentDraft("");
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setCommentSubmitting(false);
    }
  }
  const visibleIssues = issues
    .filter((issue) => {
      const search = filters.search.trim().toLowerCase();

      const matchesSearch =
        !search ||
        issue.title?.toLowerCase().includes(search) ||
        issue.description?.toLowerCase().includes(search) ||
        String(issue.issueNumber).includes(search) ||
        `issue-${issue.issueNumber}`.includes(search);

      const matchesStatus =
        !filters.status || issue.status === filters.status;

      const matchesPriority =
        !filters.priority || issue.priority === filters.priority;

      const matchesAssignee =
        !filters.assigneeId ||
        (filters.assigneeId === "unassigned"
          ? !issue.assigneeId
          : String(issue.assigneeId) === filters.assigneeId);

      const dueDate = issue.dueDate ? new Date(issue.dueDate) : null;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const matchesDue =
        !filters.due ||
        (filters.due === "overdue" &&
          dueDate && dueDate < today &&
          !["Resolved", "Closed"].includes(issue.status)) ||
        (filters.due === "today" &&
          dueDate && dueDate.toDateString() === today.toDateString()) ||
        (filters.due === "upcoming" &&
          dueDate && dueDate >= today);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesAssignee &&
        matchesDue
      );
    })
    .sort((a, b) => {
      const priorityOrder = ["Low", "Medium", "High", "Critical"];
      let comparison;

      if (filters.sortBy === "priority") {
        comparison =
          priorityOrder.indexOf(a.priority) -
          priorityOrder.indexOf(b.priority);
      } else {
        comparison =
          new Date(a[filters.sortBy] || 0).getTime() -
          new Date(b[filters.sortBy] || 0).getTime();
      }

      return filters.order === "asc" ? comparison : -comparison;
    });

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE</p>
          <h1>All issues</h1>
          <p className="page-description">Create, assign and manage your team's issues.</p>
        </div>
        <button className="primary-button" onClick={() => {
          setEditing(null);
          setMessage("");
          setShowForm(value => !value);
        }}>+ Create issue</button>
      </div>

      {(showForm || editing) && (
        <IssueForm
          key={editing?._id || editing?.id || "new"}
          initialIssue={editing}
          members={members}
          onSave={saveIssue}
          onCancel={() => { setShowForm(false); setEditing(null); setMessage(""); }}
          saving={saving}
          error={message}
        />
      )}

      {message && !showForm && !editing && <p className="error-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <div className="filter-bar advanced-filter-bar">
        <input
          type="search"
          placeholder="Search by issue ID, title or description..."
          aria-label="Search issues"
          value={filters.search}
          onChange={e => setFilters({ ...filters, search: e.target.value })}
        />

        <select aria-label="Filter by status" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>

        <select aria-label="Filter by priority" value={filters.priority} onChange={e => setFilters({ ...filters, priority: e.target.value })}>
          <option value="">All priorities</option>
          {PRIORITIES.map(p => <option key={p}>{p}</option>)}
        </select>

        <select aria-label="Filter by assignee" value={filters.assigneeId} onChange={e => setFilters({ ...filters, assigneeId: e.target.value })}>
          <option value="">All assignees</option>
          <option value="unassigned">Unassigned</option>
          {members.map(member => (
            <option key={member._id || member.id} value={member._id || member.id}>
              {member.name}
            </option>
          ))}
        </select>

        <select aria-label="Filter by due date" value={filters.due} onChange={e => setFilters({ ...filters, due: e.target.value })}>
          <option value="">All due dates</option>
          <option value="overdue">Overdue</option>
          <option value="today">Due today</option>
          <option value="upcoming">Upcoming</option>
        </select>

        <select aria-label="Sort issues" value={filters.sortBy} onChange={e => setFilters({ ...filters, sortBy: e.target.value })}>
          <option value="updatedAt">Recently updated</option>
          <option value="createdAt">Created date</option>
          <option value="dueDate">Due date</option>
          <option value="priority">Priority</option>
        </select>

        <select aria-label="Sort direction" value={filters.order} onChange={e => setFilters({ ...filters, order: e.target.value })}>
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>

        <button
          className="secondary-button"
          onClick={() => setFilters({
            search: "",
            status: "",
            priority: "",
            assigneeId: "",
            due: "",
            sortBy: "updatedAt",
            order: "desc"
          })}
        >
          Clear filters
        </button>
      </div>

      <div className="section-heading">
        <div><h2>Issues <span className="count">{visibleIssues.length}</span></h2><p>All issues in this workspace</p></div>
      </div>

      {loading
        ? <p>Loading issues...</p>
        : <IssueTable
            issues={visibleIssues}
            members={members}
            onDelete={remove}
        isAdmin={user?.role === "admin"}
            onEdit={issue => {
              setShowForm(false);
              setEditing(issue);
              setMessage("");
            }}
            onActivity={openActivity}
          />}

      {activityIssue && (
        <div className="activity-overlay" onClick={() => setActivityIssue(null)}>
          <section
            className="activity-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-title"
            onClick={event => event.stopPropagation()}
          >
            <div className="activity-header">
              <div>
                <p className="eyebrow">ISSUE HISTORY</p>
                <h2 id="activity-title">Activity | ISSUE-{activityIssue.issueNumber}</h2>
                <p>{activityIssue.title}</p>
              </div>
              <button className="secondary-button" onClick={() => setActivityIssue(null)}>Close</button>
            </div>

            <div className="drawer-tabs" role="tablist" aria-label="Issue details">
              <button
                type="button"
                role="tab"
                aria-selected={activeDrawerTab === "activity"}
                className={`drawer-tab ${activeDrawerTab === "activity" ? "active" : ""}`}
                onClick={() => setActiveDrawerTab("activity")}
              >
                Activity
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeDrawerTab === "comments"}
                className={`drawer-tab ${activeDrawerTab === "comments" ? "active" : ""}`}
                onClick={() => setActiveDrawerTab("comments")}
              >
                Comments <span className="count">{comments.length}</span>
              </button>
            </div>

            {activeDrawerTab === "activity" && (
              <>
                {activityLoading && <p>Loading activity...</p>}
                {activityError && <p className="error-message">{activityError}</p>}
                {!activityLoading && !activityError && activities.length === 0 && (
                  <p className="empty-state">No activity recorded for this issue yet.</p>
                )}

                <div className="activity-list">
                  {activities.map(activity => (
                    <article className="activity-item" key={activity._id}>
                      <div className="activity-dot" />
                      <div>
                        <strong>
                          {(activity.action || "Activity")
                            .replace("issue.", "")
                            .replace("comment.added", "Comment Added")
                            .replaceAll("_", " ")}
                        </strong>
                        <p>By {activity.actorId?.name || "Unknown user"}</p>
                        {activity.changes?.map((change, index) => (
                          <p className="activity-change" key={`${change.field}-${index}`}>
                            <strong>{({
                              status: "Status",
                              priority: "Priority",
                              storyPoints: "Story points",
                              assigneeId: "Assignee",
                              dueDate: "Due date",
                              title: "Title",
                              description: "Description"
                            })[change.field] || change.field}:</strong>{" "}
                            {change.field === "title" || change.field === "description"
                              ? "Updated"
                              : `${change.before ?? "None"} to ${change.after ?? "None"}`}
                          </p>
                        ))}
                        <small>{new Date(activity.createdAt).toLocaleString()}</small>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {activeDrawerTab === "comments" && (
              <div className="comments-section">
                {commentsLoading && <p>Loading comments...</p>}
                {commentError && <p className="error-message">{commentError}</p>}

                {!commentsLoading && comments.length === 0 && (
                  <p className="empty-state">No comments yet. Start the conversation.</p>
                )}

                <div className="comments-list">
                  {comments.map(comment => (
                    <article className="comment-item" key={comment._id}>
                      <div className="comment-meta">
                        <strong>{comment.authorId?.name || "Unknown user"}</strong>
                        <small>{new Date(comment.createdAt).toLocaleString()}</small>
                      </div>
                      <p>{comment.body}</p>
                    </article>
                  ))}
                </div>

                <form className="comment-form" onSubmit={submitComment}>
                  <label htmlFor="issue-comment">Add a comment</label>
                  <textarea
                    id="issue-comment"
                    value={commentDraft}
                    onChange={event => setCommentDraft(event.target.value)}
                    placeholder="Share an update or ask a question..."
                    maxLength={5000}
                    rows={4}
                    required
                  />
                  <div className="comment-form-footer">
                    <small>{commentDraft.length}/5000</small>
                    <button
                      className="primary-button"
                      type="submit"
                      disabled={!commentDraft.trim() || commentSubmitting}
                    >
                      {commentSubmitting ? "Posting..." : "Post comment"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}

function BoardStatusMenu({ issue, onChange }) {
  const [open, setOpen] = useState(false);
  const statuses = ["Open", "In Progress", "Review", "Resolved", "Closed"];

  return (
    <div className="board-status-menu">
      <button
        type="button"
        className={`board-status-current ${issue.status.toLowerCase().replace(/\s+/g, "-")}`}
        onClick={() => setOpen(value => !value)}
        aria-expanded={open}
      >
        <span className="board-status-dot" />
        <span>{issue.status}</span>
        <span className="board-status-arrow"><AppIcon name="chevron" size={16} /></span>
      </button>

      {open && (
        <>
          <button
            type="button"
            className="board-status-dismiss"
            aria-label="Close status menu"
            onClick={() => setOpen(false)}
          />
          <div className="board-status-options">
            <div className="board-status-caption">CHANGE STATUS</div>
            {statuses.map(status => (
              <button
                type="button"
                key={status}
                className={`board-status-option ${status.toLowerCase().replace(/\s+/g, "-")} ${issue.status === status ? "selected" : ""}`}
                onClick={() => {
                  setOpen(false);
                  if (issue.status !== status) onChange(status);
                }}
              >
                <span className="board-status-dot" />
                <span>{status}</span>
                {issue.status === status && <span className="board-status-check">?</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
function BoardPage() {
  const { issues, loading, error, refresh } = useIssueData();

  async function moveIssue(issue, status) {
    try {
      await updateIssue(issue._id || issue.id, { status });
      await refresh();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE</p>
          <h1>Kanban board</h1>
          <p className="page-description">Track issues as they move through your workflow.</p>
        </div>
        <Link className="primary-button" to="/issues">+ New issue</Link>
      </div>
      {error && <p className="error-message">{error}</p>}
      {loading ? <p>Loading board...</p> : (
        <div className="board">
          {STATUSES.map(status => (
            <div className="board-column" key={status}>
              <div className="column-heading">
                <strong>{status}</strong>
                <span>{issues.filter(i => i.status === status).length}</span>
              </div>
              {issues.filter(i => i.status === status).map(issue => (
                <article className="board-card" key={issue._id || issue.id}>
                  <small>ISSUE-{issue.issueNumber}</small>
                  <h3>{issue.title}</h3>
                  <span className={`priority ${issue.priority?.toLowerCase()}`}>{issue.priority}</span>
                  <small className="story-points-label">Story points: {(issue.storyPoints ?? 0) === 0 ? "Unestimated" : issue.storyPoints}</small>
                  <BoardStatusMenu
                    issue={issue}
                    onChange={status => moveIssue(issue, status)}
                  />
                </article>
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then(result => setUser(result.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  async function signOut() {
    try {
      await logout();
    } finally {
      setUser(null);
    }
  }

  if (checking) return <div className="loading-screen">Loading IssueDesk...</div>;
  if (!user) return <LoginPage onLogin={setUser} />;

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout user={user} onLogout={signOut} />}>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/issues" element={<IssuesPage />} />
          <Route path="/board" element={<BoardPage />} />
          <Route path="/sprints" element={<SprintsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}


























