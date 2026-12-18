
import { randomBytes } from 'node:crypto';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  assertDevelopmentSeedConfig,
  getEnvironmentFilePath,
  loadEnvironment,
  loadTestEnvironment,
  parseEnvironment
} from '../config/env.js';

const localTestUri = 'mongodb://127.0.0.1:27017/issuedesk_test?replicaSet=rs0';
const developmentUri = 'mongodb+srv://cluster.example/issuedesk_dev';

describe('environment configuration', () => {
  it('accepts multiple valid frontend origins', () => {
    const config = parseEnvironment({
      NODE_ENV: 'development',
      MONGODB_URI: developmentUri,
      CLIENT_ORIGIN: 'http://localhost:5173,https://issuedesk.example.com'
    });

    expect(config.clientOrigin).toBe(
      'http://localhost:5173,https://issuedesk.example.com'
    );
  });

  it('rejects invalid frontend origins', () => {
    expect(() => parseEnvironment({
      NODE_ENV: 'development',
      MONGODB_URI: developmentUri,
      CLIENT_ORIGIN: 'http://localhost:5173,invalid-url'
    })).toThrow(/CLIENT_ORIGIN/);
  });

  it('requires an explicit frontend origin in production', () => {
    expect(() => parseEnvironment({
      NODE_ENV: 'production',
      MONGODB_URI: 'mongodb+srv://cluster.example/issuedesk_prod'
    })).toThrow(/CLIENT_ORIGIN/);
  });

  it('loads the module-root .env when the process cwd is the workspace directory', async () => {
    const testDirectory = dirname(fileURLToPath(import.meta.url));
    const fixtureRoot = await mkdtemp(resolve(testDirectory, '.env-load-'));
    const workspaceDirectory = resolve(fixtureRoot, 'server');
    const configDirectory = resolve(workspaceDirectory, 'src', 'config');
    const configModuleUrl = pathToFileURL(resolve(configDirectory, 'env.js')).href;
    const envFile = resolve(fixtureRoot, '.env');
    const environmentKeys = [
      'NODE_ENV',
      'PORT',
      'MONGODB_URI',
      'MONGODB_TEST_URI',
      'CLIENT_ORIGIN',
      'ALLOW_DEV_SEED',
      'SEED_PASSWORD'
    ];
    const previousValues = new Map(environmentKeys.map((key) => [key, process.env[key]]));
    const previousCwd = process.cwd();

    try {
      await mkdir(configDirectory, { recursive: true });
      await writeFile(envFile, [
        'NODE_ENV=development',
        'PORT=4317',
        'MONGODB_URI=mongodb://127.0.0.1:27017/issuedesk_dev',
        'MONGODB_TEST_URI=mongodb://127.0.0.1:27017/issuedesk_test?replicaSet=rs0',
        'CLIENT_ORIGIN=http://localhost:5173',
        'ALLOW_DEV_SEED=false'
      ].join('\n'));

      process.chdir(workspaceDirectory);

      for (const key of environmentKeys) {
        delete process.env[key];
      }

      const config = loadEnvironment(process.env, configModuleUrl);

      expect(getEnvironmentFilePath(configModuleUrl)).toBe(envFile);
      expect(config.port).toBe(4317);
      expect(config.mongoUri).toBe('mongodb://127.0.0.1:27017/issuedesk_dev');

      const testConfig = loadTestEnvironment(process.env, configModuleUrl);

      expect(testConfig.environment).toBe('test');
      expect(testConfig.mongoUri).toBe(
        'mongodb://127.0.0.1:27017/issuedesk_test?replicaSet=rs0'
      );
    } finally {
      process.chdir(previousCwd);

      for (const [key, value] of previousValues) {
        if (value === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = value;
        }
      }

      await rm(fixtureRoot, { recursive: true, force: true });
    }
  });

  it('requires the isolated local replica-set database in test mode', () => {
    expect(() => parseEnvironment({ NODE_ENV: 'test' }))
      .toThrow(/MONGODB_TEST_URI/);

    expect(() => parseEnvironment({
      NODE_ENV: 'test',
      MONGODB_TEST_URI: 'mongodb+srv://cluster.example/issuedesk_test'
    })).toThrow(/local MongoDB replica set/);

    expect(() => parseEnvironment({
      NODE_ENV: 'test',
      MONGODB_TEST_URI: 'https://localhost/issuedesk_test'
    })).toThrow(/local MongoDB replica set/);

    expect(() => parseEnvironment({
      NODE_ENV: 'test',
      MONGODB_TEST_URI: 'mongodb://127.0.0.1:27017/issuedesk_dev?replicaSet=rs0'
    })).toThrow(/issuedesk_test/);
  });

  it('does not use the development URI as a test database fallback', () => {
    expect(() => parseEnvironment({
      NODE_ENV: 'test',
      MONGODB_URI: developmentUri
    })).toThrow(/MONGODB_TEST_URI/);

    expect(parseEnvironment({
      NODE_ENV: 'test',
      MONGODB_TEST_URI: localTestUri
    }).mongoUri).toBe(localTestUri);
  });

  it('requires explicit development gates and a strong local seed password', () => {
    const seedPassword = randomBytes(32).toString('base64url');

    const config = parseEnvironment({
      NODE_ENV: 'development',
      MONGODB_URI: developmentUri,
      ALLOW_DEV_SEED: 'true',
      SEED_PASSWORD: seedPassword
    });

    expect(() => assertDevelopmentSeedConfig(config, {
      NODE_ENV: 'development',
      ALLOW_DEV_SEED: 'true',
      MONGODB_URI: developmentUri
    })).toThrow(/SEED_PASSWORD/);

    expect(() => assertDevelopmentSeedConfig(config, {
      NODE_ENV: 'development',
      ALLOW_DEV_SEED: 'true',
      MONGODB_URI: developmentUri,
      SEED_PASSWORD: seedPassword
    })).not.toThrow();

    expect(() => assertDevelopmentSeedConfig(config, {
      NODE_ENV: 'production',
      ALLOW_DEV_SEED: 'true',
      SEED_PASSWORD: seedPassword
    })).toThrow(/NODE_ENV=development/);
  });

  it('rejects non-MongoDB connection URIs', () => {
    expect(() => parseEnvironment({
      NODE_ENV: 'development',
      MONGODB_URI: 'https://cluster.example/issuedesk_dev'
    })).toThrow(/MongoDB connection URI/);
  });

  it('rejects development and test databases in production mode', () => {
    for (const databaseName of ['issuedesk_dev', 'issuedesk_test']) {
      expect(() => parseEnvironment({
        NODE_ENV: 'production',
        MONGODB_URI: `mongodb+srv://cluster.example/${databaseName}`,
        CLIENT_ORIGIN: 'https://issuedesk.example.com'
      })).toThrow(/Production MONGODB_URI must not use/);
    }
  });

  it('accepts a separate production database', () => {
    expect(parseEnvironment({
      NODE_ENV: 'production',
      MONGODB_URI: 'mongodb+srv://cluster.example/issuedesk_prod',
      CLIENT_ORIGIN: 'https://issuedesk.example.com'
    }).mongoUri).toBe('mongodb+srv://cluster.example/issuedesk_prod');
  });
});
