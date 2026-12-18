import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Issue as IssueModel } from '../models/Issue.js';
import { Sprint as SprintModel } from '../models/Sprint.js';

import {
  createSprint,
  listSprints,
  getSprint,
  updateSprint,
  assignIssueToSprint,
  removeIssueFromSprint,
  setSprintActivityWriter
} from '../controllers/sprintController.js';
const workspaceId = '6b24126984bc64ec7f717ab3';
const userId = '6b244e5032a961ae08a9d513';
const sprintId = '6b244e5032a961ae08a9d514';

function responseMock() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis()
  };
}

function requestMock(overrides = {}) {
  return {
    user: { _id: userId, workspaceId, role: 'admin' },
    params: {},
    query: {},
    body: {},
    validated: {},
    ...overrides
  };
}

beforeEach(() => {
  vi.restoreAllMocks();

  vi.spyOn(SprintModel, 'create');
  vi.spyOn(SprintModel, 'find');
  vi.spyOn(SprintModel, 'findOne');
  vi.spyOn(SprintModel, 'findOneAndUpdate');

  vi.spyOn(IssueModel, 'findOneAndUpdate');
  vi.spyOn(IssueModel, 'findOne');

  setSprintActivityWriter(async () => ({}));
});

describe('Sprint controller', () => {
  it('creates a sprint inside the authenticated workspace', async () => {
    const sprint = { _id: sprintId, name: 'Sprint 1' };
    SprintModel.create.mockResolvedValue([sprint]);

    const req = requestMock({
      validated: {
        body: {
          name: 'Sprint 1',
          goal: 'Deliver core features',
          startDate: '2026-12-20',
          endDate: '2027-01-03'
        }
      }
    });
    const res = responseMock();
    const next = vi.fn();

    await createSprint(req, res, next);

    expect(SprintModel.create).toHaveBeenCalledWith([
      expect.objectContaining({
        name: 'Sprint 1',
        workspaceId,
        createdById: userId
      })
    ]);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      data: { sprint }
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('lists only sprints belonging to the authenticated workspace', async () => {
    const sprints = [{ _id: sprintId, name: 'Sprint 1' }];
    const lean = vi.fn().mockResolvedValue(sprints);
    const sort = vi.fn().mockReturnValue({ lean });
    SprintModel.find.mockReturnValue({ sort });

    const req = requestMock();
    const res = responseMock();
    const next = vi.fn();

    await listSprints(req, res, next);

    expect(SprintModel.find).toHaveBeenCalledWith({ workspaceId });
    expect(res.json).toHaveBeenCalledWith({
      data: { sprints }
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('does not return a sprint outside the authenticated workspace', async () => {
    const lean = vi.fn().mockResolvedValue(null);
    SprintModel.findOne.mockReturnValue({ lean });

    const req = requestMock({
      params: { id: sprintId }
    });
    const res = responseMock();
    const next = vi.fn();

    await getSprint(req, res, next);

    expect(SprintModel.findOne).toHaveBeenCalledWith({
      _id: sprintId,
      workspaceId
    });
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 404,
        code: 'SPRINT_NOT_FOUND'
      })
    );
  });

  it('rejects editing a sprint that is already active', async () => {
    SprintModel.findOne.mockResolvedValue({
      _id: sprintId,
      workspaceId,
      status: 'Active'
    });

    const req = requestMock({
      params: { id: sprintId },
      validated: {
        body: { name: 'Updated Sprint' }
      }
    });
    const res = responseMock();
    const next = vi.fn();

    await updateSprint(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 409,
        code: 'SPRINT_NOT_EDITABLE'
      })
    );
  });

  it('rejects a sprint with an invalid date range', async () => {
    const req = requestMock({
      validated: {
        body: {
          name: 'Invalid Sprint',
          startDate: '2027-01-10',
          endDate: '2027-01-01'
        }
      }
    });
    const res = responseMock();
    const next = vi.fn();

    await createSprint(req, res, next);

    expect(SprintModel.create).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ZodError' })
    );
  });
});



