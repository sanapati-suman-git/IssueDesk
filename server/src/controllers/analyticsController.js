import { Issue } from '../models/Issue.js';
import { User } from '../models/User.js';

const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];

export async function getOverdueAnalytics(request, response, next) {
  try {
    const now = new Date();
    const workspaceId = request.workspaceId;

    const issues = await Issue.find({
      workspaceId,
      deletedAt: null,
      status: { $nin: ['Resolved', 'Closed'] },
      dueDate: { $lt: now }
    })
      .select('issueNumber title priority status dueDate assigneeId')
      .sort({ dueDate: 1 })
      .lean();

    const assigneeIds = [
      ...new Set(
        issues
          .filter(issue => issue.assigneeId)
          .map(issue => String(issue.assigneeId))
      )
    ];

    const users = assigneeIds.length
      ? await User.find({
          _id: { $in: assigneeIds },
          workspaceId,
          active: true
        }).select('name').lean()
      : [];

    const userMap = new Map(
      users.map(user => [String(user._id), user.name])
    );

    const byPriority = Object.fromEntries(
      PRIORITIES.map(priority => [priority, 0])
    );

    const assigneeGroups = new Map();

    const overdueIssues = issues.map(issue => {
      const assigneeId = issue.assigneeId
        ? String(issue.assigneeId)
        : null;

      const assigneeName = assigneeId
        ? userMap.get(assigneeId) || 'Inactive or unavailable user'
        : 'Unassigned';

      byPriority[issue.priority] =
        (byPriority[issue.priority] || 0) + 1;

      const groupKey = assigneeId && userMap.has(assigneeId)
        ? assigneeId
        : assigneeName;

      if (!assigneeGroups.has(groupKey)) {
        assigneeGroups.set(groupKey, {
          assigneeId: assigneeId && userMap.has(assigneeId)
            ? assigneeId
            : null,
          assigneeName,
          count: 0
        });
      }

      assigneeGroups.get(groupKey).count += 1;

      return {
        id: String(issue._id),
        issueNumber: issue.issueNumber,
        title: issue.title,
        priority: issue.priority,
        status: issue.status,
        dueDate: issue.dueDate,
        assigneeId,
        assigneeName,
        overdueDays: Math.max(
          1,
          Math.ceil((now.getTime() - new Date(issue.dueDate).getTime())
            / 86400000)
        )
      };
    });

    return response.status(200).json({
      success: true,
      data: {
        generatedAt: now,
        total: overdueIssues.length,
        byPriority,
        byAssignee: [...assigneeGroups.values()],
        issues: overdueIssues
      }
    });
  } catch (error) {
    next(error);
  }
}

import mongoose from 'mongoose';
import { Sprint } from '../models/Sprint.js';
import { SprintActivity } from '../models/SprintActivity.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';

const COMPLETED_STATUSES = new Set(['Resolved', 'Closed']);

