# IssueDesk

IssueDesk is a React and Express monorepo. The initial scaffold runs without a database or credentials.

## Requirements

- Node.js 22 LTS
- npm 10

## Install

From the repository root:

```sh
npm ci
```

## Run locally

Start the API and client in separate terminals from the repository root:

```sh
npm run dev:server
```

```sh
npm run dev:client
```

The client runs in Vite and proxies `/api` requests to the local Express server. The server exposes a basic `/api/health` response.

## Verify

```sh
npm test --workspace client
npm test --workspace server
npm run build --workspace client
```

The client currently contains the initial responsive navigation shell and placeholder routes. Database, authentication, workspace access, and issue workflows are intentionally out of scope for this scaffold.
