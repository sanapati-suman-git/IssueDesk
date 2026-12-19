# 🚀 IssueDesk — Team Issue Tracking & Sprint Management

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="IssueDesk Dashboard" width="100%" />
</p>

<h3 align="center">A Modern Issue Tracking & Sprint Management Platform</h3>

<p align="center">
  Organize work. Track progress. Collaborate better.
</p>

<p align="center">
  <a href="https://issue-desk-ten.vercel.app/">🌐 Live Demo</a>
  &nbsp; • &nbsp;
  <a href="https://github.com/sanapati-suman-git/IssueDesk">💻 Source Code</a>
  &nbsp; • &nbsp;
  <a href="https://issuedesk-api.onrender.com/api/health">⚡ API Health</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-Frontend-646CFF?logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Deployment-Vercel%20%7C%20Render-000000" />
</p>

---

## ✨ Overview

**IssueDesk** is a full-stack MERN issue tracking and team workspace application designed to help teams organize their work, manage tasks, monitor progress, and collaborate through a centralized platform.

Instead of managing tasks across disconnected tools, IssueDesk brings issue management, Kanban workflows, sprint planning, team activity, and productivity analytics into one workspace.

Whether tracking a bug, assigning a development task, or monitoring sprint completion, IssueDesk provides visibility into the entire workflow.

### Why IssueDesk?

| Challenge | IssueDesk Solution |
|---|---|
| Scattered tasks and responsibilities | Centralized issue management |
| Unclear development progress | Visual Kanban workflow |
| Difficult sprint planning | Sprint management and burndown analytics |
| Missed deadlines | Priority and due-date tracking |
| Limited team visibility | Dashboard and workload analytics |
| Disconnected team communication | Comments, notifications, and activity history |

---

## 🌐 Live Application

<p align="center">
  <a href="https://issue-desk-ten.vercel.app/">
    <img src="https://img.shields.io/badge/OPEN%20LIVE%20APPLICATION-Visit%20IssueDesk-7256E8?style=for-the-badge&logo=vercel&logoColor=white" />
  </a>
</p>

### Demo Account

| Field | Demo credentials |
|---|---|
| Workspace | `issuedesk-demo` |
| Email | `admin@issuedesk.demo` |
| Password | `DemoPass123!` |

> **Security:** Replace the placeholder with credentials for a dedicated public demo account. Never publish your production administrator password, database credentials, tokens, or secrets. Prefer a restricted demo account with non-sensitive sample data.

### Production Deployment

