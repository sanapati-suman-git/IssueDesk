import mongoose from 'mongoose';

const types = Object.freeze([
  'issue.assigned',
  'issue.status_changed',
  'comment.added'
]);

const notificationSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  issueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Issue' },
  type: { type: String, enum: types, required: true },
  message: { type: String, required: true, trim: true, minlength: 1, maxlength: 500 },
  operationId: { type: String, trim: true, maxlength: 100 },
  readAt: { type: Date }
}, { timestamps: true });

notificationSchema.index({ workspaceId: 1, recipientId: 1, readAt: 1, createdAt: -1 });
notificationSchema.index(
  { workspaceId: 1, operationId: 1 },
  { unique: true, partialFilterExpression: { operationId: { $type: 'string' } } }
);

export const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
