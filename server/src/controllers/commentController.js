import { Comment } from "../models/Comment.js";
import { Issue } from "../models/Issue.js";
import { ActivityLog } from "../models/ActivityLog.js";
import { Notification } from "../models/Notification.js";

async function findWorkspaceIssue(request) {
  return Issue.findOne({
    _id: request.params.id,
    workspaceId: request.workspaceId,
    deletedAt: null
  })
    .select("_id issueNumber title createdById assigneeId")
    .lean();
}

export async function listIssueComments(request, response) {
  const issue = await findWorkspaceIssue(request);

  if (!issue) {
    return response.status(404).json({
      error: {
        code: "ISSUE_NOT_FOUND",
        message: "Issue not found."
      }
    });
  }

  const comments = await Comment.find({
    workspaceId: request.workspaceId,
    issueId: issue._id
  })
    .populate("authorId", "name")
    .sort({ createdAt: 1 })
    .lean();

  return response.json({
    data: { comments }
  });
}

export async function createIssueComment(request, response) {
  const issue = await findWorkspaceIssue(request);

  if (!issue) {
    return response.status(404).json({
      error: {
        code: "ISSUE_NOT_FOUND",
        message: "Issue not found."
      }
    });
  }

  const comment = await Comment.create({
    workspaceId: request.workspaceId,
    issueId: issue._id,
    authorId: request.user._id,
    body: request.validated.body.body
  });

  await ActivityLog.create({
    workspaceId: request.workspaceId,
    issueId: issue._id,
    actorId: request.user._id,
    action: "comment.added"
  });

  const recipients = [
    ...new Set(
      [issue.createdById, issue.assigneeId]
        .filter(Boolean)
        .map(String)
    )
  ].filter((recipientId) => recipientId !== String(request.user._id));

  if (recipients.length > 0) {
    await Notification.create(
      recipients.map((recipientId) => ({
        workspaceId: request.workspaceId,
        recipientId,
        issueId: issue._id,
        type: "comment.added",
        message: `New comment on ISSUE-${issue.issueNumber}: ${issue.title}`,
        operationId: `comment.added:${comment._id}:${recipientId}`
      }))
    );
  }

  const populatedComment = await Comment.findById(comment._id)
    .populate("authorId", "name")
    .lean();

  return response.status(201).json({
    data: { comment: populatedComment }
  });
}
