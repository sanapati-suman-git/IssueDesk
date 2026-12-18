import mongoose from 'mongoose';

const actions = Object.freeze([
  'issue.created',
  'issue.updated',
  'issue.status_changed',
  'issue.priority_changed',
  'issue.assigned',
  'issue.deleted',
  'comment.added'
]);

const changeFields = Object.freeze([
  'title',
  'description',
  'status',
  'priority',
  'assigneeId',
  'dueDate',
  'storyPoints'
]);
const issueStatuses = Object.freeze(['Open', 'In Progress', 'Review', 'Resolved', 'Closed']);
const issuePriorities = Object.freeze(['Critical', 'High', 'Medium', 'Low']);
const issueStoryPoints = Object.freeze(['0', '1', '2', '3', '5', '8', '13']);
const redactedTextValue = '[redacted]';
const maxChanges = 7;

function isSafeChangeValue(value) {
  if (value == null) {
    return true;
  }
  if (typeof value !== 'string' || value.length > 40) {
    return false;
  }

  switch (this.field) {
    case 'title':
    case 'description':
      return value === redactedTextValue;
    case 'status':
      return issueStatuses.includes(value);
    case 'priority':
      return issuePriorities.includes(value);
    case 'assigneeId':
      return /^[a-f\d]{24}$/i.test(value);
    case 'storyPoints':
      return issueStoryPoints.includes(value);
    case 'dueDate':
      return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)
        && !Number.isNaN(Date.parse(value))
        && new Date(value).toISOString() === value;
    default:
      return false;
  }
}

const changeValueSchema = {
  type: String,
  maxlength: 40,
  validate: {
    validator: isSafeChangeValue,
    message: '{PATH} contains an unsupported audit value.'
  }
};

function hasValidChanges(changes) {
  return Array.isArray(changes)
    && changes.length <= maxChanges
    && new Set(changes.map((change) => change && change.field)).size === changes.length;
}

const activityLogSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  issueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Issue', required: true },
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, enum: actions, required: true },
  operationId: { type: String, trim: true, maxlength: 100 },
  changes: {
    type: [{
      field: { type: String, enum: changeFields, required: true },
      before: changeValueSchema,
      after: changeValueSchema
    }],
    validate: {
      validator: hasValidChanges,
      message: 'Changes must contain no more than six unique fields.'
    }
  }
}, { timestamps: true });

activityLogSchema.index({ workspaceId: 1, issueId: 1, createdAt: 1 });
activityLogSchema.index(
  { workspaceId: 1, operationId: 1 },
  { unique: true, partialFilterExpression: { operationId: { $type: 'string' } } }
);

export const ActivityLog = mongoose.models.ActivityLog || mongoose.model('ActivityLog', activityLogSchema);