export async function getSprintBurndown(request, response, next) {
  try {
    const { id } = request.params;

    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
    }

    const workspaceId = request.workspaceId;

    const sprint = await Sprint.findOne({
      _id: id,
      workspaceId
    }).lean();

    if (!sprint) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint not found.');
    }

    const membershipEvents = await SprintActivity.find({
      workspaceId,
      sprintId: sprint._id,
      action: { $in: ['sprint.issue_added', 'sprint.issue_removed'] }
    }).sort({ occurredAt: 1, _id: 1 }).lean();

    const issueIds = [
      ...new Set(
        membershipEvents
          .filter(event => event.issueId)
          .map(event => String(event.issueId))
      )
    ];

    const statusEvents = issueIds.length
      ? await ActivityLog.find({
          workspaceId,
          issueId: { $in: issueIds },
          action: 'issue.status_changed'
        }).sort({ createdAt: 1, _id: 1 }).lean()
      : [];

    const events = [];

    for (const event of membershipEvents) {
      if (!event.issueId) continue;

      events.push({
        type: event.action,
        issueId: String(event.issueId),
        occurredAt: new Date(event.occurredAt),
        status: event.statusSnapshot || null
      });
    }

    for (const event of statusEvents) {
      const statusChange = (event.changes || []).find(
        change => change.field === 'status'
      );

      if (!statusChange) continue;

      events.push({
        type: 'status.changed',
        issueId: String(event.issueId),
        occurredAt: new Date(event.createdAt),
        status: statusChange.after || null
      });
    }

    events.sort((a, b) =>
      a.occurredAt.getTime() - b.occurredAt.getTime()
    );

    const start = new Date(sprint.startDate);
    const finish = new Date(sprint.endDate);
    const now = new Date();

    const firstDay = Date.UTC(
      start.getUTCFullYear(),
      start.getUTCMonth(),
      start.getUTCDate()
    );

    const lastSprintDay = Date.UTC(
      finish.getUTCFullYear(),
      finish.getUTCMonth(),
      finish.getUTCDate()
    );

    const today = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate()
    );

    const lastDay = Math.min(lastSprintDay, today);

    const dailyData = [];
    const activeIssues = new Map();
    let eventIndex = 0;
    let trackingComplete = true;
    let firstTrackedAt = null;

    for (
      let day = firstDay;
      day <= lastDay;
      day += 86400000
    ) {
      const dayEnd = new Date(day + 86400000);

      while (
        eventIndex < events.length &&
        events[eventIndex].occurredAt < dayEnd
      ) {
        const event = events[eventIndex++];
        const issueId = event.issueId;

        if (event.type === 'sprint.issue_added') {
          if (event.status) {
            activeIssues.set(issueId, event.status);
            firstTrackedAt ??= event.occurredAt;
          } else {
            activeIssues.set(issueId, null);
            trackingComplete = false;
          }
        } else if (event.type === 'sprint.issue_removed') {
          activeIssues.delete(issueId);
        } else if (
          event.type === 'status.changed' &&
          activeIssues.has(issueId) &&
          event.status
        ) {
          activeIssues.set(issueId, event.status);
        }
      }

      let remaining = 0;
      let completed = 0;
      let untracked = 0;

      for (const status of activeIssues.values()) {
        if (!status) untracked += 1;
        else if (COMPLETED_STATUSES.has(status)) completed += 1;
        else remaining += 1;
      }

      dailyData.push({
        date: new Date(day).toISOString().slice(0, 10),
        remaining,
        completed,
        total: activeIssues.size,
        untracked
      });
    }

    // Start the chart at the first day with recorded sprint membership.
    // Earlier zero-scope days are excluded so they do not distort the trend.
    const firstTrackedIndex = dailyData.findIndex(point => point.total > 0);
    const trackedDailyData = firstTrackedIndex >= 0
      ? dailyData.slice(firstTrackedIndex)
      : [];

    const initialScope = trackedDailyData[0]?.total ?? 0;
    const trackingStartDay = firstTrackedIndex >= 0
      ? Date.parse(`${trackedDailyData[0].date}T00:00:00.000Z`)
      : firstDay;

    const remainingSprintDays = Math.max(
      1,
      Math.floor((lastSprintDay - trackingStartDay) / 86400000) + 1
    );

    const burndown = trackedDailyData.map((point, index) => ({
      ...point,
      idealRemaining: Number(
        Math.max(
          0,
          initialScope * (
            1 - index / Math.max(1, remainingSprintDays - 1)
          )
        ).toFixed(2)
      )
    }));

    return response.json({
      success: true,
      data: {
        sprint: {
          id: String(sprint._id),
          name: sprint.name,
          status: sprint.status,
          startDate: sprint.startDate,
          endDate: sprint.endDate
        },
        tracking: {
          complete: trackingComplete,
          firstTrackedAt,
          note: trackingComplete
            ? 'Membership and status history is available for tracked issues.'
            : 'Some sprint membership events have no initial status snapshot. Historical remaining work may be incomplete.'
        },
        summary: {
          totalDays: burndown.length,
          initialScope,
          remaining: burndown.at(-1)?.remaining ?? 0,
          completed: burndown.at(-1)?.completed ?? 0,
          currentRemaining: burndown.at(-1)?.remaining ?? 0,
          currentCompleted: burndown.at(-1)?.completed ?? 0,
          currentScope: burndown.at(-1)?.total ?? 0
        },
        burndown
      }
    });
  } catch (error) {
    next(error);
  }
}