| Component | Platform | Endpoint |
|---|---|---|
| Frontend | Vercel | [Open Application](https://issue-desk-ten.vercel.app/) |
| Backend API | Render | [API Health](https://issuedesk-api.onrender.com/api/health) |
| Database | MongoDB Atlas | Production database |

<details>
<summary><strong>View deployment endpoints</strong></summary>

- **Frontend:** https://issue-desk-ten.vercel.app/
- **Backend:** https://issuedesk-api.onrender.com
- **Health check:** https://issuedesk-api.onrender.com/api/health

</details>

---

# 🖥️ Application Preview

Explore the main areas of IssueDesk.

### 01 — Workspace Dashboard

A centralized overview of workspace performance, including total issues, open work, completed issues, high-priority tasks, overdue items, status distribution, and team workload.

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="IssueDesk Dashboard" width="100%" />
</p>

### 02 — Issue Management

Manage workspace issues from one place. Search by issue ID, title, or description, and filter by status, priority, assignee, and due date.

<p align="center">
  <img src="docs/screenshots/all-issues.png" alt="IssueDesk Issue Management" width="100%" />
</p>

### 03 — Kanban Board

A visual representation of the issue lifecycle, allowing teams to monitor work across different stages.

<p align="center">
  <img src="docs/screenshots/kanban-board.png" alt="IssueDesk Kanban Board" width="100%" />
</p>

### 04 — Sprint Management

Create and organize sprints, monitor their status, and plan upcoming work.

<p align="center">
  <img src="docs/screenshots/sprint-management.png" alt="IssueDesk Sprint Management" width="100%" />
</p>

### 05 — Sprint Analytics

Monitor completion progress, completed work, remaining work, and sprint burndown information.

<p align="center">
  <img src="docs/screenshots/sprint-analytics.png" alt="IssueDesk Sprint Analytics" width="100%" />
</p>

### 06 — Issue Creation

Create issues with descriptions, priority, story points, assignees, and due dates.

<p align="center">
  <img src="docs/screenshots/create-issue.png" alt="IssueDesk Create Issue" width="100%" />
</p>

---

## ⚙️ Key Features

<table>
<tr>
<td width="50%" valign="top">

### 🔐 Workspace & Authentication

- User registration and login.
- Authenticated workspace access.
- Workspace-oriented data management.
- Role-based permissions for protected actions.
- Secure HTTP-only session cookies.

</td>
<td width="50%" valign="top">

### 🐛 Issue Management

- Create, view, edit, and delete issues.
- Assign issues to workspace members.
- Low, Medium, High, and Critical priorities.
- Due-date and status tracking.
- Story-point estimation.
- Search and filtering.
- Comments and activity history.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📋 Kanban Workflow

- Visual issue management.
- Five workflow stages.
- Status updates.
- Priority visibility.
- Team progress overview.

</td>
<td width="50%" valign="top">

### 📊 Dashboard & Analytics

- Total issue statistics.
- Open, in-progress, and completed counts.
- Overdue issue analysis.
- Status and priority distribution.
- Recent activity.
- Team workload overview.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🎯 Sprint Management

- Create and manage sprints.
- Organize issues within sprints.
- Track planned, active, completed, and cancelled sprints.
- Sprint completion percentage.
- Burndown analytics.
- Story-point estimation.

</td>
<td width="50%" valign="top">

### 🤝 Collaboration & Interface

- Issue comments.
- Notifications.
- Activity history.
- Team-oriented workflows.
- Dark and light themes.
- Responsive workspace interface.
- Sidebar navigation and organized analytics.

</td>
</tr>
</table>

---

# 🏗️ Application Architecture

IssueDesk follows a client-server architecture. The frontend communicates with the Express API, which processes requests and interacts with MongoDB through Mongoose.

### System Architecture
<table align="center" width="100%">
  <tr>
    <td align="center" bgcolor="#172554" colspan="3">
      <h2><font color="#FFFFFF">PRESENTATION LAYER</font></h2>
      <font color="#BFDBFE">React 18 · Vite · React Router</font>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="3">
      <strong>↓ REST API · JSON · Secure Session Cookies ↓</strong>
    </td>
  </tr>
  <tr>
    <td align="center" bgcolor="#1E3A5F" colspan="3">
      <h2><font color="#FFFFFF">APPLICATION LAYER</font></h2>
      <font color="#BFDBFE">Node.js · Express 5</font>
    </td>
  </tr>
  <tr>
    <td align="center" bgcolor="#334B6B">
      <strong><font color="#FFFFFF">AUTHENTICATION &amp; ACCESS</font></strong>
      <br/><font color="#DBEAFE">Sessions · Roles · Permissions</font>
    </td>
    <td align="center" bgcolor="#334B6B">
      <strong><font color="#FFFFFF">INPUT VALIDATION</font></strong>
      <br/><font color="#DBEAFE">Zod Schemas</font>
    </td>
    <td align="center" bgcolor="#334B6B">
      <strong><font color="#FFFFFF">BUSINESS LOGIC</font></strong>
      <br/><font color="#DBEAFE">Controllers · Services</font>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="3">
      <strong>↓ Mongoose ODM · Data Models ↓</strong>
    </td>
  </tr>
  <tr>
    <td align="center" bgcolor="#14532D" colspan="3">
      <h2><font color="#FFFFFF">DATA LAYER</font></h2>
      <font color="#BBF7D0">MongoDB Atlas · Persistent Application Storage</font>
    </td>
  </tr>
</table>

### Deployment Infrastructure

<table align="center" width="100%">
<tr>
<td align="center" width="33%">
  <h3>▲ Vercel</h3>
  <strong>Frontend Hosting</strong>
  <br/>
  <sub>React Application</sub>
</td>
<td align="center" width="33%">
  <h3>☁ Render</h3>
  <strong>Backend Hosting</strong>
  <br/>
  <sub>Express API</sub>
</td>
<td align="center" width="33%">
  <h3>◉ MongoDB</h3>
  <strong>Database Hosting</strong>
  <br/>
  <sub>Atlas Cluster</sub>
</td>
</tr>
</table>

### Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas, Mongoose |
| Validation | Zod |
| Authentication | Token-based authentication, bcrypt, HTTP-only cookies |
| Testing | Vitest |
| Styling | CSS, Tailwind CSS |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

---

# 🔄 Core Application Workflows

Rather than traditional flowcharts, the following diagrams show the main application journeys as visual stages.
## 01 — Authentication Journey

\<table width="100%">
&#x20; \<tr>
&#x20;   \<td align="center" bgcolor="#202D45" width="33%">
&#x20;     \<h2>\<font color="#93BDFB">01\</font>\</h2>
&#x20;     \<strong>\<font color="#FFFFFF">LOGIN\</font>\</strong>
&#x20;     \<br/>\<br/>
&#x20;     \<font color="#D5DFEF">Enter workspace, email and password.\</font>
&#x20;   \</td>
&#x20;   \<td align="center" bgcolor="#263650" width="33%">
&#x20;     \<h2>\<font color="#93BDFB">02\</font>\</h2>
&#x20;     \<strong>\<font color="#FFFFFF">VERIFY\</font>\</strong>
&#x20;     \<br/>\<br/>
&#x20;     \<font color="#D5DFEF">Validate credentials and workspace.\</font>
&#x20;   \</td>
&#x20;   \<td align="center" bgcolor="#173D35" width="34%">
&#x20;     \<h2>\<font color="#7DE0B5">03\</font>\</h2>
&#x20;     \<strong>\<font color="#FFFFFF">SESSION\</font>\</strong>
&#x20;     \<br/>\<br/>
&#x20;     \<font color="#D0F2E3">Generate token and set secure cookie.\</font>
&#x20;   \</td>
&#x20; \</tr>
\</table>

\<p align="center">\<font color="#7DE0B5">↓ \&nbsp; AUTHENTICATION SUCCESSFUL \&nbsp; ↓\</font>\</p>

\<table width="100%">
&#x20; \<tr>
&#x20;   \<td align="center" bgcolor="#173D35">
&#x20;     \<h3>\<font color="#7DE0B5">04 — AUTHENTICATED WORKSPACE\</font>\</h3>
&#x20;     \<font color="#D0F2E3">Secure access to issues, sprints, team collaboration and analytics.\</font>
&#x20;   \</td>
&#x20; \</tr>
\</table>

\<details>
\<summary>\<strong>Authentication failure handling\</strong>\</summary>

Invalid credentials or workspace information result in an authentication error. The user can correct their details and try again.

\</details>

---

## 02 — Issue Lifecycle

\<table width="100%">   \<tr>     \<td align="center" bgcolor="#202D45" width="33%">       \<h2>\<font color="#93BDFB">01\</font>\</h2>       \<strong>\<font color="#FFFFFF">OPEN\</font>\</strong>       \<br/>\<br/>       \<font color="#D5DFEF">Create an issue with a description and priority.\</font>     \</td>     \<td align="center" bgcolor="#45371F" width="33%">       \<h2>\<font color="#F5C76E">02\</font>\</h2>       \<strong>\<font color="#FFFFFF">IN PROGRESS\</font>\</strong>       \<br/>\<br/>       \<font color="#F1E4C9">Assign the issue and begin working on it.\</font>     \</td>     \<td align="center" bgcolor="#35294B" width="34%">       \<h2>\<font color="#C5A5FF">03\</font>\</h2>       \<strong>\<font color="#FFFFFF">REVIEW\</font>\</strong>       \<br/>\<br/>       \<font color="#E4D9F4">Review the completed work.\</font>     \</td>   \</tr> \</table>

\<p align="center">↓ \&nbsp; APPROVED \&nbsp; ↓\</p>

\<table width="100%">   \<tr>     \<td align="center" bgcolor="#173D35" width="50%">       \<h2>\<font color="#7DE0B5">04\</font>\</h2>       \<strong>\<font color="#FFFFFF">RESOLVED\</font>\</strong>       \<br/>\<br/>       \<font color="#D0F2E3">The requested work is completed.\</font>     \</td>     \<td align="center" bgcolor="#303B49" width="50%">       \<h2>\<font color="#C4D1DF">05\</font>\</h2>       \<strong>\<font color="#FFFFFF">CLOSED\</font>\</strong>       \<br/>\<br/>       \<font color="#DCE5EE">The issue lifecycle is complete.\</font>     \</td>   \</tr> \</table>

\<p align="center">\<sub>↩ If review is not approved, the issue returns to \<strong>In Progress\</strong> for further changes.\</sub>\</p>

---

## 03 — Sprint Management Journey

\<table width="100%">   \<tr>     \<td align="center" bgcolor="#29243F" width="33%">       \<h2>\<font color="#C7B4FF">01\</font>\</h2>       \<strong>\<font color="#FFFFFF">PLAN\</font>\</strong>       \<br/>\<br/>       \<font color="#DED5F1">Create a sprint and define its details.\</font>     \</td>     \<td align="center" bgcolor="#202D45" width="33%">       \<h2>\<font color="#93BDFB">02\</font>\</h2>       \<strong>\<font color="#FFFFFF">ORGANIZE\</font>\</strong>       \<br/>\<br/>       \<font color="#D5DFEF">Add issues and estimate the workload.\</font>     \</td>     \<td align="center" bgcolor="#45371F" width="34%">       \<h2>\<font color="#F5C76E">03\</font>\</h2>       \<strong>\<font color="#FFFFFF">EXECUTE\</font>\</strong>       \<br/>\<br/>       \<font color="#F1E4C9">Start the sprint and track progress.\</font>     \</td>   \</tr> \</table>

\<p align="center">↓ \&nbsp; CONTINUOUS PROGRESS TRACKING \&nbsp; ↓\</p>

\<table width="100%">
&#x20; \<tr>
&#x20;   \<td align="center" bgcolor="#173D35" width="50%">
&#x20;     \<h2>\<font color="#7DE0B5">04\</font>\</h2>
&#x20;     \<strong>\<font color="#FFFFFF">ANALYZE\</font>\</strong>
&#x20;     \<br/>\<br/>
&#x20;     \<font color="#D0F2E3">Monitor completed work, sprint progress and burndown analytics.\</font>
&#x20;   \</td>
&#x20;   \<td align="center" bgcolor="#303B49" width="50%">
&#x20;     \<h2>\<font color="#C4D1DF">05\</font>\</h2>
&#x20;     \<strong>\<font color="#FFFFFF">COMPLETE\</font>\</strong>
&#x20;     \<br/>\<br/>
&#x20;     \<font color="#DCE5EE">Review sprint outcomes and completion.\</font>
&#x20;   \</td>
&#x20; \</tr>
\</table>

---

## 📁 Project Structure

```text
IssueDesk/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── tests/
│   │   └── utils/
│   └── package.json
│
├── docs/
│   └── screenshots/
│
├── .env.example
├── package.json
├── package-lock.json
└── README.md
```

---

# 🛠️ Getting Started

### Prerequisites

- Node.js 22 LTS recommended.
- npm 10 or compatible version.
- MongoDB Atlas account or MongoDB development instance.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/sanapati-suman-git/IssueDesk.git
cd IssueDesk
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Configure Environment Variables

Create a local environment file.

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

Configure the required development values in `.env`.

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT` | Backend server port |
| `CLIENT_ORIGIN` | Permitted frontend origin |
| `MONGODB_URI` | Development MongoDB connection |
| `MONGODB_TEST_URI` | Separate integration-test database |
| `ALLOW_DEV_SEED` | Explicit development seed permission |
| `SEED_PASSWORD` | Development seed account password |

Never commit `.env` or real credentials.

### 4. Configure MongoDB

1. Create a MongoDB Atlas cluster or suitable local development database.
2. Configure database access and network access.
3. Add the development connection string to `MONGODB_URI`.
4. Use the development database name `issuedesk_dev`.

Integration tests use a separate database named `issuedesk_test` and require the configured replica-set environment. Do not use production data for integration tests.

### 5. Run the Backend

Open a terminal at the repository root:

```bash
npm run dev:server
```

### 6. Run the Frontend

Open another terminal:

```bash
npm run dev:client
```

Open the local frontend URL printed by Vite.

The frontend uses `VITE_API_URL` when configured. Otherwise, it defaults to:

```text
http://localhost:3000/api
```

The Vite development server also proxies `/api` requests to the backend at `http://localhost:3000`.

---

## 🧪 Testing

Run frontend tests:

```bash
npm run test:client
```

Run backend tests:

```bash
npm run test:server
```

Build the frontend:

```bash
npm run build:client
```

### Backend Test Results

The backend test suite has successfully completed with:

| Result | Count |
|---|---:|
| Passed | 80 |
| Skipped | 2 |
| Failed | 0 |
| Total | 82 |

The two skipped tests belong to the MongoDB integration-test suite and require the separately configured integration-test database.

---

## 🌱 Development Seed Data

IssueDesk provides a development-only seed script:

```bash
npm run seed:dev
```

Configure the required seed settings before running it.

Seed data is intended for the dedicated development workspace, not production or a user's personal workspace.

---

# ☁️ Deployment

IssueDesk is deployed using the following services:

### Frontend — Vercel

[https://issue-desk-ten.vercel.app/](https://issue-desk-ten.vercel.app/)

### Backend — Render

[https://issuedesk-api.onrender.com](https://issuedesk-api.onrender.com)

### API Health Check

[https://issuedesk-api.onrender.com/api/health](https://issuedesk-api.onrender.com/api/health)

The production frontend uses the following API configuration:

```text
VITE_API_URL=https://issuedesk-api.onrender.com/api
```

The backend requires appropriate production environment configuration, including:

- `NODE_ENV=production`
- `MONGODB_URI`
- `CLIENT_ORIGIN`

The frontend and backend are configured to support credentialed cross-origin requests and secure production session cookies.

> **Hosting note:** The free Render instance may spin down after inactivity, causing the first request to take longer while the service starts.

---

## 🚀 Future Improvements

Potential areas for further development:

- Automated end-to-end testing.
- Expanded workspace administration.
- More detailed productivity analytics.
- Advanced issue dependencies and workflow automation.
- Improved accessibility.
- Enhanced deployment monitoring.
- More comprehensive API documentation.

---

## 🤝 Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Run the relevant tests.
5. Submit a pull request with a clear description.

---
---

<p align="center">
  <h1>IssueDesk</h1>
  <strong>Organize work. Track progress. Deliver together.</strong>
  <br/><br/>
  <a href="https://issue-desk-ten.vercel.app/"><strong>Explore the Live Application →</strong></a>
</p>
