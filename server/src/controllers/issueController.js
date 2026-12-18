import mongoose from 'mongoose';
import { z } from 'zod';
import { Issue } from '../models/Issue.js';
import { Workspace } from '../models/Workspace.js';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';

const priorities = ['Critical', 'High', 'Medium', 'Low'];
const storyPointValues = [0, 1, 2, 3, 5, 8, 13];
const storyPointsSchema = z.number().int().refine(value => storyPointValues.includes(value), { message: 'Story points must be 0, 1, 2, 3, 5, 8, or 13.' });
const statuses = ['Open', 'In Progress', 'Review', 'Resolved', 'Closed'];

const createSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(10000).optional().default(''),
  priority: z.enum(priorities).optional().default('Medium'),
  storyPoints: storyPointsSchema.optional().default(0),
  dueDate: z.coerce.date().optional(),
  assigneeId: z.string().regex(/^[a-f\d]{24}$/i).optional()
});

const updateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(10000).optional(),
  priority: z.enum(priorities).optional(),
  storyPoints: storyPointsSchema.optional(),
  status: z.enum(statuses).optional(),
  dueDate: z.preprocess(
  value => value === null ? null : value,
  z.union([z.coerce.date(), z.null()])
).optional(),
  assigneeId: z.union([
    z.string().regex(/^[a-f\d]{24}$/i),
    z.null()
  ]).optional()
}).refine((value) => Object.keys(value).length > 0, {
  message: 'Provide at least one field to update.'
});

function userWorkspace(request) {
  return request.user.workspaceId;
}

function publicIssue(issue) {
  return {
    id: issue._id,
    issueNumber: issue.issueNumber,
    title: issue.title,
    description: issue.description,
    priority: issue.priority,
    storyPoints: issue.storyPoints ?? 0,
    status: issue.status,
    dueDate: issue.dueDate,
    assigneeId: issue.assigneeId,
    createdById: issue.createdById,
    createdAt: issue.createdAt,
    updatedAt: issue.updatedAt
  };
}

async function ensureAssignee(workspaceId, assigneeId, session) {
  if (!assigneeId) return null;

  const user = await User.findOne({
    _id: assigneeId,
    workspaceId,
    active: true
  }).session(session || null);

  if (!user) {
    throw new ApiError(
      400,
      'INVALID_ASSIGNEE',
      'Assignee must be an active member of this workspace.'
    );
  }

  return user._id;
}

async function writeActivity({
  workspaceId,
  issueId,
  actorId,
  action,
  changes = [],
  session
}) {
  await ActivityLog.create([{
    workspaceId,
    issueId,
    actorId,
    action,
    changes
  }], session ? { session } : {});
}

