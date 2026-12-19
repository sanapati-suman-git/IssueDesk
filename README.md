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
The following workflows illustrate how users interact with IssueDesk, from authentication and issue tracking to sprint execution.

### 01 — Authentication Journey

| Step | Stage | Description |
|:---:|---|---|
| 🔵 **01** | **LOGIN** | Enter workspace, email and password. |
| 🔵 **02** | **VERIFY** | Validate credentials and workspace. |
| 🟢 **03** | **SESSION** | Generate token and establish a secure session cookie. |
| 🟢 **04** | **AUTHENTICATED WORKSPACE** | Access issues, sprints, team collaboration and analytics. |

<details>
<summary><strong>What happens when authentication fails?</strong></summary>

Invalid credentials or workspace information result in an authentication error. The user can correct their details and try again.

</details>

---

### 02 — Issue Lifecycle

| Step | Status | Description |
|:---:|---|---|
| 🔵 **01** | **OPEN** | Create an issue with a description and priority. |
| 🟡 **02** | **IN PROGRESS** | Assign the issue and begin working on it. |
| 🟣 **03** | **REVIEW** | Review the completed work. |
| 🟢 **04** | **RESOLVED** | The requested work is completed. |
| ⚫ **05** | **CLOSED** | The issue lifecycle is complete. |

**Workflow transitions:**

`OPEN` → `IN PROGRESS` → `REVIEW` → `RESOLVED` → `CLOSED`

> If review is not approved, the issue returns to **IN PROGRESS** for further changes.

---

### 03 — Sprint Management Journey

| Step | Stage | Description |
|:---:|---|---|
| 🟣 **01** | **PLAN** | Create a sprint and define its details. |
| 🔵 **02** | **ORGANIZE** | Add issues and estimate the workload. |
| 🟡 **03** | **EXECUTE** | Start the sprint and track progress. |
| 🟢 **04** | **ANALYZE** | Monitor completed work, sprint progress and burndown analytics. |
| ⚫ **05** | **COMPLETE** | Review sprint outcomes and completion. |

**Sprint workflow:**

`PLAN` → `ORGANIZE` → `EXECUTE` → `ANALYZE` → `COMPLETE`
---
## AI Tool Usage — Code0

### 1. Introduction

Code0 was used as an AI-assisted development tool during the design and development of IssueDesk. It helped convert the project requirements into a structured implementation plan and supported the development process through architecture planning, project scaffolding, technical reviews, debugging and testing.

The objective was not simply to generate code using AI, but to use AI assistance to understand requirements, organize development activities, evaluate implementation decisions and improve the overall development workflow.

### 2. Requirements Provided to Code0

The initial project requirements were to develop a MERN-based Issue Tracking System that enables teams to organize and manage their work efficiently.

The following functional requirements were defined:

| Requirement | Expected Functionality |
|---|---|
| Issue Creation | Create and maintain issues with titles, descriptions and relevant details. |
| Priority Management | Assign priorities to issues to identify important tasks. |
| Status Tracking | Track issues through different workflow stages. |
| Deadline Management | Set and monitor issue due dates. |
| Issue Assignment | Assign issues to appropriate team members. |
| Dashboard & Statistics | Display issue summaries and project progress. |
| Sprint Management | Organize issues into sprints and monitor sprint progress. |
| Collaboration | Support comments, notifications and activity tracking. |
| Workspace Management | Organize users and issues within workspaces. |
| Authentication | Provide secure login and controlled access to application features. |

### 3. What Code0 Provided

Code0 helped translate these requirements into a development roadmap and technical implementation structure.

| Area | What Code0 Provided |
|---|---|
| Requirement Breakdown | Organized the application requirements into individual functional modules. |
| Architecture Planning | Proposed a structured MERN application architecture separating frontend, backend and database responsibilities. |
| Development Roadmap | Divided the implementation into eight phases with defined development tasks. |
| Project Scaffolding | Assisted with the initial project structure and configuration. |
| Backend Planning | Helped organize API development, database foundations and authentication responsibilities. |
| Frontend Planning | Provided implementation guidance for the dashboard, issue management and Kanban interface. |
| Testing Guidance | Helped identify verification tasks and review test execution results. |
| Technical Auditing | Guided checks for Tailwind configuration, React Router navigation, Express health endpoints and package scripts. |
| Debugging Support | Helped investigate configuration issues, dependency warnings and implementation problems. |
| Deployment Guidance | Supported production configuration reviews and frontend-backend integration troubleshooting. |

