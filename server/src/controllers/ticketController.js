import Ticket, { TICKET_STATUSES } from '../models/Ticket.js';
import Device from '../models/Device.js';

export async function listTickets(req, res) {
  const filter = { owner: req.userId };
  if (TICKET_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  const tickets = await Ticket.find(filter)
    .populate('device', 'name serialNo')
    .sort({ createdAt: -1 });
  res.json(tickets);
}

export async function createTicket(req, res) {
  const { device, title, description, priority } = req.body;
  // The device must belong to the logged-in user
  if (!(await Device.exists({ _id: device, owner: req.userId }))) {
    return res.status(404).json({ message: 'Device not found' });
  }
  const ticket = await Ticket.create({ device, title, description, priority, owner: req.userId });
  res.status(201).json(await ticket.populate('device', 'name serialNo'));
}

export async function updateStatus(req, res) {
  const ticket = await Ticket.findOneAndUpdate(
    { _id: req.params.id, owner: req.userId },
    { status: req.body.status },
    { returnDocument: 'after' }
  ).populate('device', 'name serialNo');
  if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
  res.json(ticket);
}
