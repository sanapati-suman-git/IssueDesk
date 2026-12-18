import { ActivityLog } from "../models/ActivityLog.js";
import { Issue } from "../models/Issue.js";

export async function getIssueActivity(request, response) {
  const issue = await Issue.findOne({
    _id: request.params.id,
    workspaceId: request.workspaceId,
    deletedAt: null
  }).select("_id").lean();

  if (!issue) {
    return response.status(404).json({
      error: {
        code: "ISSUE_NOT_FOUND",
        message: "Issue not found."
      }
    });
  }

  const activities = await ActivityLog.find({
    workspaceId: request.workspaceId,
    issueId: issue._id
  })
    .populate("actorId", "name")
    .sort({ createdAt: -1 })
    .lean();

  return response.json({
    data: { activities }
  });
}
