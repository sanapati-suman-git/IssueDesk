
import { randomBytes } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { parseEnvironment } from '../config/env.js';
import { runSeed, seedDemoData } from '../scripts/seed.dev.js';

function fakeModel() {
  const documents = [];

  return {
    documents,
    async findOneAndUpdate(filter, update) {
      const existing = documents.find((document) => Object.entries(filter)
        .every(([key, value]) => document[key] === value));

      if (existing) {
        return existing;
      }

      const document = {
        _id: randomBytes(12).toString('hex'),
        ...update.$setOnInsert
      };

      documents.push(document);
      return document;
    }
  };
}

function fakeModels() {
  return {
    ActivityLog: fakeModel(),
    Comment: fakeModel(),
    Issue: fakeModel(),
    Notification: fakeModel(),
    User: fakeModel(),
    Workspace: fakeModel()
  };
}

describe('development seed safeguards', () => {
  it('refuses unsafe configuration before connecting', async () => {
    const seedPassword = randomBytes(32).toString('base64url');

    const source = {
      NODE_ENV: 'development',
      MONGODB_URI: 'mongodb+srv://cluster.example/issuedesk_dev',
      ALLOW_DEV_SEED: 'false',
      SEED_PASSWORD: seedPassword
    };

    const connect = vi.fn();
    const config = parseEnvironment(source);

    await expect(runSeed({
      config,
      source,
      connect
    })).rejects.toThrow(/ALLOW_DEV_SEED=true/);

    expect(connect).not.toHaveBeenCalled();
  });

  it('rejects production and wrong-database config before connecting', async () => {
    const seedPassword = randomBytes(32).toString('base64url');

    const validSource = {
      NODE_ENV: 'development',
      MONGODB_URI: 'mongodb+srv://cluster.example/issuedesk_dev',
      ALLOW_DEV_SEED: 'true',
      SEED_PASSWORD: seedPassword
    };

    const connect = vi.fn();

    const developmentDatabaseInProduction = {
      ...validSource,
      NODE_ENV: 'production',
      CLIENT_ORIGIN: 'https://issuedesk.example.com'
    };

    expect(() => parseEnvironment(developmentDatabaseInProduction))
      .toThrow(/Production MONGODB_URI must not use/);

    const validProductionSource = {
      ...validSource,
      NODE_ENV: 'production',
      MONGODB_URI: 'mongodb+srv://cluster.example/issuedesk_prod',
      CLIENT_ORIGIN: 'https://issuedesk.example.com'
    };

    await expect(runSeed({
      config: parseEnvironment(validProductionSource),
      source: validProductionSource,
      connect
    })).rejects.toThrow(/NODE_ENV=development/);

    await expect(runSeed({
      config: {
        ...parseEnvironment(validSource),
        mongoUri: 'mongodb+srv://cluster.example/issuedesk_prod'
      },
      source: {
        ...validSource,
        MONGODB_URI: 'mongodb+srv://cluster.example/issuedesk_prod'
      },
      connect
    })).rejects.toThrow(/issuedesk_dev/);

    expect(connect).not.toHaveBeenCalled();
  });

  it('rejects disagreement between the parsed config and source values', async () => {
    const seedPassword = randomBytes(32).toString('base64url');

    const source = {
      NODE_ENV: 'development',
      MONGODB_URI: 'mongodb+srv://cluster.example/issuedesk_dev',
      ALLOW_DEV_SEED: 'true',
      SEED_PASSWORD: seedPassword
    };

    const config = parseEnvironment(source);
    const connect = vi.fn();

    await expect(runSeed({
      config,
      source: {
        ...source,
        MONGODB_URI: 'mongodb+srv://cluster.example/issuedesk_other'
      },
      connect
    })).rejects.toThrow(/issuedesk_dev/);

    expect(connect).not.toHaveBeenCalled();
  });

  it('preserves a seed failure when database disconnection succeeds', async () => {
    const seedPassword = randomBytes(32).toString('base64url');

    const source = {
      NODE_ENV: 'development',
      MONGODB_URI: 'mongodb+srv://cluster.example/issuedesk_dev',
      ALLOW_DEV_SEED: 'true',
      SEED_PASSWORD: seedPassword
    };

    const seedError = new Error('seed operation failed');
    const models = fakeModels();

    models.Workspace.findOneAndUpdate = async () => {
      throw seedError;
    };

    const disconnect = vi.fn(async () => {});

    await expect(runSeed({
      config: parseEnvironment(source),
      source,
      connect: async () => {},
      disconnect,
      models,
      hash: async () => 'ephemeral-hash'
    })).rejects.toBe(seedError);

    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('preserves a database-disconnection failure after a successful seed', async () => {
    const seedPassword = randomBytes(32).toString('base64url');

    const source = {
      NODE_ENV: 'development',
      MONGODB_URI: 'mongodb+srv://cluster.example/issuedesk_dev',
      ALLOW_DEV_SEED: 'true',
      SEED_PASSWORD: seedPassword
    };

    const disconnectError = new Error('database close failed');

    const disconnect = vi.fn(async () => {
      throw disconnectError;
    });

    await expect(runSeed({
      config: parseEnvironment(source),
      source,
      connect: async () => {},
      disconnect,
      models: fakeModels(),
      hash: async () => 'ephemeral-hash'
    })).rejects.toBe(disconnectError);

    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('preserves seed and database-disconnection failures', async () => {
    const seedPassword = randomBytes(32).toString('base64url');

    const source = {
      NODE_ENV: 'development',
      MONGODB_URI: 'mongodb+srv://cluster.example/issuedesk_dev',
      ALLOW_DEV_SEED: 'true',
      SEED_PASSWORD: seedPassword
    };

    const config = parseEnvironment(source);
    const seedError = new Error('seed operation failed');
    const disconnectError = new Error('database close failed');
    const models = fakeModels();

    models.Workspace.findOneAndUpdate = async () => {
      throw seedError;
    };

    const disconnect = vi.fn(async () => {
      throw disconnectError;
    });

    let caught;

    try {
      await runSeed({
        config,
        source,
        connect: async () => {},
        disconnect,
        models,
        hash: async () => 'ephemeral-hash'
      });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(AggregateError);
    expect(caught.errors).toEqual([seedError, disconnectError]);
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('upserts only stable synthetic records and returns counts, not credentials', async () => {
    const models = fakeModels();
    const passwordHash = `ephemeral-hash-${randomBytes(12).toString('hex')}`;

    const first = await seedDemoData(
      models,
      passwordHash,
      new Date('2026-01-01T00:00:00Z')
    );

    const second = await seedDemoData(
      models,
      passwordHash,
      new Date('2026-02-01T00:00:00Z')
    );

    expect(first).toEqual({
      workspaces: 1,
      users: 5,
      issues: 18,
      comments: 5,
      activities: 18,
      notifications: 0
    });

    expect(second).toEqual(first);
    expect(models.Workspace.documents).toHaveLength(1);
    expect(models.User.documents).toHaveLength(5);
    expect(models.Issue.documents).toHaveLength(18);
    expect(models.Comment.documents).toHaveLength(5);
    expect(models.ActivityLog.documents).toHaveLength(18);
    expect(JSON.stringify(first)).not.toContain(passwordHash);
  });
});
