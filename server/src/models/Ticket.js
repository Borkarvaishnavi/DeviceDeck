import mongoose from 'mongoose';

export const TICKET_STATUSES = ['open', 'in_progress', 'resolved'];
export const PRIORITIES = ['low', 'medium', 'high'];

const ticketSchema = new mongoose.Schema(
  {
    device: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    status: { type: String, enum: TICKET_STATUSES, default: 'open' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Ticket', ticketSchema);
