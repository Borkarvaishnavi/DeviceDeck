import Device from '../models/Device.js';
import Ticket from '../models/Ticket.js';

// Only these fields may be set by the client (never "owner")
const pick = ({ name, type, location, serialNo, status }) => ({
  name, type, location, serialNo, ...(status && { status }),
});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listDevices(req, res) {
  const filter = { owner: req.userId };
  const { search, status } = req.query;
  if (typeof status === 'string' && status) filter.status = status;
  if (typeof search === 'string' && search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { serialNo: pattern }, { location: pattern }];
  }
  res.json(await Device.find(filter).sort({ createdAt: -1 }));
}

export async function createDevice(req, res) {
  const device = await Device.create({ ...pick(req.body), owner: req.userId });
  res.status(201).json(device);
}

export async function updateDevice(req, res) {
  const device = await Device.findOneAndUpdate(
    { _id: req.params.id, owner: req.userId },
    pick(req.body),
    { returnDocument: 'after', runValidators: true }
  );
  if (!device) return res.status(404).json({ message: 'Device not found' });
  res.json(device);
}

export async function deleteDevice(req, res) {
  const device = await Device.findOneAndDelete({ _id: req.params.id, owner: req.userId });
  if (!device) return res.status(404).json({ message: 'Device not found' });
  await Ticket.deleteMany({ device: device._id }); // no orphan tickets
  res.status(204).end();
}
