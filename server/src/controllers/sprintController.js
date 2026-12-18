import mongoose from 'mongoose';
import { z } from 'zod';
import { Sprint } from '../models/Sprint.js';
import { Issue } from '../models/Issue.js';
import { SprintActivity } from '../models/SprintActivity.js';
import { ApiError } from '../utils/ApiError.js';

const createSchema = z.object({
  name: z.string().trim().min(1).max(100),
  goal: z.string().trim().max(2000).optional().default(''),
  startDate: z.coerce.date(),
  endDate: z.coerce.date()
}).refine(value => value.endDate > value.startDate, {
  message: 'End date must be after start date.',
  path: ['endDate']
});

const updateSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  goal: z.string().trim().max(2000).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional()
}).refine(value => Object.keys(value).length > 0, {
  message: 'Provide at least one field to update.'
});

function workspaceId(request) {
  return request.user.workspaceId;
}

let sprintActivityWriter = event => SprintActivity.create(event);

export function setSprintActivityWriter(writer) {
  if (typeof writer !== 'function') {
    throw new TypeError('Sprint activity writer must be a function.');
  }

  sprintActivityWriter = writer;
}

async function recordSprintActivity(request, sprint, action, issueId = null, statusSnapshot = null) {
  await sprintActivityWriter({
    workspaceId: workspaceId(request),
    sprintId: sprint._id,
    issueId,
    statusSnapshot,
    actorId: request.user._id,
    action,
    occurredAt: new Date()
  });
}

function handleDuplicateActiveSprint(error) {
  if (error?.code === 11000) {
    return new ApiError(
      409,
      'ACTIVE_SPRINT_EXISTS',
      'This workspace already has an active sprint.'
    );
  }
  return error;
}

export async function createSprint(request, response, next) {
  try {
    const input = createSchema.parse(request.validated?.body ?? request.body);

    const [sprint] = await Sprint.create([{
      ...input,
      workspaceId: workspaceId(request),
      createdById: request.user._id
    }]);

    await recordSprintActivity(request, sprint, 'sprint.created');
    return response.status(201).json({ data: { sprint } });
  } catch (error) {
    next(handleDuplicateActiveSprint(error));
  }
}

export async function listSprints(request, response, next) {
  try {
    const filter = { workspaceId: workspaceId(request) };

    if (['Planned', 'Active', 'Completed', 'Cancelled'].includes(request.query.status)) {
      filter.status = request.query.status;
    }

    const sprints = await Sprint.find(filter)
      .sort({ startDate: -1, createdAt: -1 })
      .lean();

    return response.json({ data: { sprints } });
  } catch (error) {
    next(error);
  }
}

export async function getSprint(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
    }

    const sprint = await Sprint.findOne({
      _id: request.params.id,
      workspaceId: workspaceId(request)
    }).lean();

    if (!sprint) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
    }

    const issues = await Issue.find({
      workspaceId: workspaceId(request),
      sprintId: sprint._id,
      deletedAt: null
    }).sort({ updatedAt: -1 }).lean();

    return response.json({
      data: {
        sprint,
        issues,
        progress: {
          total: issues.length,
          completed: issues.filter(issue =>
            ['Resolved', 'Closed'].includes(issue.status)
          ).length
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function updateSprint(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
    }

    const input = updateSchema.parse(request.validated?.body ?? request.body);

    const sprint = await Sprint.findOne({
      _id: request.params.id,
      workspaceId: workspaceId(request)
    });

    if (!sprint) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
    }

    if (sprint.status !== 'Planned') {
      throw new ApiError(
        409,
        'SPRINT_NOT_EDITABLE',
        'Only planned sprints can be edited.'
      );
    }

    const nextStart = input.startDate ?? sprint.startDate;
    const nextEnd = input.endDate ?? sprint.endDate;

    if (nextEnd <= nextStart) {
      throw new ApiError(
        400,
        'INVALID_SPRINT_DATES',
        'End date must be after start date.'
      );
    }

    Object.assign(sprint, input);
    await sprint.save();

    return response.json({ data: { sprint } });
  } catch (error) {
    next(error);
  }
}

export async function startSprint(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
    }

    const sprint = await Sprint.findOneAndUpdate(
      {
        _id: request.params.id,
        workspaceId: workspaceId(request),
        status: 'Planned'
      },
      { $set: { status: 'Active', completedAt: null } },
      { new: true, runValidators: true }
    );

    if (!sprint) {
      const existing = await Sprint.findOne({
        _id: request.params.id,
        workspaceId: workspaceId(request)
      }).select('status');

      if (!existing) {
        throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
      }

      throw new ApiError(
        409,
        'SPRINT_NOT_STARTABLE',
        'Only planned sprints can be started.'
      );
    }

    await recordSprintActivity(request, sprint, 'sprint.started');
    return response.json({ data: { sprint } });
  } catch (error) {
    next(handleDuplicateActiveSprint(error));
  }
}

