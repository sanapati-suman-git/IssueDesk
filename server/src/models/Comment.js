import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  issueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Issue', required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 }
}, { timestamps: true });

commentSchema.index({ workspaceId: 1, issueId: 1, createdAt: 1 });

export const Comment = mongoose.models.Comment || mongoose.model('Comment', commentSchema);
