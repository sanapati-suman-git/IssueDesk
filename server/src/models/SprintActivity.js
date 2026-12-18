import mongoose from 'mongoose';

const sprintActivitySchema = new mongoose.Schema({
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true
  },
  sprintId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sprint',
    required: true
  },
  issueId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Issue',
    default: null
  },
  statusSnapshot: {
    type: String,
    enum: ['Open', 'In Progress', 'Review', 'Resolved', 'Closed'],
    default: null
  },
  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    enum: [
      'sprint.created',
      'sprint.started',
      'sprint.completed',
      'sprint.cancelled',
      'sprint.issue_added',
      'sprint.issue_removed'
    ],
    required: true
  },
  occurredAt: {
    type: Date,
    default: Date.now,
    required: true
  }
}, {
  timestamps: true,
  versionKey: false
});

sprintActivitySchema.index({
  workspaceId: 1,
  sprintId: 1,
  occurredAt: 1
});

sprintActivitySchema.index({
  workspaceId: 1,
  issueId: 1,
  occurredAt: 1
});

export const SprintActivity = mongoose.model(
  'SprintActivity',
  sprintActivitySchema
);

