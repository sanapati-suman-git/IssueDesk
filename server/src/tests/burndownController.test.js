import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Sprint } from '../models/Sprint.js';
import { SprintActivity } from '../models/SprintActivity.js';
import { ActivityLog } from '../models/ActivityLog.js';

import { getSprintBurndown } from '../controllers/analyticsController.js';

const workspaceId = '111111111111111111111111';
const sprintId = '222222222222222222222222';
const issueId = '333333333333333333333333';
const otherIssueId = '444444444444444444444444';

function createRequest(id = sprintId) {
  return {
    params: { id },
    workspaceId
  };
}

function createResponse() {
  const response = {};
  response.status = vi.fn(() => response);
  response.json = vi.fn(() => response);
  return response;
}

function mockSprint(sprint = {
  _id: sprintId,
  workspaceId,
  name: 'Burndown Test Sprint',
  status: 'Completed',
  startDate: new Date('2026-12-10T00:00:00.000Z'),
  endDate: new Date('2026-12-14T23:59:59.999Z')
}) {
  const query = {
    lean: vi.fn().mockResolvedValue(sprint)
  };

  vi.spyOn(Sprint, 'findOne').mockReturnValue(query);
  return query;
}

function mockSprintActivities(events = []) {
  const query = {
    sort: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(events)
  };

  vi.spyOn(SprintActivity, 'find').mockReturnValue(query);
  return query;
}

function mockStatusActivities(events = []) {
  const query = {
    sort: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(events)
  };

  vi.spyOn(ActivityLog, 'find').mockReturnValue(query);
  return query;
}

function membership(action, date, statusSnapshot = null, id = issueId) {
  return {
    action,
    issueId: id,
    statusSnapshot,
    occurredAt: new Date(date)
  };
}

function statusChange(date, before, after, id = issueId) {
  return {
    issueId: id,
    action: 'issue.status_changed',
    createdAt: new Date(date),
    changes: [
      { field: 'status', before, after }
    ]
  };
}

describe('sprint burndown controller', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('reconstructs daily remaining and completed work', async () => {
    mockSprint();

    mockSprintActivities([
      membership(
        'sprint.issue_added',
        '2026-12-10T09:00:00.000Z',
        'Open'
      )
    ]);

    mockStatusActivities([
      statusChange(
        '2026-12-12T10:00:00.000Z',
        'Open',
        'Resolved'
      ),
      statusChange(
        '2026-12-14T10:00:00.000Z',
        'Resolved',
        'Closed'
      )
    ]);

    const response = createResponse();
    const next = vi.fn();

    await getSprintBurndown(createRequest(), response, next);

    const result = response.json.mock.calls[0][0].data;

    expect(result.burndown).toHaveLength(5);

    expect(result.burndown.map(point => point.remaining))
      .toEqual([1, 1, 0, 0, 0]);

    expect(result.burndown.map(point => point.completed))
      .toEqual([0, 0, 1, 1, 1]);

    expect(result.summary.currentRemaining).toBe(0);
    expect(result.summary.currentCompleted).toBe(1);
    expect(result.tracking.complete).toBe(true);
    expect(next).not.toHaveBeenCalled();
  });

  it('counts reopened issues as remaining work again', async () => {
    mockSprint();

    mockSprintActivities([
      membership(
        'sprint.issue_added',
        '2026-12-10T09:00:00.000Z',
        'Open'
      )
    ]);

    mockStatusActivities([
      statusChange(
        '2026-12-11T10:00:00.000Z',
        'Open',
        'Resolved'
      ),
      statusChange(
        '2026-12-12T10:00:00.000Z',
        'Resolved',
        'In Progress'
      )
    ]);

    const response = createResponse();

    await getSprintBurndown(createRequest(), response, vi.fn());

    const points = response.json.mock.calls[0][0].data.burndown;

    expect(points.map(point => point.remaining))
      .toEqual([1, 0, 1, 1, 1]);

    expect(points.map(point => point.completed))
      .toEqual([0, 1, 0, 0, 0]);
  });

  it('handles issues added and removed during a sprint', async () => {
    mockSprint();

    mockSprintActivities([
      membership(
        'sprint.issue_added',
        '2026-12-10T09:00:00.000Z',
        'Open',
        issueId
      ),
      membership(
        'sprint.issue_added',
        '2026-12-11T09:00:00.000Z',
        'In Progress',
        otherIssueId
      ),
      membership(
        'sprint.issue_removed',
        '2026-12-12T09:00:00.000Z',
        null,
        issueId
      )
    ]);

    mockStatusActivities([]);

    const response = createResponse();

    await getSprintBurndown(createRequest(), response, vi.fn());

    const points = response.json.mock.calls[0][0].data.burndown;

    expect(points.map(point => point.total))
      .toEqual([1, 2, 1, 1, 1]);

    expect(points.map(point => point.remaining))
      .toEqual([1, 2, 1, 1, 1]);
  });

  it('reports incomplete tracking when an issue has no status snapshot', async () => {
    mockSprint();

    mockSprintActivities([
      membership(
        'sprint.issue_added',
        '2026-12-10T09:00:00.000Z',
        null
      )
    ]);

    mockStatusActivities([]);

    const response = createResponse();

    await getSprintBurndown(createRequest(), response, vi.fn());

    const result = response.json.mock.calls[0][0].data;

    expect(result.tracking.complete).toBe(false);
    expect(result.burndown[0].untracked).toBe(1);
    expect(result.burndown[0].remaining).toBe(0);
    expect(result.tracking.note).toContain('no initial status snapshot');
  });

  it('rejects invalid sprint IDs', async () => {
    const findOneSpy = vi.spyOn(Sprint, 'findOne');
    const response = createResponse();
    const next = vi.fn();

    await getSprintBurndown(
      createRequest('invalid-id'),
      response,
      next
    );

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 404,
        code: 'SPRINT_NOT_FOUND'
      })
    );

    expect(findOneSpy).not.toHaveBeenCalled();
  });

  it('scopes sprint lookup and activity queries to authenticated workspace', async () => {
    mockSprint();
    const membershipQuery = mockSprintActivities([]);
    mockStatusActivities([]);

    const response = createResponse();

    await getSprintBurndown(createRequest(), response, vi.fn());

    expect(Sprint.findOne).toHaveBeenCalledWith({
      _id: sprintId,
      workspaceId
    });

    expect(SprintActivity.find).toHaveBeenCalledWith(
      expect.objectContaining({
        workspaceId,
        sprintId,
        action: {
          $in: ['sprint.issue_added', 'sprint.issue_removed']
        }
      })
    );

    expect(membershipQuery.sort).toHaveBeenCalledWith({
      occurredAt: 1,
      _id: 1
    });
  });
});

