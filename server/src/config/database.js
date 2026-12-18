import mongoose from 'mongoose';
import { EnvironmentError } from './env.js';

const LOCAL_TEST_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);

function assertTestDatabase(uri) {
  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new EnvironmentError('MONGODB_TEST_URI is invalid.');
  }

  const databaseName = decodeURIComponent(parsed.pathname.replace(/^\/+/, '').split('/')[0] || '');
  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    parsed.protocol !== 'mongodb:'
    || databaseName !== 'issuedesk_test'
    || !LOCAL_TEST_HOSTS.has(hostname)
  ) {
    throw new EnvironmentError('Integration tests may connect only to local issuedesk_test.');
  }
}

export async function connectDatabase(config, { serverSelectionTimeoutMS = 5000 } = {}) {
  if (config.environment === 'test') {
    assertTestDatabase(config.mongoUri);
  }

  try {
    await mongoose.connect(config.mongoUri, {
      autoIndex: config.environment !== 'production',
      serverSelectionTimeoutMS
    });

    if (config.environment === 'test') {
      const hello = await mongoose.connection.db.admin().command({ hello: 1 });
      if (!hello.setName) {
        const replicaSetError = new EnvironmentError('The issuedesk_test database must run as a replica set.');
        try {
          await mongoose.disconnect();
        } catch (disconnectError) {
          throw new AggregateError(
            [replicaSetError, disconnectError],
            'Replica-set verification and database cleanup both failed.'
          );
        }
        throw replicaSetError;
      }
    }
  } catch (error) {
    if (error instanceof EnvironmentError) {
      throw error;
    }

    const connectionError = new Error('MongoDB connection failed.');
    connectionError.name = 'DatabaseConnectionError';
    connectionError.code = 'MONGODB_CONNECTION_FAILED';
    connectionError.cause = error;
    try {
      await mongoose.disconnect();
    } catch (disconnectError) {
      throw new AggregateError(
        [connectionError, disconnectError],
        'MongoDB connection and cleanup both failed.'
      );
    }
    throw connectionError;
  }

  return mongoose.connection;
}

export function getDatabaseStatus() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}

export async function withTransaction(operation) {
  const session = await mongoose.startSession();
  let result;
  let operationFailed = false;
  let operationError;

  try {
    await session.withTransaction(async () => {
      result = await operation(session);
    });
  } catch (error) {
    operationFailed = true;
    operationError = error;
  }

  let cleanupFailed = false;
  let cleanupError;
  try {
    await session.endSession();
  } catch (error) {
    cleanupFailed = true;
    cleanupError = error;
  }

  if (operationFailed && cleanupFailed) {
    throw new AggregateError(
      [operationError, cleanupError],
      'Transaction and session cleanup both failed.'
    );
  }
  if (operationFailed) {
    throw operationError;
  }
  if (cleanupFailed) {
    throw cleanupError;
  }

  return result;
}

export async function closeDatabase() {
  await mongoose.disconnect();
}