export async function createIssue(request, response, next) {
  let session;

  try {
    const input = createSchema.parse(request.validated?.body ?? request.body);
    const workspaceId = userWorkspace(request);
    const assigneeId = await ensureAssignee(workspaceId, input.assigneeId);

    session = await mongoose.startSession();
    let createdIssue;

    await session.withTransaction(async () => {
      const workspace = await Workspace.findOneAndUpdate(
        { _id: workspaceId },
        { $inc: { nextIssueNumber: 1 } },
        { new: true, session }
      );

      if (!workspace) {
        throw new ApiError(404, 'WORKSPACE_NOT_FOUND', 'Workspace not found.');
      }

      const [issue] = await Issue.create([{
        workspaceId,
        issueNumber: workspace.nextIssueNumber,
        title: input.title,
        description: input.description,
        priority: input.priority,
        storyPoints: input.storyPoints,
        dueDate: input.dueDate,
        assigneeId,
        createdById: request.user._id,
        slaStartedAt: new Date()
      }], { session });

      await writeActivity({
        workspaceId,
        issueId: issue._id,
        actorId: request.user._id,
        action: 'issue.created',
        changes: [{
          field: 'title',
          after: '[redacted]'
        }],
        session
      });

      createdIssue = issue;
    });

    return response.status(201).json({
      data: { issue: publicIssue(createdIssue) }
    });
  } catch (error) {
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}

export async function listIssues(request, response, next) {
  try {
    const page = Math.max(1, Number.parseInt(request.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(request.query.limit, 10) || 20));
    const filter = {
      workspaceId: userWorkspace(request),
      deletedAt: null
    };

    if (statuses.includes(request.query.status)) {
      filter.status = request.query.status;
    }

    if (priorities.includes(request.query.priority)) {
      filter.priority = request.query.priority;
    }

    if (request.query.assigneeId === 'unassigned') {
      filter.assigneeId = null;
    } else if (/^[a-f\d]{24}$/i.test(request.query.assigneeId || '')) {
      filter.assigneeId = request.query.assigneeId;
    }

    const [issues, total] = await Promise.all([
      Issue.find(filter)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Issue.countDocuments(filter)
    ]);

    return response.json({
      data: {
        issues,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getIssue(request, response, next) {
  try {
    const issue = await Issue.findOne({
      _id: request.params.id,
      workspaceId: userWorkspace(request),
      deletedAt: null
    }).lean();

    if (!issue) {
      throw new ApiError(404, 'ISSUE_NOT_FOUND', 'Issue not found.');
    }

    return response.json({ data: { issue } });
  } catch (error) {
    next(error);
  }
}

export async function updateIssue(request, response, next) {
  let session;

  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw new ApiError(404, 'ISSUE_NOT_FOUND', 'Issue not found.');
    }

    const input = updateSchema.parse(request.validated?.body ?? request.body);
    const workspaceId = userWorkspace(request);
    const issueId = request.params.id;
    const notificationEventId = new mongoose.Types.ObjectId().toString();

    session = await mongoose.startSession();
    let updatedIssue;

    await session.withTransaction(async () => {
      const issue = await Issue.findOne({
        _id: issueId,
        workspaceId,
        deletedAt: null
      }).session(session);

      if (!issue) {
        throw new ApiError(404, 'ISSUE_NOT_FOUND', 'Issue not found.');
      }

      const changes = [];

      if (input.assigneeId !== undefined) {
        const newAssignee = await ensureAssignee(
          workspaceId,
          input.assigneeId,
          session
        );

        if (String(issue.assigneeId || '') !== String(newAssignee || '')) {
          changes.push({
            field: 'assigneeId',
            before: issue.assigneeId?.toString() || null,
            after: newAssignee?.toString() || null
          });
          issue.assigneeId = newAssignee;
        }
      }

      for (const field of ['title', 'description', 'priority', 'storyPoints', 'status', 'dueDate']) {
        if (input[field] === undefined) continue;

        const before = field === 'storyPoints' ? (issue.storyPoints ?? 0) : (issue[field] ?? null);
        const after = input[field];

        const equal = field === 'dueDate'
          ? (before === null && after === null) ||
            (before && after && new Date(before).getTime() === new Date(after).getTime())
          : before === after;

        if (equal) continue;

        if (field === 'title' || field === 'description') {
          changes.push({
            field,
            before: '[redacted]',
            after: '[redacted]'
          });
        } else if (field === 'storyPoints') {
          changes.push({ field, before: String(before), after: String(after) });
        } else if (field === 'dueDate') {
          changes.push({
            field,
            before: before ? new Date(before).toISOString() : null,
            after: after ? new Date(after).toISOString() : null
          });
        } else {
          changes.push({ field, before, after });
        }

        issue[field] = after;
      }

      if (changes.length === 0) {
        updatedIssue = issue;
        return;
      }

      if (input.status === 'Resolved' && issue.status === 'Resolved') {
        issue.resolvedAt = issue.resolvedAt || new Date();
      } else if (input.status === 'Resolved') {
        issue.resolvedAt = new Date();
      } else if (input.status && input.status !== 'Resolved') {
        issue.resolvedAt = undefined;
      }

      if (input.status === 'Closed') {
        issue.closedAt = new Date();
      } else if (input.status && input.status !== 'Closed') {
        issue.closedAt = undefined;
      }

      await issue.save({ session });

      const action = changes.some((change) => change.field === 'status')
        ? 'issue.status_changed'
        : changes.some((change) => change.field === 'assigneeId')
          ? 'issue.assigned'
          : changes.some((change) => change.field === 'priority')
            ? 'issue.priority_changed'
            : 'issue.updated';

      await writeActivity({
        workspaceId,
        issueId: issue._id,
        actorId: request.user._id,
        action,
        changes,
        session
      });

      const notificationEvents = [];

      const assignmentChange = changes.find(
        (change) => change.field === 'assigneeId'
      );

      if (assignmentChange && issue.assigneeId) {
        notificationEvents.push({
          type: 'issue.assigned',
          recipients: [issue.assigneeId],
          message: `You were assigned ISSUE-${issue.issueNumber}: ${issue.title}`
        });
      }

      if (changes.some((change) => change.field === 'status')) {
        notificationEvents.push({
          type: 'issue.status_changed',
          recipients: [issue.createdById, issue.assigneeId].filter(Boolean),
          message: `ISSUE-${issue.issueNumber} status changed to ${issue.status}`
        });
      }

      const notificationDocuments = notificationEvents.flatMap((event) =>
        [...new Set(event.recipients.map(String))]
          .filter((recipientId) => recipientId !== String(request.user._id))
          .map((recipientId) => ({
            workspaceId,
            recipientId,
            issueId: issue._id,
            type: event.type,
            message: event.message,
            operationId: `${event.type}:${issue._id}:${notificationEventId}:${recipientId}`
          }))
      );

      if (notificationDocuments.length > 0) {
        await Notification.create(notificationDocuments, { session });
      }

      updatedIssue = issue;
    });

    return response.json({
      data: { issue: publicIssue(updatedIssue) }
    });
  } catch (error) {
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}

export async function deleteIssue(request, response, next) {
  let session;

  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw new ApiError(404, 'ISSUE_NOT_FOUND', 'Issue not found.');
    }

    session = await mongoose.startSession();
    let deleted = false;

    await session.withTransaction(async () => {
      const issue = await Issue.findOne({
        _id: request.params.id,
        workspaceId: userWorkspace(request),
        deletedAt: null
      }).session(session);

      if (!issue) {
        throw new ApiError(404, 'ISSUE_NOT_FOUND', 'Issue not found.');
      }

      issue.deletedAt = new Date();
      issue.deletedById = request.user._id;
      await issue.save({ session });

      await writeActivity({
        workspaceId: issue.workspaceId,
        issueId: issue._id,
        actorId: request.user._id,
        action: 'issue.deleted',
        session
      });

      deleted = true;
    });

    return response.json({
      data: { deleted }
    });
  } catch (error) {
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}




