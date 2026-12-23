import { body, param } from 'express-validator';
import { DEVICE_STATUSES } from '../models/Device.js';
import { TICKET_STATUSES, PRIORITIES } from '../models/Ticket.js';

const text = (field, label, max) =>
  body(field)
    .isString().withMessage(`${label} is required`)
    .bail()
    .trim()
    .notEmpty().withMessage(`${label} is required`)
    .isLength({ max }).withMessage(`${label} must be at most ${max} characters`);

const email = body('email').isEmail().withMessage('Enter a valid email').bail().toLowerCase();

export const registerRules = [
  text('name', 'Name', 60),
  email,
  body('password')
    .isString()
    .isLength({ min: 8, max: 72 }).withMessage('Password must be 8 to 72 characters'),
];

export const loginRules = [
  email,
  body('password').isString().notEmpty().withMessage('Password is required'),
];

export const idRule = [param('id').isMongoId().withMessage('Invalid id')];

export const deviceRules = [
  text('name', 'Name', 80),
  text('type', 'Type', 50),
  text('location', 'Location', 80),
  text('serialNo', 'Serial number', 50),
  body('status').optional().isIn(DEVICE_STATUSES).withMessage('Invalid status'),
];

export const ticketRules = [
  body('device').isMongoId().withMessage('Choose a device'),
  text('title', 'Title', 100),
  body('description').optional().isString().isLength({ max: 1000 }).withMessage('Description is too long'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Invalid priority'),
];

export const statusRules = [body('status').isIn(TICKET_STATUSES).withMessage('Invalid status')];
