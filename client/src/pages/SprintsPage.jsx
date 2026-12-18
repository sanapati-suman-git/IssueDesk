import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import SprintBurndown from "../components/SprintBurndown.jsx";
import {
  getSprints,
  getSprint,
  getIssues,
  createSprint,
  startSprint,
  completeSprint,
  cancelSprint,
  assignIssueToSprint,
  removeIssueFromSprint,
} from "../services/api.js";

function dateValue(date) {
  return new Date(date).toLocaleDateString();
}

export default function SprintsPage() {
  const { user } = useOutletContext();
  const isAdmin = user?.role === "admin";

  const [sprints, setSprints] = useState([]);
  const [selected, setSelected] = useState(null);
  const [issues, setIssues] = useState([]);
  const [backlog, setBacklog] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedIssue, setSelectedIssue] = useState("");

  const [form, setForm] = useState({
    name: "",
    goal: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  });

  const refreshSprints = useCallback(async () => {
    const result = await getSprints();
    setSprints(result.sprints || []);
  }, []);

  const refreshBacklog = useCallback(async () => {
    const result = await getIssues();
    setBacklog((result.issues || []).filter((issue) => !issue.sprintId));
  }, []);

  const refreshDetails = useCallback(async (id) => {
    const result = await getSprint(id);
    setSelected(result.sprint);
    setIssues(result.issues || []);
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      await Promise.all([refreshSprints(), refreshBacklog()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [refreshSprints, refreshBacklog]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  async function openSprint(sprint) {
    setError("");
    setMessage("");
    setSelectedIssue("");
    try {
      await refreshDetails(sprint._id);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const result = await createSprint({
        ...form,
        startDate: new Date(`${form.startDate}T00:00:00`).toISOString(),
        endDate: new Date(`${form.endDate}T00:00:00`).toISOString(),
      });
      setMessage("Sprint created successfully.");
      setShowForm(false);
      setForm({
        name: "",
        goal: "",
        startDate: new Date().toISOString().slice(0, 10),
        endDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      });
      await refreshSprints();
      if (result.sprint) await openSprint(result.sprint);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function performAction(action, successMessage) {
    if (!selected) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await action(selected._id);
      await Promise.all([refreshSprints(), refreshDetails(selected._id)]);
      setMessage(successMessage);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAssign(event) {
    event.preventDefault();
    if (!selected || !selectedIssue) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await assignIssueToSprint(selected._id, selectedIssue);
      await Promise.all([
        refreshDetails(selected._id),
        refreshBacklog(),
      ]);
      setSelectedIssue("");
      setMessage("Issue assigned to sprint.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(issueId) {
    if (!selected) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await removeIssueFromSprint(selected._id, issueId);
      await Promise.all([
        refreshDetails(selected._id),
        refreshBacklog(),
      ]);
      setMessage("Issue returned to backlog.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const total = selected ? issues.length : 0;
  const completed = selected
    ? issues.filter((issue) => ["Resolved", "Closed"].includes(issue.status)).length
    : 0;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  if (loading) {
    return <div className="page-content"><p>Loading sprints...</p></div>;
  }

  return (
    <section className="page-content sprint-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE PLANNING</p>
          <h1>Sprint Management</h1>
          <p className="muted">Plan work, organize issues and track sprint progress.</p>
        </div>
        {isAdmin && !selected && (
          <button className="primary-button" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Close form" : "+ Create sprint"}
          </button>
        )}
        {selected && (
          <button className="secondary-button" onClick={() => setSelected(null)}>
            Back to sprints
          </button>
        )}
      </div>

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}

      {showForm && isAdmin && !selected && (
        <form className="issue-form sprint-form" onSubmit={handleCreate}>
          <h2>Create a sprint</h2>
          <label>Sprint name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            maxLength={100}
            required
            placeholder="e.g. Sprint 2 - Dashboard"
          />
          <label>Goal</label>
          <textarea
            value={form.goal}
            onChange={(e) => setForm({ ...form, goal: e.target.value })}
            maxLength={2000}
            rows={3}
            placeholder="What should the team achieve?"
          />
          <div className="sprint-date-grid">
            <div>
              <label>Start date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label>End date</label>
              <input
                type="date"
                min={form.startDate}
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                required
              />
            </div>
          </div>
          <button className="primary-button" disabled={saving}>
            {saving ? "Creating..." : "Create sprint"}
          </button>
        </form>
      )}

      {!selected && (
        <>
          <div className="sprint-summary-grid">
            {["Planned", "Active", "Completed", "Cancelled"].map((status) => (
              <article className="stat-card" key={status}>
                <span>{status} sprints</span>
                <strong>{sprints.filter((sprint) => sprint.status === status).length}</strong>
              </article>
            ))}
          </div>

          <div className="sprint-list">
            {sprints.length === 0 ? (
              <div className="empty-state">
                <h3>No sprints yet</h3>
                <p>Create your first sprint to organize your team's issues.</p>
              </div>
            ) : (
              sprints.map((sprint) => (
                <button
                  type="button"
                  className="sprint-card"
                  key={sprint._id}
                  onClick={() => openSprint(sprint)}
                >
                  <div className="sprint-card-heading">
                    <h3>{sprint.name}</h3>
                    <span className={`sprint-status ${sprint.status.toLowerCase()}`}>
                      {sprint.status}
                    </span>
                  </div>
                  <p>{sprint.goal || "No sprint goal provided."}</p>
                  <small>{dateValue(sprint.startDate)} – {dateValue(sprint.endDate)}</small>
                </button>
              ))
            )}
          </div>
        </>
      )}

      {selected && (
        <div className="sprint-detail">
          <article className="sprint-detail-header">
            <div className="sprint-card-heading">
              <div>
                <span className="eyebrow">SPRINT DETAILS</span>
                <h2>{selected.name}</h2>
              </div>
              <span className={`sprint-status ${selected.status.toLowerCase()}`}>
                {selected.status}
              </span>
            </div>
            <p>{selected.goal || "No sprint goal provided."}</p>
            <p className="muted">
              {dateValue(selected.startDate)} – {dateValue(selected.endDate)}
            </p>

            <div className="sprint-progress-heading">
              <strong>Completion progress</strong>
              <strong>{progress}%</strong>
            </div>
            <div className="sprint-progress-track">
              <div className="sprint-progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <small>{completed} completed of {total} issues</small>

            {isAdmin && (
              <div className="sprint-actions">
                {selected.status === "Planned" && (
                  <button
                    className="primary-button"
                    disabled={saving}
                    onClick={() => performAction(startSprint, "Sprint started.")}
                  >
                    Start sprint
                  </button>
                )}
                {selected.status === "Active" && (
                  <button
                    className="primary-button"
                    disabled={saving}
                    onClick={() => performAction(completeSprint, "Sprint completed.")}
                  >
                    Complete sprint
                  </button>
                )}
                {["Planned", "Active"].includes(selected.status) && (
                  <button
                    className="secondary-button"
                    disabled={saving}
                    onClick={() => performAction(cancelSprint, "Sprint cancelled.")}
                  >
                    Cancel sprint
                  </button>
                )}
              </div>
            )}
          </article>

          <SprintBurndown sprintId={selected._id} />
          <article className="sprint-issues-panel">
            <div className="section-heading">
              <div>
                <h2>Sprint issues</h2>
                <p className="muted">{issues.length} issues assigned</p>
              </div>
            </div>

            {isAdmin && ["Planned", "Active"].includes(selected.status) && (
              <form className="sprint-assign-form" onSubmit={handleAssign}>
                <select
                  value={selectedIssue}
                  onChange={(e) => setSelectedIssue(e.target.value)}
                >
                  <option value="">Select a backlog issue</option>
                  {backlog.map((issue) => (
                    <option key={issue._id} value={issue._id}>
                      ISSUE-{issue.issueNumber} · {issue.title}
                    </option>
                  ))}
                </select>
                <button className="primary-button" disabled={saving || !selectedIssue}>
                  Assign issue
                </button>
              </form>
            )}

            {issues.length === 0 ? (
              <div className="empty-state">
                <h3>No issues in this sprint</h3>
                <p>Assign backlog issues to start tracking sprint work.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Issue</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {issues.map((issue) => (
                      <tr key={issue._id}>
                        <td>
                          <strong>{issue.title}</strong>
                          <small className="issue-number">ISSUE-{issue.issueNumber}</small>
                        </td>
                        <td>{issue.priority}</td>
                        <td>{issue.status}</td>
                        <td>
                          {isAdmin && ["Planned", "Active"].includes(selected.status) && (
                            <button
                              className="text-button danger-text"
                              disabled={saving}
                              onClick={() => handleRemove(issue._id)}
                            >
                              Remove
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </div>
      )}
    </section>
  );
}

