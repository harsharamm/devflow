import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  key: { type: String, required: true, trim: true, uppercase: true, match: /^[A-Z][A-Z0-9]{1,7}$/ },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  status: { type: String, enum: ['planning', 'active', 'on-hold', 'completed'], default: 'planning' },
  deadline: { type: Date, default: null },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
projectSchema.index({ owner: 1, key: 1 }, { unique: true });
export default mongoose.model('Project', projectSchema);