### 4. Specific Tasks Performed Using Code0

The following are examples of how Code0 was used during actual development:

**Task 1 — Development Planning**

- Defined a phased implementation strategy for the 72-hour MERN application challenge.
- Organized the work into project initialization, backend foundation, authentication, issue management, dashboard, collaboration, testing and deployment.
- Helped establish a development sequence rather than implementing features randomly.

**Task 2 — Architecture and Project Scaffolding**

- Reviewed the proposed frontend and backend structure.
- Organized the application into separate client and server modules.
- Established the initial project configuration and development scripts.

**Task 3 — Frontend and Backend Foundation Audit**

- Reviewed React Router navigation and the application shell.
- Checked the Tailwind CSS configuration.
- Verified the Express health endpoint.
- Inspected package scripts and project structure.

**Task 4 — Dependency and Testing Review**

- Reviewed npm installation and dependency warnings.
- Examined the reported security vulnerabilities.
- Verified frontend and backend test execution and the frontend production build.

**Task 5 — Deployment and Production Troubleshooting**

- Used AI assistance to investigate production configuration issues.
- Reviewed frontend-backend connectivity and environment configuration.
- Helped troubleshoot cross-site authentication cookie behavior during deployment.

### 5. Code0 Development Roadmap

Code0 helped organize the project into the following eight implementation phases:

| Phase | Development Activity |
|---|---|
| Phase 1 | Project Initialization |
| Phase 2 | Database and Backend Foundation |
| Phase 3 | Authentication and Workspace Tenancy |
| Phase 4 | Core Issue Management |
| Phase 5 | Dashboard and Kanban Frontend |
| Phase 6 | Collaboration and Advanced Features |
| Phase 7 | Testing and Debugging |
| Phase 8 | Documentation and Deployment |

### 6. How AI Assistance Matched the Project Requirements

| Project Requirement | Contribution of AI Assistance |
|---|---|
| Issue Management | Helped break down issue creation, assignment, priority and status functionality into implementation tasks. |
| Dashboard and Statistics | Helped plan dashboard structure and frontend implementation. |
| Sprint Management | Helped organize sprint-related functionality and development tasks. |
| Authentication | Helped plan authentication, workspace access and session handling. |
| Collaboration | Helped identify the components required for comments, notifications and activity tracking. |
| Application Architecture | Helped establish the separation between React frontend, Express backend and MongoDB database. |
| Quality Assurance | Helped organize testing, configuration audits and debugging. |
| Deployment | Helped review production configuration and troubleshoot deployment issues. |

### 7. Development Workflow with Code0

The AI-assisted development process followed an iterative approach:

1. **Requirement Analysis:** Understand the application requirements and expected functionality.
2. **Planning:** Convert requirements into modules, phases and smaller implementation tasks.
3. **Architecture:** Establish the application structure and technology responsibilities.
4. **Implementation:** Develop the frontend, backend and database functionality.
5. **AI-Assisted Review:** Use Code0 to review configurations, implementation progress and potential issues.
6. **Testing:** Execute tests, inspect results and resolve identified problems.
7. **Deployment:** Configure production services and verify the deployed application.

### 8. Outcome and Learning

Using Code0 helped structure the development process, reduce uncertainty during implementation and approach a large application as a sequence of manageable engineering tasks.

It provided value through:
- Faster requirement decomposition and development planning.
- Clearer application architecture and module organization.
- Structured implementation and verification checklists.
- Assistance with technical investigation and debugging.
- Better understanding of AI-assisted software development workflows.

Code0 acted as a development assistant, while implementation decisions, code validation, testing and final application verification remained part of the development process.

**Key Takeaway:** The project demonstrated how AI development tools can support the software engineering lifecycle, from requirement analysis and architecture planning to debugging, testing and deployment.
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
