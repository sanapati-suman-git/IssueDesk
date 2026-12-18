const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result?.error?.message || "Something went wrong.");
  }

  return result.data;
}

export const login = (credentials) =>
  apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const getCurrentUser = () => apiRequest("/auth/me");
export const logout = () => apiRequest("/auth/logout", { method: "POST" });
export const getIssues = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });

  const query = params.toString();
  return apiRequest(`/issues${query ? `?${query}` : ""}`);
};
export const getMembers = () => apiRequest("/members");

export const createIssue = (issue) =>
  apiRequest("/issues", {
    method: "POST",
    body: JSON.stringify(issue),
  });

export const updateIssue = (id, changes) =>
  apiRequest(`/issues/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });

export const deleteIssue = (id) =>
  apiRequest(`/issues/${id}`, { method: "DELETE" });

export const getIssueActivity = (issueId) =>
  apiRequest(`/issues/${issueId}/activity`);

export const getIssueComments = (issueId) =>
  apiRequest(`/issues/${issueId}/comments`);

export const createIssueComment = (issueId, body) =>
  apiRequest(`/issues/${issueId}/comments`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });

export const getNotifications = () => apiRequest("/notifications");

export const getUnreadNotificationCount = () =>
  apiRequest("/notifications/unread-count");

export const markNotificationRead = (id) =>
  apiRequest(`/notifications/${id}/read`, { method: "PATCH" });

export const markAllNotificationsRead = () =>
  apiRequest("/notifications/read-all", { method: "PATCH" });

// Sprint Management
export const getSprints = (status = "") => {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiRequest(`/sprints${query}`);
};

export const getSprint = (id) =>
  apiRequest(`/sprints/${id}`);

export const createSprint = (sprint) =>
  apiRequest("/sprints", {
    method: "POST",
    body: JSON.stringify(sprint),
  });

export const updateSprint = (id, changes) =>
  apiRequest(`/sprints/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });

export const startSprint = (id) =>
  apiRequest(`/sprints/${id}/start`, { method: "PATCH" });

export const completeSprint = (id) =>
  apiRequest(`/sprints/${id}/complete`, { method: "PATCH" });

export const cancelSprint = (id) =>
  apiRequest(`/sprints/${id}/cancel`, { method: "PATCH" });

export const assignIssueToSprint = (sprintId, issueId) =>
  apiRequest(`/sprints/${sprintId}/issues`, {
    method: "POST",
    body: JSON.stringify({ issueId }),
  });

export const removeIssueFromSprint = (sprintId, issueId) =>
  apiRequest(`/sprints/${sprintId}/issues/${issueId}`, {
    method: "DELETE",
  });

// Sprint Analytics
export const getSprintBurndown = (sprintId) =>
  apiRequest(`/sprints/${sprintId}/burndown`);

