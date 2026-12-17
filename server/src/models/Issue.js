import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, trim: true, maxlength: 3000, default: '' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['open', 'in-progress', 'resolved'], default: 'open' },
  priority: { type: String, enum: ['critical', 'high', 'medium', 'low'], default: 'medium' },
  type: { type: String, enum: ['bug', 'feature', 'task', 'improvement'], default: 'task' }
}, { timestamps: true });
issueSchema.index({ project: 1, status: 1, priority: 1 });
export default mongoose.model('Issue', issueSchema);
