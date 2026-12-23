import mongoose from 'mongoose';

export const DEVICE_STATUSES = ['active', 'faulty', 'retired'];

const deviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    type: { type: String, required: true, trim: true, maxlength: 50 },
    location: { type: String, required: true, trim: true, maxlength: 80 },
    serialNo: { type: String, required: true, trim: true, maxlength: 50 },
    status: { type: String, enum: DEVICE_STATUSES, default: 'active' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

// A serial number must be unique per user, not across all users
deviceSchema.index({ owner: 1, serialNo: 1 }, { unique: true });

export default mongoose.model('Device', deviceSchema);
