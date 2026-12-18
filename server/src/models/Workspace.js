import mongoose from 'mongoose';

const positiveSafeInteger = {
  validator: Number.isSafeInteger,
  message: '{PATH} must be a positive safe integer.'
};

const workspaceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  slug: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 80,
    match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/
  },
  inviteCodeHash: { type: String, select: false },
  nextIssueNumber: {
    type: Number,
    required: true,
    default: 1000,
    min: 1000,
    validate: positiveSafeInteger
  },
  slaTargetsHours: {
    critical: { type: Number, default: 4, min: 1, validate: positiveSafeInteger },
    high: { type: Number, default: 8, min: 1, validate: positiveSafeInteger },
    medium: { type: Number, default: 24, min: 1, validate: positiveSafeInteger },
    low: { type: Number, default: 72, min: 1, validate: positiveSafeInteger }
  }
}, { timestamps: true });

workspaceSchema.index({ slug: 1 }, { unique: true });

export const Workspace = mongoose.models.Workspace || mongoose.model('Workspace', workspaceSchema);
