
import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { ActivityLog } from '../models/ActivityLog.js';
import { Comment } from '../models/Comment.js';
import { Issue } from '../models/Issue.js';
import { Sprint } from '../models/Sprint.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { Workspace } from '../models/Workspace.js';
import { hashSeedPassword } from '../scripts/seed.dev.js';

async function getValidationErrors(document) {
  try {
    await document.validate();
    return undefined;
  } catch (error) {
    return error.errors;
  }
}

describe('Mongoose foundation schemas', () => {
  it('declares the approved unique and workspace-scoped indexes', () => {
    expect(Workspace.schema.indexes().some(([keys, options]) => (
      keys.slug === 1 && options.unique
    ))).toBe(true);
    expect(User.schema.indexes().some(([keys, options]) => (
      keys.workspaceId === 1 && keys.email === 1 && options.unique
    ))).toBe(true);
    expect(Issue.schema.indexes().some(([keys, options]) => (
      keys.workspaceId === 1 && keys.issueNumber === 1 && options.unique
    ))).toBe(true);
    expect(Comment.schema.indexes().some(([keys]) => (
      keys.workspaceId === 1 && keys.issueId === 1 && keys.createdAt === 1
    ))).toBe(true);
    expect(ActivityLog.schema.indexes().some(([keys, options]) => (
      keys.workspaceId === 1 && keys.operationId === 1 && options.unique
    ))).toBe(true);
    expect(Notification.schema.indexes().some(([keys]) => (
      keys.workspaceId === 1 && keys.recipientId === 1 && keys.readAt === 1
    ))).toBe(true);
  });

  it('rejects invalid enums and hides password hashes from serialized users', async () => {
    const workspaceId = new Workspace()._id;
    const issue = new Issue({
      workspaceId,
      issueNumber: 1001,
      title: 'Invalid priority',
      priority: 'Urgent',
      status: 'Open',
      createdById: new Workspace()._id,
      slaStartedAt: new Date()
    });

    expect((await getValidationErrors(issue)).priority).toBeDefined();

    const password = randomBytes(32).toString('base64url');
    const passwordHash = await hashSeedPassword(password);
    const user = new User({
      workspaceId,
      name: 'Synthetic Seed User',
      email: 'seed@issuedesk.test',
      passwordHash,
      role: 'member'
    });

    expect(user.toJSON()).not.toHaveProperty('passwordHash');
    expect(user.toObject()).not.toHaveProperty('passwordHash');
  });

  it('requires safe integer issue counters and SLA targets', async () => {
    const workspace = new Workspace({
      name: 'Test Workspace',
      slug: 'test-workspace',
      nextIssueNumber: 1000.5,
      slaTargetsHours: {
        critical: 4.5,
        high: 8.5,
        medium: 24.5,
        low: 72.5
      }
    });

    const workspaceErrors = await getValidationErrors(workspace);
    const issue = new Issue({
      workspaceId: workspace._id,
      issueNumber: 1000.5,
      title: 'Decimal issue number',
      createdById: new User()._id,
      slaStartedAt: new Date()
    });

    expect(workspaceErrors.nextIssueNumber).toBeDefined();
    for (const target of ['critical', 'high', 'medium', 'low']) {
      expect(workspaceErrors[`slaTargetsHours.${target}`]).toBeDefined();
    }
    expect((await getValidationErrors(issue)).issueNumber).toBeDefined();
  });

  it('accepts only deliberately declared activity and notification events', async () => {
    const workspaceId = new Workspace()._id;
    const issueId = new Issue()._id;
    const actorId = new User()._id;
    const activity = new ActivityLog({
      workspaceId,
      issueId,
      actorId,
      action: 'arbitrary.user.event'
    });
    const notification = new Notification({
      workspaceId,
      recipientId: actorId,
      type: 'arbitrary.user.event',
      message: 'A planned event.'
    });

    expect((await getValidationErrors(activity)).action).toBeDefined();
    expect((await getValidationErrors(notification)).type).toBeDefined();

    expect(await getValidationErrors(new ActivityLog({
      workspaceId,
      issueId,
      actorId,
      action: 'issue.created'
    }))).toBeUndefined();

    expect(await getValidationErrors(new Notification({
      workspaceId,
      recipientId: actorId,
      type: 'issue.assigned',
      message: 'A planned event.'
    }))).toBeUndefined();
  });

  it('accepts only allowed ActivityLog fields and bounded field-specific snapshots', async () => {
    const workspaceId = new Workspace()._id;
    const issueId = new Issue()._id;
    const actorId = new User()._id;
    const accepted = new ActivityLog({
      workspaceId,
      issueId,
      actorId,
      action: 'issue.updated',
      changes: [
        { field: 'title', before: '[redacted]', after: '[redacted]' },
        { field: 'status', before: 'Open', after: 'Resolved' },
        { field: 'priority', before: 'Low', after: 'High' },
        { field: 'assigneeId', before: '0123456789abcdef01234567', after: null },
        { field: 'dueDate', before: '2026-12-16T00:00:00.000Z', after: null },
        { field: 'description', before: null, after: '[redacted]' }
      ]
    });

    expect(await getValidationErrors(accepted)).toBeUndefined();

    const invalidField = new ActivityLog({
      workspaceId,
      issueId,
      actorId,
      action: 'issue.updated',
      changes: [{ field: 'passwordHash', before: '[redacted]', after: '[redacted]' }]
    });
    const unredactedText = new ActivityLog({
      workspaceId,
      issueId,
      actorId,
      action: 'issue.updated',
      changes: [{ field: 'description', before: '[redacted]', after: 'private-value' }]
    });
    const invalidStatus = new ActivityLog({
      workspaceId,
      issueId,
      actorId,
      action: 'issue.updated',
      changes: [{ field: 'status', before: 'Open', after: 'arbitrary-value' }]
    });
    const oversizedValue = new ActivityLog({
      workspaceId,
      issueId,
      actorId,
      action: 'issue.updated',
      changes: [{ field: 'assigneeId', before: null, after: 'x'.repeat(1000) }]
    });

    expect((await getValidationErrors(invalidField))['changes.0.field']).toBeDefined();
    expect((await getValidationErrors(unredactedText))['changes.0.after']).toBeDefined();
    expect((await getValidationErrors(invalidStatus))['changes.0.after']).toBeDefined();
    expect((await getValidationErrors(oversizedValue))['changes.0.after']).toBeDefined();
  });

  it('allows seven distinct ActivityLog change fields and rejects duplicates', async () => {
    const workspaceId = new Workspace()._id;
    const issueId = new Issue()._id;
    const actorId = new User()._id;
    const changes = [
      { field: 'title', before: '[redacted]', after: '[redacted]' },
      { field: 'description', before: null, after: '[redacted]' },
      { field: 'status', before: 'Open', after: 'Resolved' },
      { field: 'priority', before: 'Low', after: 'High' },
      { field: 'assigneeId', before: '0123456789abcdef01234567', after: null },
      { field: 'dueDate', before: '2026-12-16T00:00:00.000Z', after: null },
      { field: 'storyPoints', before: '0', after: '5' }
    ];

    const createActivity = (activityChanges) => new ActivityLog({
      workspaceId,
      issueId,
      actorId,
      action: 'issue.updated',
      changes: activityChanges
    });

    expect(await getValidationErrors(createActivity(changes))).toBeUndefined();

    const duplicateEntries = await getValidationErrors(
      createActivity([changes[0], changes[0]])
    );

    expect(duplicateEntries.changes).toBeDefined();
  });
  it('rejects unbounded model values', async () => {
    const comment = new Comment({
      workspaceId: new Workspace()._id,
      issueId: new Issue()._id,
      authorId: new User()._id,
      body: 'x'.repeat(5001)
    });
    const notification = new Notification({
      workspaceId: new Workspace()._id,
      recipientId: new User()._id,
      type: 'comment.added',
      message: 'x'.repeat(501)
    });

    expect((await getValidationErrors(comment)).body).toBeDefined();
    expect((await getValidationErrors(notification)).message).toBeDefined();
  });
});

