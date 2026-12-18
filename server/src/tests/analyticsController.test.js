import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Issue } from '../models/Issue.js';
import { User } from '../models/User.js';
import { getOverdueAnalytics } from '../controllers/analyticsController.js';

const workspaceId = '111111111111111111111111';
const userId = '222222222222222222222222';

function createRequest() {
  return { workspaceId };
}

function createResponse() {
  const response = {};
  response.status = vi.fn(() => response);
  response.json = vi.fn(() => response);
  return response;
}

function mockIssueQuery(issues) {
  const query = {
    select: vi.fn(() => query),
    sort: vi.fn(() => query),
    lean: vi.fn().mockResolvedValue(issues)
  };
  vi.spyOn(Issue, 'find').mockReturnValue(query);
  return query;
}

function mockUserQuery(users = []) {
  const query = {
    select: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(users)
  };
  vi.spyOn(User, 'find').mockReturnValue(query);
  return query;
}

describe('overdue analytics controller', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns an empty overdue summary when no issues are overdue', async () => {
    mockIssueQuery([]);
    mockUserQuery();

    const request = createRequest();
    const response = createResponse();
    const next = vi.fn();

    await getOverdueAnalytics(request, response, next);

    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({
      success: true,
      data: expect.objectContaining({
        total: 0,
        byPriority: {
          Critical: 0,
          High: 0,
          Medium: 0,
          Low: 0
        },
        byAssignee: [],
        issues: []
      })
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('uses the authenticated workspace and overdue issue filters', async () => {
    const query = mockIssueQuery([]);
    mockUserQuery();

    const response = createResponse();

    await getOverdueAnalytics(createRequest(), response, vi.fn());

    expect(Issue.find).toHaveBeenCalledWith(
      expect.objectContaining({
        workspaceId,
        deletedAt: null,
        status: { $nin: ['Resolved', 'Closed'] },
        dueDate: expect.objectContaining({ $lt: expect.any(Date) })
      })
    );

    expect(query.select).toHaveBeenCalled();
    expect(query.sort).toHaveBeenCalledWith({ dueDate: 1 });
  });

  it('calculates overdue days and groups issues by priority and assignee', async () => {
    const now = Date.now();

    const issues = [
      {
        _id: '333333333333333333333333',
        issueNumber: 1001,
        title: 'Critical issue',
        priority: 'Critical',
        status: 'Open',
        dueDate: new Date(now - 2 * 86400000),
        assigneeId: userId
      },
      {
        _id: '444444444444444444444444',
        issueNumber: 1002,
        title: 'Unassigned issue',
        priority: 'High',
        status: 'In Progress',
        dueDate: new Date(now - 3600000),
        assigneeId: null
      }
    ];

    mockIssueQuery(issues);
    mockUserQuery([
      { _id: userId, name: 'Test Member' }
    ]);

    const response = createResponse();
    const next = vi.fn();

    await getOverdueAnalytics(createRequest(), response, next);

    const result = response.json.mock.calls[0][0].data;

    expect(result.total).toBe(2);
    expect(result.byPriority).toEqual({
      Critical: 1,
      High: 1,
      Medium: 0,
      Low: 0
    });

    expect(result.byAssignee).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          assigneeName: 'Test Member',
          count: 1
        }),
        expect.objectContaining({
          assigneeName: 'Unassigned',
          count: 1
        })
      ])
    );

    expect(result.issues[0].overdueDays).toBeGreaterThanOrEqual(2);
    expect(result.issues[1].overdueDays).toBe(1);
    expect(next).not.toHaveBeenCalled();
  });

  it('handles database errors through the error middleware', async () => {
    const databaseError = new Error('Database unavailable');

    vi.spyOn(Issue, 'find').mockImplementation(() => {
      throw databaseError;
    });

    const response = createResponse();
    const next = vi.fn();

    await getOverdueAnalytics(createRequest(), response, next);

    expect(next).toHaveBeenCalledWith(databaseError);
    expect(response.json).not.toHaveBeenCalled();
  });
});
