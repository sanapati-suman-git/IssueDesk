import { randomBytes } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { withTransaction } from '../config/database.js';
import { EnvironmentError, loadTestEnvironment } from '../config/env.js';
import { Issue } from '../models/Issue.js';
import { User } from '../models/User.js';
import { Workspace } from '../models/Workspace.js';
import { hashSeedPassword } from '../scripts/seed.dev.js';
import { closeIsolatedTestDatabase, openIsolatedTestDatabase } from './setup.js';

let connected = false;
const rollbackSlug = `rollback-${Date.now()}`;
const uniqueSlug = `unique-${Date.now()}`;
let uniqueWorkspaceId;

let isolatedTestDatabaseAvailable = true;
try {
  loadTestEnvironment();
} catch (error) {
  if (
    error instanceof EnvironmentError
    && error.message === 'MONGODB_TEST_URI is required in test mode.'
  ) {
    isolatedTestDatabaseAvailable = false;
  } else {
    throw error;
  }
}

const describeWithTestDatabase = isolatedTestDatabaseAvailable ? describe : describe.skip;

describeWithTestDatabase('isolated MongoDB transactions', () => {
  beforeAll(async () => {
    await openIsolatedTestDatabase();
    connected = true;
  });

  afterAll(async () => {
    if (connected) {
      if (uniqueWorkspaceId) {
        await Issue.deleteMany({ workspaceId: uniqueWorkspaceId });
        await User.deleteMany({ workspaceId: uniqueWorkspaceId });
        await Workspace.deleteOne({ _id: uniqueWorkspaceId });
      }
      await Workspace.deleteOne({ slug: rollbackSlug });
      await closeIsolatedTestDatabase();
    }
  });

  it('rolls back writes when a transaction callback fails', async () => {
    await expect(withTransaction(async (session) => {
      await Workspace.create([{
        name: 'Rollback Test',
        slug: rollbackSlug
      }], { session });
      throw new Error('forced rollback');
    })).rejects.toThrow('forced rollback');

    expect(await Workspace.exists({ slug: rollbackSlug })).toBeNull();
  });

  it('enforces unique workspace, user, and issue indexes in the isolated database', async () => {
    await Workspace.init();
    await User.init();
    await Issue.init();
    const workspace = await Workspace.create({ name: 'Unique Index Test', slug: uniqueSlug });
    uniqueWorkspaceId = workspace._id;

    await expect(Workspace.create({ name: 'Duplicate', slug: uniqueSlug }))
      .rejects.toMatchObject({ code: 11000 });

    const passwordHash = await hashSeedPassword(randomBytes(32).toString('base64url'));
    const user = await User.create({
      workspaceId: workspace._id,
      name: 'Index Test User',
      email: 'index-test@issuedesk.test',
      passwordHash,
      role: 'member'
    });
    await expect(User.create({
      workspaceId: workspace._id,
      name: 'Duplicate Index Test User',
      email: 'index-test@issuedesk.test',
      passwordHash,
      role: 'member'
    })).rejects.toMatchObject({ code: 11000 });

    const issue = {
      workspaceId: workspace._id,
      issueNumber: 1001,
      title: 'Index Test Issue',
      priority: 'Medium',
      status: 'Open',
      createdById: user._id,
      slaStartedAt: new Date()
    };
    await Issue.create(issue);
    await expect(Issue.create({ ...issue, title: 'Duplicate Index Test Issue' }))
      .rejects.toMatchObject({ code: 11000 });
  });
});
