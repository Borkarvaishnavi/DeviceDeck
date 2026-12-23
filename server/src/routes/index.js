import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import * as devices from '../controllers/deviceController.js';
import * as tickets from '../controllers/ticketController.js';
import { getStats } from '../controllers/statsController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as rules from '../validators/index.js';

const router = Router();

router.get('/health', (req, res) => res.json({ ok: true }));

router.post('/auth/register', rules.registerRules, validate, auth.register);
router.post('/auth/login', rules.loginRules, validate, auth.login);

// Every route below needs a valid token
router.use(requireAuth);

router.get('/devices', devices.listDevices);
router.post('/devices', rules.deviceRules, validate, devices.createDevice);
router.put('/devices/:id', rules.idRule, rules.deviceRules, validate, devices.updateDevice);
router.delete('/devices/:id', rules.idRule, validate, devices.deleteDevice);

router.get('/tickets', tickets.listTickets);
router.post('/tickets', rules.ticketRules, validate, tickets.createTicket);
router.patch('/tickets/:id/status', rules.idRule, rules.statusRules, validate, tickets.updateStatus);

router.get('/stats', getStats);

export default router;