describe('Sprint model validation', () => {
  const validSprint = () => new Sprint({
    workspaceId: new Workspace()._id,
    name: 'Sprint 1',
    goal: 'Complete core issue management',
    startDate: new Date('2026-12-20T00:00:00.000Z'),
    endDate: new Date('2027-01-03T00:00:00.000Z'),
    createdById: new User()._id
  });

  it('accepts a valid planned sprint', async () => {
    const sprint = validSprint();

    expect(await getValidationErrors(sprint)).toBeUndefined();
    expect(sprint.status).toBe('Planned');
  });

  it('rejects an end date earlier than the start date', async () => {
    const sprint = validSprint();
    sprint.endDate = new Date('2026-12-19T00:00:00.000Z');

    expect((await getValidationErrors(sprint)).endDate).toBeDefined();
  });

  it('rejects invalid sprint statuses', async () => {
    const sprint = validSprint();
    sprint.status = 'In Progress';

    expect((await getValidationErrors(sprint)).status).toBeDefined();
  });

  it('declares workspace indexes and one active sprint constraint', () => {
    const indexes = Sprint.schema.indexes();

    expect(indexes.some(([keys]) => (
      keys.workspaceId === 1 && keys.status === 1
    ))).toBe(true);

    expect(indexes.some(([keys, options]) => (
      keys.workspaceId === 1 &&
      options.unique === true &&
      options.partialFilterExpression?.status === 'Active'
    ))).toBe(true);
  });
});
