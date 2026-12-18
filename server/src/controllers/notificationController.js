import mongoose from "mongoose";
import { Notification } from "../models/Notification.js";

export async function listNotifications(request, response) {
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(request.query.limit, 10) || 20)
  );

  const filter = {
    workspaceId: request.user.workspaceId,
    recipientId: request.user._id
  };

  const [notifications, unreadCount] = await Promise.all([
    Notification.find(filter)
      .populate("issueId", "issueNumber title")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean(),

    Notification.countDocuments({
      ...filter,
      readAt: null
    })
  ]);

  return response.json({
    data: { notifications, unreadCount }
  });
}

export async function getUnreadCount(request, response) {
  const unreadCount = await Notification.countDocuments({
    workspaceId: request.user.workspaceId,
    recipientId: request.user._id,
    readAt: null
  });

  return response.json({ data: { unreadCount } });
}

export async function markNotificationRead(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(404).json({
      error: {
        code: "NOTIFICATION_NOT_FOUND",
        message: "Notification not found."
      }
    });
  }

  const notification = await Notification.findOneAndUpdate(
    {
      _id: request.params.id,
      workspaceId: request.user.workspaceId,
      recipientId: request.user._id
    },
    { $set: { readAt: new Date() } },
    { new: true }
  ).lean();

  if (!notification) {
    return response.status(404).json({
      error: {
        code: "NOTIFICATION_NOT_FOUND",
        message: "Notification not found."
      }
    });
  }

  return response.json({ data: { notification } });
}

export async function markAllNotificationsRead(request, response) {
  const result = await Notification.updateMany(
    {
      workspaceId: request.user.workspaceId,
      recipientId: request.user._id,
      readAt: null
    },
    { $set: { readAt: new Date() } }
  );

  return response.json({
    data: { modifiedCount: result.modifiedCount }
  });
}
