import { describe, expect, it } from 'vitest';
import { SprintActivity } from '../models/SprintActivity.js';

describe('SprintActivity model', () => {
  const validData = () => ({
    workspaceId: new SprintActivity()._id,
    sprintId: new SprintActivity()._id,
    actorId: new SprintActivity()._id,
    action: 'sprint.created'
  });

  it('accepts a valid sprint lifecycle event', async () => {
    const activity = new SprintActivity(validData());

    await expect(activity.validate()).resolves.toBeUndefined();
    expect(activity.occurredAt).toBeInstanceOf(Date);
    expect(activity.issueId).toBeNull();
  });

  it('accepts an issue assignment event with an issue reference', async () => {
    const activity = new SprintActivity({
      ...validData(),
      action: 'sprint.issue_added',
      issueId: new SprintActivity()._id
    });

    await expect(activity.validate()).resolves.toBeUndefined();
  });

  it('rejects unsupported event actions', async () => {
    const activity = new SprintActivity({
      ...validData(),
      action: 'sprint.unknown'
    });

    await expect(activity.validate()).rejects.toThrow();
  });

  it('requires workspace, sprint, actor and action', async () => {
    const activity = new SprintActivity();

    await expect(activity.validate()).rejects.toThrow();
  });

  it('declares workspace-scoped sprint and issue history indexes', () => {
    const indexes = SprintActivity.schema.indexes();

    expect(indexes.some(([keys]) => (
      keys.workspaceId === 1 &&
      keys.sprintId === 1 &&
      keys.occurredAt === 1
    ))).toBe(true);

    expect(indexes.some(([keys]) => (
      keys.workspaceId === 1 &&
      keys.issueId === 1 &&
      keys.occurredAt === 1
    ))).toBe(true);
  });
});
