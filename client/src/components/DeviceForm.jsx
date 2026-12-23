import { useState } from 'react';

const EMPTY = { name: '', type: '', location: '', serialNo: '', status: 'active' };
const FIELDS = [
  ['name', 'Name'],
  ['type', 'Type'],
  ['location', 'Location'],
  ['serialNo', 'Serial number'],
];

export default function DeviceForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || EMPTY);
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    const saved = await onSave(form);
    setSaving(false);
    if (saved && !initial) setForm(EMPTY);
  }

  return (
    <form className="card grid" onSubmit={submit}>
      {FIELDS.map(([key, label]) => (
        <input key={key} name={key} aria-label={label} placeholder={label} value={form[key]} onChange={change} required />
      ))}
      <select name="status" aria-label="Status" value={form.status} onChange={change}>
        <option value="active">Active</option>
        <option value="faulty">Faulty</option>
        <option value="retired">Retired</option>
      </select>
      <button disabled={saving}>{initial ? 'Save changes' : 'Add device'}</button>
      {initial && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
