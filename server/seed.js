const API = 'http://localhost:5000/api';
const user = { name: 'Demo User', email: 'demo@example.com', password: 'password123' };
let token = '';

async function send(path, body, method = 'POST') {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`${path}: ${data.message}`);
  return data;
}

// name, type, location, serial number, status
const devices = [
  ['Temperature Sensor', 'DHT22', 'Lab 1', 'SN-101', 'active'],
  ['Gas Sensor', 'MQ-2', 'Lab 1', 'SN-102', 'faulty'],
  ['Motion Sensor', 'PIR', 'Corridor', 'SN-103', 'active'],
  ['Controller Board', 'ESP32', 'Lab 2', 'SN-104', 'active'],
  ['Mini Computer', 'Raspberry Pi 4', 'Server Room', 'SN-105', 'active'],
  ['Distance Sensor', 'HC-SR04', 'Lab 2', 'SN-106', 'faulty'],
  ['Relay Module', '4-Channel', 'Lab 3', 'SN-107', 'active'],
  ['Arduino Board', 'Uno R3', 'Lab 3', 'SN-108', 'retired'],
  ['Humidity Sensor', 'BME280', 'Greenhouse', 'SN-109', 'active'],
  ['WiFi Router', 'TP-Link', 'Office', 'SN-110', 'faulty'],
];

// device number (0 = first), title, priority, status
const tickets = [
  [1, 'Wrong gas readings', 'high', 'open'],
  [5, 'No echo signal', 'medium', 'in_progress'],
  [9, 'Network keeps dropping', 'high', 'open'],
  [0, 'Sensor recalibration', 'low', 'resolved'],
];

({ token } = await send('/auth/register', user));

const ids = [];
for (const [name, type, location, serialNo, status] of devices) {
  const saved = await send('/devices', { name, type, location, serialNo, status });
  ids.push(saved._id);
}
for (const [index, title, priority, status] of tickets) {
  const saved = await send('/tickets', { device: ids[index], title, priority });
  if (status !== 'open') await send(`/tickets/${saved._id}/status`, { status }, 'PATCH');
}
console.log('Added 10 devices and 4 tickets');