import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

let mongo;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  // TEST_MONGO_URI lets you use your own MongoDB instead of the in-memory one
  let uri = process.env.TEST_MONGO_URI;
  if (!uri) {
    mongo = await MongoMemoryServer.create();
    uri = mongo.getUri();
  }
  await mongoose.connect(uri, { dbName: 'devicedesk_test' });
  await mongoose.connection.db.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
}, 120000);

beforeEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

const user = { name: 'Asha', email: 'asha@example.com', password: 'password123' };
const device = { name: 'Sensor 1', type: 'DHT22', location: 'Lab 2', serialNo: 'SN-001' };

async function login(overrides = {}) {
  const res = await request(app).post('/api/auth/register').send({ ...user, ...overrides });
  return { Authorization: `Bearer ${res.body.token}` };
}

describe('auth', () => {
  it('registers and logs in', async () => {
    await login();
    const res = await request(app).post('/api/auth/login').send(user);
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('rejects a duplicate email', async () => {
    await login();
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(409);
  });

  it('rejects a wrong password', async () => {
    await login();
    const res = await request(app).post('/api/auth/login').send({ ...user, password: 'nope' });
    expect(res.status).toBe(401);
  });

  it('blocks requests without a token', async () => {
    const res = await request(app).get('/api/devices');
    expect(res.status).toBe(401);
  });
});

describe('devices and tickets', () => {
  it('validates device input', async () => {
    const auth = await login();
    const res = await request(app).post('/api/devices').set(auth).send({ name: '' });
    expect(res.status).toBe(400);
  });

  it('rejects a duplicate serial number', async () => {
    const auth = await login();
    await request(app).post('/api/devices').set(auth).send(device);
    const res = await request(app).post('/api/devices').set(auth).send(device);
    expect(res.status).toBe(409);
  });

  it("stops a user touching another user's device", async () => {
    const owner = await login();
    const other = await login({ email: 'other@example.com' });
    const { body } = await request(app).post('/api/devices').set(owner).send(device);
    const edit = await request(app).put(`/api/devices/${body._id}`).set(other).send(device);
    const ticket = await request(app).post('/api/tickets').set(other).send({ device: body._id, title: 'x' });
    expect(edit.status).toBe(404);
    expect(ticket.status).toBe(404);
  });

  it('moves a ticket through its statuses, updates stats and cleans up', async () => {
    const auth = await login();
    const d = await request(app).post('/api/devices').set(auth).send(device);
    const t = await request(app).post('/api/tickets').set(auth).send({ device: d.body._id, title: 'No reading' });
    expect(t.body.status).toBe('open');

    const upd = await request(app).patch(`/api/tickets/${t.body._id}/status`).set(auth).send({ status: 'resolved' });
    expect(upd.body.status).toBe('resolved');

    const stats = await request(app).get('/api/stats').set(auth);
    expect(stats.body).toMatchObject({ devices: 1, resolved: 1, open: 0 });

    await request(app).delete(`/api/devices/${d.body._id}`).set(auth);
    const tickets = await request(app).get('/api/tickets').set(auth);
    expect(tickets.body).toHaveLength(0);
  });
});