export async function completeSprint(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
    }

    const sprint = await Sprint.findOneAndUpdate(
      {
        _id: request.params.id,
        workspaceId: workspaceId(request),
        status: 'Active'
      },
      { $set: { status: 'Completed', completedAt: new Date() } },
      { new: true, runValidators: true }
    );

    if (!sprint) {
      const existing = await Sprint.findOne({
        _id: request.params.id,
        workspaceId: workspaceId(request)
      }).select('status');

      if (!existing) {
        throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
      }

      throw new ApiError(
        409,
        'SPRINT_NOT_COMPLETABLE',
        'Only active sprints can be completed.'
      );
    }

    await recordSprintActivity(request, sprint, 'sprint.completed');
    return response.json({ data: { sprint } });
  } catch (error) {
    next(error);
  }
}

export async function cancelSprint(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
    }

    const sprint = await Sprint.findOneAndUpdate(
      {
        _id: request.params.id,
        workspaceId: workspaceId(request),
        status: { $in: ['Planned', 'Active'] }
      },
      { $set: { status: 'Cancelled' } },
      { new: true, runValidators: true }
    );

    if (!sprint) {
      const existing = await Sprint.findOne({
        _id: request.params.id,
        workspaceId: workspaceId(request)
      }).select('status');

      if (!existing) {
        throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
      }

      throw new ApiError(
        409,
        'SPRINT_NOT_CANCELLABLE',
        'This sprint cannot be cancelled.'
      );
    }

    await recordSprintActivity(request, sprint, 'sprint.cancelled');
    return response.json({ data: { sprint } });
  } catch (error) {
    next(error);
  }
}

export async function assignIssueToSprint(request, response, next) {
  try {
    const { id, issueId } = {
      id: request.params.id,
      issueId: request.body.issueId
    };

    if (
      !mongoose.isValidObjectId(id) ||
      !mongoose.isValidObjectId(issueId)
    ) {
      throw new ApiError(404, 'RESOURCE_NOT_FOUND', 'Sprint or issue not found.');
    }

    const sprint = await Sprint.findOne({
      _id: id,
      workspaceId: workspaceId(request)
    });

    if (!sprint) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
    }

    if (!['Planned', 'Active'].includes(sprint.status)) {
      throw new ApiError(
        409,
        'SPRINT_NOT_ASSIGNABLE',
        'Issues can only be assigned to planned or active sprints.'
      );
    }

    const issue = await Issue.findOneAndUpdate(
      {
        _id: issueId,
        workspaceId: workspaceId(request),
        deletedAt: null,
        sprintId: null
      },
      { $set: { sprintId: sprint._id } },
      { new: true, runValidators: true }
    );

    if (!issue) {
      const existingIssue = await Issue.findOne({
        _id: issueId,
        workspaceId: workspaceId(request),
        deletedAt: null
      }).select('sprintId');

      if (!existingIssue) {
        throw new ApiError(404, 'ISSUE_NOT_FOUND', 'Issue not found.');
      }

      throw new ApiError(
        409,
        'ISSUE_ALREADY_ASSIGNED',
        'This issue is already assigned to a sprint.'
      );
    }

    await recordSprintActivity(request, sprint, 'sprint.issue_added', issue._id, issue.status);
    return response.json({ data: { issue } });
  } catch (error) {
    next(error);
  }
}

export async function removeIssueFromSprint(request, response, next) {
  try {
    const { id, issueId } = request.params;

    if (
      !mongoose.isValidObjectId(id) ||
      !mongoose.isValidObjectId(issueId)
    ) {
      throw new ApiError(404, 'RESOURCE_NOT_FOUND', 'Sprint or issue not found.');
    }

    const sprint = await Sprint.findOne({
      _id: id,
      workspaceId: workspaceId(request)
    });

    if (!sprint) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
    }

    if (!['Planned', 'Active'].includes(sprint.status)) {
      throw new ApiError(
        409,
        'SPRINT_NOT_EDITABLE',
        'Issues cannot be removed from a completed or cancelled sprint.'
      );
    }

    const issue = await Issue.findOneAndUpdate(
      {
        _id: issueId,
        workspaceId: workspaceId(request),
        sprintId: sprint._id,
        deletedAt: null
      },
      { $set: { sprintId: null } },
      { new: true, runValidators: true }
    );

    if (!issue) {
      throw new ApiError(
        404,
        'SPRINT_ISSUE_NOT_FOUND',
        'Issue was not found in this sprint.'
      );
    }

    await recordSprintActivity(request, sprint, 'sprint.issue_removed', issue._id);
    return response.json({ data: { issue } });
  } catch (error) {
    next(error);
  }
}



