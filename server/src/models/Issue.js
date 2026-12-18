import mongoose from 'mongoose';

const priorities = ['Critical', 'High', 'Medium', 'Low'];
const statuses = ['Open', 'In Progress', 'Review', 'Resolved', 'Closed'];
const storyPointValues = [0, 1, 2, 3, 5, 8, 13];
const positiveSafeInteger = {
  validator: Number.isSafeInteger,
  message: '{PATH} must be a positive safe integer.'
};

const issueSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  issueNumber: {
    type: Number,
    required: true,
    min: 1000,
    validate: positiveSafeInteger
  },
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 10000, default: '' },
  priority: { type: String, enum: priorities, required: true, default: 'Medium' },
  storyPoints: { type: Number, enum: storyPointValues, default: 0 },
  status: { type: String, enum: statuses, required: true, default: 'Open' },
  dueDate: { type: Date },
  assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sprintId: { type: mongoose.Schema.Types.ObjectId, ref: 'Sprint', default: null },
  createdById: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  slaStartedAt: { type: Date, required: true },
  resolvedAt: { type: Date },
  closedAt: { type: Date },
  deletedAt: { type: Date },
  deletedById: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

issueSchema.index({ workspaceId: 1, issueNumber: 1 }, { unique: true });
issueSchema.index({ workspaceId: 1, status: 1 });
issueSchema.index({ workspaceId: 1, priority: 1 });
issueSchema.index({ workspaceId: 1, assigneeId: 1 });
issueSchema.index({ workspaceId: 1, dueDate: 1 });

export const Issue = mongoose.models.Issue || mongoose.model('Issue', issueSchema);

