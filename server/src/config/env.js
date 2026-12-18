import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGODB_URI: z.string().optional(),
  MONGODB_TEST_URI: z.string().optional(),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  ALLOW_DEV_SEED: z.enum(['true', 'false']).default('false'),
  SEED_PASSWORD: z.string().optional()
});

export class EnvironmentError extends Error {
  constructor(message) {
    super(message);
    this.name = 'EnvironmentError';
    this.code = 'INVALID_CONFIGURATION';
  }
}

export function getEnvironmentFilePath(moduleUrl = import.meta.url) {
  return resolve(dirname(fileURLToPath(moduleUrl)), '../../../.env');
}

function loadEnvironmentFile(source, moduleUrl) {
  if (source === process.env) {
    const envFile = getEnvironmentFilePath(moduleUrl);
    if (existsSync(envFile)) {
      process.loadEnvFile(envFile);
    }
  }
}

function getDatabaseName(uri) {
  try {
    return decodeURIComponent(new URL(uri).pathname.replace(/^\/+/, '').split('/')[0] || '');
  } catch {
    throw new EnvironmentError('MongoDB URI is invalid.');
  }
}

function getHostname(uri) {
  try {
    return new URL(uri).hostname.toLowerCase().replace(/^\[|\]$/g, '');
  } catch {
    throw new EnvironmentError('MongoDB URI is invalid.');
  }
}

function getProtocol(uri) {
  try {
    return new URL(uri).protocol;
  } catch {
    throw new EnvironmentError('MongoDB URI is invalid.');
  }
}

export function parseEnvironment(source) {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const invalidKeys = [...new Set(parsed.error.issues.map((issue) => issue.path[0]))];
    throw new EnvironmentError(`Invalid environment configuration: ${invalidKeys.join(', ')}`);
  }

  const values = parsed.data;
  const clientOrigins = values.CLIENT_ORIGIN
  .split(',')
  .map((origin) => origin.trim());

if (
  clientOrigins.length === 0
  || clientOrigins.some((origin) => {
    try {
      const url = new URL(origin);
      return !['http:', 'https:'].includes(url.protocol)
        || url.origin !== origin;
    } catch {
      return true;
    }
  })
) {
  throw new EnvironmentError('CLIENT_ORIGIN must contain valid comma-separated HTTP or HTTPS origins.');
}

if (values.NODE_ENV === 'production' && !source.CLIENT_ORIGIN) {
  throw new EnvironmentError('CLIENT_ORIGIN must be explicitly configured in production.');
}
  let mongoUri;

  if (values.NODE_ENV === 'test') {
    mongoUri = values.MONGODB_TEST_URI;
    if (!mongoUri) {
      throw new EnvironmentError('MONGODB_TEST_URI is required in test mode.');
    }

    if (values.MONGODB_URI && values.MONGODB_URI === mongoUri) {
      throw new EnvironmentError('MONGODB_TEST_URI must be separate from MONGODB_URI.');
    }

    if (getDatabaseName(mongoUri) !== 'issuedesk_test') {
      throw new EnvironmentError('MONGODB_TEST_URI must use the issuedesk_test database.');
    }

    if (
      getProtocol(mongoUri) !== 'mongodb:'
      || !['localhost', '127.0.0.1', '::1'].includes(getHostname(mongoUri))
    ) {
      throw new EnvironmentError('MONGODB_TEST_URI must use a local MongoDB replica set.');
    }
  } else {
    mongoUri = values.MONGODB_URI;
    if (!mongoUri) {
      throw new EnvironmentError('MONGODB_URI is required.');
    }

    if (!['mongodb:', 'mongodb+srv:'].includes(getProtocol(mongoUri)) || !getHostname(mongoUri)) {
      throw new EnvironmentError('MONGODB_URI must be a MongoDB connection URI.');
    }

    const databaseName = getDatabaseName(mongoUri);
    if (values.NODE_ENV === 'development' && databaseName !== 'issuedesk_dev') {
      throw new EnvironmentError('Development MONGODB_URI must use the issuedesk_dev database.');
    }
    if (
      values.NODE_ENV === 'production'
      && ['issuedesk_dev', 'issuedesk_test'].includes(databaseName)
    ) {
      throw new EnvironmentError('Production MONGODB_URI must not use a development or test database.');
    }
  }

  return {
    environment: values.NODE_ENV,
    port: values.PORT,
    mongoUri,
    clientOrigin: clientOrigins.join(','),
    allowDevSeed: values.ALLOW_DEV_SEED === 'true',
    seedPassword: values.SEED_PASSWORD
  };
}

export function loadEnvironment(source = process.env, moduleUrl = import.meta.url) {
  loadEnvironmentFile(source, moduleUrl);
  return parseEnvironment(source);
}

export function loadTestEnvironment(source = process.env, moduleUrl = import.meta.url) {
  loadEnvironmentFile(source, moduleUrl);
  return parseEnvironment({ ...source, NODE_ENV: 'test' });
}

export function assertDevelopmentSeedConfig(config, source = process.env) {
  if (
    config.environment !== 'development'
    || config.allowDevSeed !== true
    || source.NODE_ENV !== 'development'
    || source.ALLOW_DEV_SEED !== 'true'
  ) {
    throw new EnvironmentError('Development seeding requires NODE_ENV=development and ALLOW_DEV_SEED=true.');
  }

  if (
    !source.MONGODB_URI
    || config.mongoUri !== source.MONGODB_URI
    || !['mongodb:', 'mongodb+srv:'].includes(getProtocol(config.mongoUri))
    || getDatabaseName(config.mongoUri) !== 'issuedesk_dev'
    || getDatabaseName(source.MONGODB_URI) !== 'issuedesk_dev'
  ) {
    throw new EnvironmentError('Development seeding is restricted to the issuedesk_dev database.');
  }

  if (
    !source.SEED_PASSWORD
    || source.SEED_PASSWORD.length < 12
    || config.seedPassword !== source.SEED_PASSWORD
  ) {
    throw new EnvironmentError('SEED_PASSWORD must contain at least 12 characters.');
  }
}
