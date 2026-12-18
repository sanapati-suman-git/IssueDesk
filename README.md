# IssueDesk

**IssueDesk** is a MERN-stack issue tracking and team workspace application. It helps teams create and manage issues, assign responsibilities, track progress, collaborate, and monitor sprint activity from a centralized workspace.

## Features

### Workspace and authentication
- User registration and login.
- Authenticated workspace access.
- Workspace member management.
- Role-based permissions for protected actions.

### Issue management
- Create, view, update, and manage issues.
- Set issue priorities and statuses.
- Assign issues to team members.
- Set and track due dates.
- Add comments and view issue activity.
- Filter and search loaded issues.

### Dashboard and analytics
- Workspace overview and issue statistics.
- Recent issue activity.
- Team workload information.
- Productivity and sprint analytics.
- Overdue issue analysis.

### Sprint management
- Create and manage sprints.
- Organize issues within sprints.
- Track sprint progress.
- View sprint burndown information.
- Estimate work using story points.

### Collaboration
- Notifications.
- Issue comments and activity history.
- Team and workspace-oriented workflows.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Validation | Zod |
| Authentication | Token-based authentication, bcrypt |
| Testing | Vitest |
| Styling | CSS, Tailwind CSS |

## Project Structure

```text
IssueDesk/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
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
├── .env.example
├── package.json
├── package-lock.json
└── README.md
```

## Prerequisites

- Node.js 22 LTS recommended.
- npm 10 or compatible version.
- MongoDB Atlas account or a MongoDB development instance.
- Git.

## Installation

Clone the repository:

```bash
git clone https://github.com/sanapati-suman-git/IssueDesk.git
cd IssueDesk
```

Install dependencies from the project root:

```bash
npm ci
```

Create your local environment file by copying the example:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

Update `.env` with your own development configuration.

## Environment Configuration

The application uses the following environment variables:

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT` | Backend server port |
| `CLIENT_ORIGIN` | Permitted frontend origin configuration |
| `MONGODB_URI` | Development MongoDB connection string |
| `MONGODB_TEST_URI` | Separate MongoDB integration-test connection |
| `ALLOW_DEV_SEED` | Explicit development seed permission |
| `SEED_PASSWORD` | Password used for development seed accounts |

Keep credentials and secrets in your local `.env` file. Never commit `.env` or real database credentials to GitHub.

### MongoDB setup

1. Create a MongoDB Atlas cluster or use a suitable MongoDB development instance.
2. Configure database access and network access.
3. Add the connection string to `MONGODB_URI`.
4. Use the development database name `issuedesk_dev` as required by the application configuration.

Integration tests use a separate local MongoDB replica-set database named `issuedesk_test`. Configure `MONGODB_TEST_URI` only for that test database. Do not point it to your development database or production data.

## Running the Application

Run the backend and frontend in separate terminals.

**Terminal 1 — Backend**

```bash
npm run dev:server
```

**Terminal 2 — Frontend**

```bash
npm run dev:client
```

Open the frontend URL printed by Vite in your terminal.

The frontend uses `VITE_API_URL` when configured and otherwise defaults to:

```text
http://localhost:3000/api
```

The Vite development server also proxies `/api` requests to the backend at `http://localhost:3000`.

## Testing

Run the frontend tests:

```bash
npm run test:client
```

Run the backend tests:

```bash
npm run test:server
```

Create a production frontend build:

```bash
npm run build:client
```

The MongoDB integration tests require the separate test database and replica-set configuration. They may be skipped when that configuration is unavailable.

## Development Seed Data

IssueDesk provides a development-only seed script:

```bash
npm run seed:dev
```

The seed process has explicit development safeguards. Configure the required seed settings in your local environment before running it.

Seed data is intended for the dedicated development workspace, not for production or a user's personal workspace.

## Application Architecture

IssueDesk follows a client-server architecture:

1. The React frontend provides the workspace interface, issue views, sprint management, and analytics.
2. Frontend services communicate with the backend API.
3. Express routes direct API requests to their respective controllers.
4. Middleware handles authentication, authorization, validation, and error handling.
5. Mongoose models represent application data in MongoDB.

The backend and frontend are maintained as workspaces in a single repository.

## Current Development Status

The application currently supports local end-to-end workflows for registration, login, issue management, and sprint management.

Testing and production-build commands are available. MongoDB integration testing requires a separately configured local replica-set database.

A public deployment and hosted demo should be added here once configured and verified.

## Future Improvements

Potential areas for further development include:

- Expanded automated end-to-end testing.
- Additional productivity analytics.
- Improved deployment and monitoring.
- More comprehensive API documentation.
- Further accessibility and responsive-interface improvements.

## License

Add the applicable project license before distributing the application publicly.