describe('Sprint issue assignment', () => {
  const issueId = '6b244e5032a961ae08a9d515';

  it('assigns an unassigned issue to a sprint', async () => {
    const sprint = { _id: sprintId, status: 'Active' };
    const issue = { _id: issueId, sprintId };

    SprintModel.findOne.mockResolvedValue(sprint);
    IssueModel.findOneAndUpdate.mockResolvedValue(issue);

    const req = requestMock({
      params: { id: sprintId },
      body: { issueId }
    });
    const res = responseMock();
    const next = vi.fn();

    await assignIssueToSprint(req, res, next);

    expect(IssueModel.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: issueId,
        workspaceId,
        deletedAt: null,
        sprintId: null
      }),
      { $set: { sprintId } },
      expect.objectContaining({ new: true })
    );
    expect(res.json).toHaveBeenCalledWith({ data: { issue } });
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects an issue already assigned to another sprint', async () => {
    SprintModel.findOne.mockResolvedValue({
      _id: sprintId,
      status: 'Active'
    });
    IssueModel.findOneAndUpdate.mockResolvedValue(null);
    IssueModel.findOne.mockReturnValue({
      select: vi.fn().mockResolvedValue({
        sprintId: '6b244e5032a961ae08a9d516'
      })
    });

    const req = requestMock({
      params: { id: sprintId },
      body: { issueId }
    });
    const next = vi.fn();

    await assignIssueToSprint(req, responseMock(), next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 409,
        code: 'ISSUE_ALREADY_ASSIGNED'
      })
    );
  });

  it('rejects assignment to a completed sprint', async () => {
    SprintModel.findOne.mockResolvedValue({
      _id: sprintId,
      status: 'Completed'
    });

    const req = requestMock({
      params: { id: sprintId },
      body: { issueId }
    });
    const next = vi.fn();

    await assignIssueToSprint(req, responseMock(), next);

    expect(IssueModel.findOneAndUpdate).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 409,
        code: 'SPRINT_NOT_ASSIGNABLE'
      })
    );
  });

  it('rejects an issue outside the authenticated workspace', async () => {
    SprintModel.findOne.mockResolvedValue({
      _id: sprintId,
      status: 'Active'
    });
    IssueModel.findOneAndUpdate.mockResolvedValue(null);
    IssueModel.findOne.mockReturnValue({
      select: vi.fn().mockResolvedValue(null)
    });

    const req = requestMock({
      params: { id: sprintId },
      body: { issueId }
    });
    const next = vi.fn();

    await assignIssueToSprint(req, responseMock(), next);

    expect(IssueModel.findOne).toHaveBeenCalledWith({
      _id: issueId,
      workspaceId,
      deletedAt: null
    });
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 404,
        code: 'ISSUE_NOT_FOUND'
      })
    );
  });

  it('removes an issue from its sprint', async () => {
    const issue = { _id: issueId, sprintId: null };

    SprintModel.findOne.mockResolvedValue({
      _id: sprintId,
      status: 'Active'
    });
    IssueModel.findOneAndUpdate.mockResolvedValue(issue);

    const req = requestMock({
      params: { id: sprintId, issueId }
    });
    const res = responseMock();
    const next = vi.fn();

    await removeIssueFromSprint(req, res, next);

    expect(IssueModel.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: issueId,
        workspaceId,
        sprintId,
        deletedAt: null
      }),
      { $set: { sprintId: null } },
      expect.objectContaining({ new: true })
    );
    expect(res.json).toHaveBeenCalledWith({ data: { issue } });
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects removing an issue that is not in the sprint', async () => {
    SprintModel.findOne.mockResolvedValue({
      _id: sprintId,
      status: 'Active'
    });
    IssueModel.findOneAndUpdate.mockResolvedValue(null);

    const req = requestMock({
      params: { id: sprintId, issueId }
    });
    const next = vi.fn();

    await removeIssueFromSprint(req, responseMock(), next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 404,
        code: 'SPRINT_ISSUE_NOT_FOUND'
      })
    );
  });
});








