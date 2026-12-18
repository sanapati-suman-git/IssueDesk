import mongoose from 'mongoose';

const sprintStatuses = ['Planned', 'Active', 'Completed', 'Cancelled'];

const sprintSchema = new mongoose.Schema({
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 100
  },
  goal: {
    type: String,
    trim: true,
    maxlength: 2000,
    default: ''
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true,
    validate: {
      validator(value) {
        return !this.startDate || value > this.startDate;
      },
      message: 'Sprint end date must be after its start date.'
    }
  },
  status: {
    type: String,
    enum: sprintStatuses,
    required: true,
    default: 'Planned'
  },
  createdById: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  completedAt: {
    type: Date,
    default: null
  }
}, { timestamps: true });

sprintSchema.index({ workspaceId: 1, startDate: 1 });
sprintSchema.index({ workspaceId: 1, status: 1 });
sprintSchema.index(
  { workspaceId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'Active' },
    name: 'one_active_sprint_per_workspace'
  }
);

export const Sprint =
  mongoose.models.Sprint || mongoose.model('Sprint', sprintSchema);
