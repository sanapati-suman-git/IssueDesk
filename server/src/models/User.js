import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  name: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 254,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'member'], required: true, default: 'member' },
  active: { type: Boolean, required: true, default: true },
  sessionVersion: { type: Number, required: true, default: 0, min: 0 }
}, {
  timestamps: true,
  toJSON: {
    transform(_document, value) {
      delete value.passwordHash;
      return value;
    }
  },
  toObject: {
    transform(_document, value) {
      delete value.passwordHash;
      return value;
    }
  }
});

userSchema.index({ workspaceId: 1, email: 1 }, { unique: true });

export const User = mongoose.models.User || mongoose.model('User', userSchema);
