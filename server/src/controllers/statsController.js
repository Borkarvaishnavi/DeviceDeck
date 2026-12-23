import Device from '../models/Device.js';
import Ticket from '../models/Ticket.js';

export async function getStats(req, res) {
  const owner = req.userId;
  const [devices, faulty, open, inProgress, resolved] = await Promise.all([
    Device.countDocuments({ owner }),
    Device.countDocuments({ owner, status: 'faulty' }),
    Ticket.countDocuments({ owner, status: 'open' }),
    Ticket.countDocuments({ owner, status: 'in_progress' }),
    Ticket.countDocuments({ owner, status: 'resolved' }),
  ]);
  res.json({ devices, faulty, open, inProgress, resolved });
}
