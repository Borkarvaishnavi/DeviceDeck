import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import DeviceForm from '../components/DeviceForm.jsx';

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [search, setSearch] = useState('');
  const [params] = useSearchParams();
  const [status, setStatus] = useState(params.get('status') || '');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/devices', { params: { search, status } });
      setDevices(data);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  // Wait 300 ms after typing stops before searching
  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  async function save(form) {
    try {
      if (editing) await api.put(`/devices/${editing._id}`, form);
      else await api.post('/devices', form);
      setEditing(null);
      await load();
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    }
  }

  async function remove(device) {
    if (!window.confirm(`Delete ${device.name} and its tickets?`)) return;
    try {
      await api.delete(`/devices/${device._id}`);
      if (editing?._id === device._id) setEditing(null);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  // Downloads the devices currently shown as a CSV file
  function exportCsv() {
    const cell = (value) => {
      // A leading = + - @ could run as a formula in Excel, so neutralise it
      const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
      return `"${safe.replaceAll('"', '""')}"`;
    };
    const rows = [
      ['Name', 'Type', 'Location', 'Serial', 'Status'],
      ...devices.map((d) => [d.name, d.type, d.location, d.serialNo, d.status]),
    ];
    const csv = rows.map((row) => row.map(cell).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'devices.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <h1>Devices</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {/* key resets the form when we switch between add and edit */}
      <DeviceForm key={editing?._id || 'new'} initial={editing} onSave={save} onCancel={() => setEditing(null)} />

      <div className="toolbar">
        <input aria-label="Search" placeholder="Search name, serial, location" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="faulty">Faulty</option>
          <option value="retired">Retired</option>
        </select>
        <button className="secondary" onClick={exportCsv} disabled={devices.length === 0}>Export CSV</button>
      </div>

      {loading ? <p>Loading...</p> : devices.length === 0 ? <p>No devices found.</p> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Type</th><th>Location</th><th>Serial</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {devices.map((d) => (
                <tr key={d._id}>
                  <td>{d.name}</td><td>{d.type}</td><td>{d.location}</td><td>{d.serialNo}</td><td><span className={`badge ${d.status}`}>{d.status}</span></td>
                  <td>
                    <button className="secondary" onClick={() => setEditing(d)}>Edit</button>{' '}
                    <button className="danger" onClick={() => remove(d)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
