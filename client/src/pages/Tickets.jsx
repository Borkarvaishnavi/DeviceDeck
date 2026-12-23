import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';

const EMPTY = { device: '', title: '', description: '', priority: 'medium' };

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [devices, setDevices] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [params] = useSearchParams();
  const [filter, setFilter] = useState(params.get('status') || '');
  const [priority, setPriority] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [t, d] = await Promise.all([
        api.get('/tickets', { params: { status: filter } }),
        api.get('/devices'),
      ]);
      setTickets(t.data);
      setDevices(d.data);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function create(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/tickets', form);
      setForm(EMPTY);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(id, status) {
    try {
      await api.patch(`/tickets/${id}/status`, { status });
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  // Priority and search are filtered in the browser; status is filtered by the API
  const visible = tickets.filter(
    (t) =>
      (!priority || t.priority === priority) &&
      t.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <h1>Tickets</h1>
      {error && <p className="error" role="alert">{error}</p>}

      <form className="card grid" onSubmit={create}>
        <select name="device" aria-label="Device" value={form.device} onChange={change} required>
          <option value="">Choose device</option>
          {devices.map((d) => <option key={d._id} value={d._id}>{d.name} ({d.serialNo})</option>)}
        </select>
        <input name="title" placeholder="Problem title" maxLength={100} value={form.title} onChange={change} required />
        <input name="description" placeholder="Details (optional)" maxLength={1000} value={form.description} onChange={change} />
        <select name="priority" aria-label="Priority" value={form.priority} onChange={change}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button disabled={saving}>Raise ticket</button>
      </form>

      <div className="toolbar">
        <select aria-label="Filter tickets" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All tickets</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
        </select>
        <select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input aria-label="Search tickets" placeholder="Search title" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? <p>Loading...</p> : visible.length === 0 ? <p>No tickets found.</p> : visible.map((t) => (
        <article className="card" key={t._id}>
          <h3>{t.title} <span className={`badge ${t.priority}`}>{t.priority}</span></h3>
          <p>{t.device?.name} ({t.device?.serialNo})</p>
          {t.description && <p>{t.description}</p>}
          <select aria-label={`Status of ${t.title}`} value={t.status} onChange={(e) => setStatus(t._id, e.target.value)}>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </article>
      ))}
    </>
  );
}
