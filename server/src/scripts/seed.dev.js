import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcrypt';
import { ActivityLog } from '../models/ActivityLog.js';
import { Comment } from '../models/Comment.js';
import { Issue } from '../models/Issue.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { Workspace } from '../models/Workspace.js';
import { closeDatabase, connectDatabase } from '../config/database.js';
import { assertDevelopmentSeedConfig, loadEnvironment } from '../config/env.js';

const userProfiles = [
  { name: 'Alex Chen', email: 'alex@issuedesk.test', role: 'admin' },
  { name: 'Jordan Lee', email: 'jordan@issuedesk.test', role: 'member' },
  { name: 'Morgan Patel', email: 'morgan@issuedesk.test', role: 'member' },
  { name: 'Taylor Kim', email: 'taylor@issuedesk.test', role: 'member' },
  { name: 'Casey Rivera', email: 'casey@issuedesk.test', role: 'member' }
];

const priorities = ['Critical', 'High', 'Medium', 'Low'];
const statuses = ['Open', 'In Progress', 'Review', 'Resolved', 'Closed'];

async function upsertOnInsert(Model, filter, document) {
  const result = await Model.findOneAndUpdate(
    filter,
    { $setOnInsert: document },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  if (!result) {
    throw new Error('A seed upsert did not return its document.');
  }
  return result;
}

export async function hashSeedPassword(password, hash = bcrypt.hash) {
  return hash(password, 12);
}

export async function seedDemoData(models, passwordHash, now = new Date()) {
  const workspace = await upsertOnInsert(models.Workspace, { slug: 'issuedesk-demo' }, {
    name: 'IssueDesk Demo',
    slug: 'issuedesk-demo',
    nextIssueNumber: 1018
  });

  const users = [];
  for (const profile of userProfiles) {
    users.push(await upsertOnInsert(models.User, {
      workspaceId: workspace._id,
      email: profile.email
    }, {
      workspaceId: workspace._id,
      name: profile.name,
      email: profile.email,
      passwordHash,
      role: profile.role,
      active: true,
      sessionVersion: 0
    }));
  }

  for (let index = 0; index < 18; index += 1) {
    const issueNumber = 1001 + index;
    const status = statuses[index % statuses.length];
    const createdAt = new Date(now.getTime() - (index + 1) * 24 * 60 * 60 * 1000);
    const dueDate = new Date(now.getTime() + (index % 2 === 0 ? 1 : -1) * (index + 1) * 24 * 60 * 60 * 1000);
    const resolvedAt = ['Resolved', 'Closed'].includes(status)
      ? new Date(createdAt.getTime() + 60 * 60 * 1000)
      : undefined;

    const issue = await upsertOnInsert(models.Issue, {
      workspaceId: workspace._id,
      issueNumber
    }, {
      workspaceId: workspace._id,
      issueNumber,
      title: `Demo issue ${issueNumber}`,
      description: 'Synthetic development-only seed issue.',
      priority: priorities[index % priorities.length],
      status,
      dueDate,
      assigneeId: users[(index + 1) % users.length]._id,
      createdById: users[0]._id,
      slaStartedAt: createdAt,
      resolvedAt,
      closedAt: status === 'Closed' ? new Date(createdAt.getTime() + 2 * 60 * 60 * 1000) : undefined
    });

    await upsertOnInsert(models.ActivityLog, {
      workspaceId: workspace._id,
      operationId: `seed:issue:${issueNumber}:created`
    }, {
      workspaceId: workspace._id,
      issueId: issue._id,
      actorId: users[0]._id,
      action: 'issue.created',
      operationId: `seed:issue:${issueNumber}:created`,
      changes: []
    });

    if (index < 5) {
      const author = users[(index + 1) % users.length];
      await upsertOnInsert(models.Comment, {
        workspaceId: workspace._id,
        issueId: issue._id,
        authorId: author._id,
        body: `Synthetic seed comment ${issueNumber}.`
      }, {
        workspaceId: workspace._id,
        issueId: issue._id,
        authorId: author._id,
        body: `Synthetic seed comment ${issueNumber}.`
      });
    }
  }

  return { workspaces: 1, users: users.length, issues: 18, comments: 5, activities: 18, notifications: 0 };
}

export async function runSeed({
  config = loadEnvironment(),
  source = process.env,
  connect = connectDatabase,
  disconnect = closeDatabase,
  models = { ActivityLog, Comment, Issue, Notification, User, Workspace },
  hash = hashSeedPassword
} = {}) {
  assertDevelopmentSeedConfig(config, source);
  const passwordHash = await hash(config.seedPassword);
  await connect(config);

  let summary;
  let seedFailed = false;
  let seedError;
  try {
    summary = await seedDemoData(models, passwordHash);
  } catch (error) {
    seedFailed = true;
    seedError = error;
  }

  let disconnectFailed = false;
  let disconnectError;
  try {
    await disconnect();
  } catch (error) {
    disconnectFailed = true;
    disconnectError = error;
  }

  if (seedFailed && disconnectFailed) {
    throw new AggregateError(
      [seedError, disconnectError],
      'Development seeding and database cleanup both failed.'
    );
  }
  if (seedFailed) {
    throw seedError;
  }
  if (disconnectFailed) {
    throw disconnectError;
  }

  return summary;
}

export function createEphemeralSeedPassword() {
  return randomBytes(32).toString('base64url');
}

const isMain = process.argv[1]
  && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  try {
    const summary = await runSeed();
    console.log(`Development seed complete: ${summary.users} users and ${summary.issues} issues.`);
  } catch (error) {
    const code = /^[A-Z0-9_]+$/.test(error.code || '') ? error.code : 'SEED_FAILED';
    console.error(`Development seed failed: ${code}`);
    process.exitCode = 1;
  }
}
