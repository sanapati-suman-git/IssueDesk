import { once } from 'node:events';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createApp } from './app.js';
import { loadEnvironment } from './config/env.js';
import { closeDatabase, connectDatabase } from './config/database.js';

function closeFailedServer(server) {
  return new Promise((resolve, reject) => {
    try {
      server.close((error) => {
        if (error?.code === 'ERR_SERVER_NOT_RUNNING') {
          resolve();
        } else if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    } catch (error) {
      if (error.code === 'ERR_SERVER_NOT_RUNNING') {
        resolve();
      } else {
        reject(error);
      }
    }
  });
}

export async function startServer({
  config = loadEnvironment(),
  connect = connectDatabase,
  disconnect = closeDatabase,
  serverApp
} = {}) {
  try {
    await connect(config);
  } catch (startupError) {
    try {
      await disconnect();
    } catch (disconnectError) {
      throw new AggregateError(
        [startupError, disconnectError],
        'Database connection and cleanup both failed during startup.'
      );
    }
    throw startupError;
  }

  let server;
  try {
    const app = serverApp || createApp({ clientOrigin: config.clientOrigin });
    server = app.listen(config.port);
    await once(server, 'listening');
    return server;
  } catch (startupError) {
    const cleanupErrors = [startupError];
    if (server) {
      try {
        await closeFailedServer(server);
      } catch (serverCloseError) {
        cleanupErrors.push(serverCloseError);
      }
    }

    try {
      await disconnect();
    } catch (disconnectError) {
      cleanupErrors.push(disconnectError);
    }

    if (cleanupErrors.length > 1) {
      throw new AggregateError(cleanupErrors, 'Server startup and cleanup both failed.');
    }
    throw startupError;
  }
}

export async function shutdownServer(server, disconnect = closeDatabase) {
  const errors = [];

  try {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  } catch (error) {
    errors.push(error);
  }

  try {
    await disconnect();
  } catch (error) {
    errors.push(error);
  }

  if (errors.length === 1) {
    throw errors[0];
  }
  if (errors.length > 1) {
    throw new AggregateError(errors, 'Server and database shutdown both failed.');
  }
}

function errorCode(error) {
  const pending = [error];
  while (pending.length > 0) {
    const current = pending.shift();
    if (/^[A-Z0-9_]+$/.test(current.code || '')) {
      return current.code;
    }
    if (current instanceof AggregateError) {
      pending.unshift(...current.errors);
    }
    if (current.cause) {
      pending.push(current.cause);
    }
  }
  return error.name || 'UNKNOWN_ERROR';
}

export function reportStartupError(error) {
  console.error(`IssueDesk API startup failed: ${errorCode(error)}`);
}

export function reportShutdownError(error) {
  console.error(`IssueDesk API shutdown failed: ${errorCode(error)}`);
}

export async function runServer({
  config,
  connect = connectDatabase,
  disconnect = closeDatabase,
  serverApp
} = {}) {
  let server;
  try {
    server = await startServer({
      config: config || loadEnvironment(),
      connect,
      disconnect,
      serverApp
    });
  } catch (error) {
    reportStartupError(error);
    process.exitCode = 1;
    return undefined;
  }

  console.log(`IssueDesk API listening on port ${server.address().port}`);

  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    shutdownServer(server, disconnect).then(
      () => {
        process.exitCode = 0;
      },
      (error) => {
        reportShutdownError(error);
        process.exitCode = 1;
      }
    );
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  return server;
}

const isMain = process.argv[1]
  && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  await runServer();
}
