import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../api/client.js';

export default function AuthPage() {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await authenticate(mode, form);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <main className="narrow">
      <h1>DeviceDesk</h1>
      <form className="card stack" onSubmit={submit}>
        <h2>{isRegister ? 'Create account' : 'Log in'}</h2>
        {error && <p className="error" role="alert">{error}</p>}
        {isRegister && <input name="name" placeholder="Name" value={form.name} onChange={change} required />}
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
        <input name="password" type="password" placeholder="Password" minLength={isRegister ? 8 : undefined} value={form.password} onChange={change} required />
        <button disabled={busy}>{busy ? 'Please wait...' : isRegister ? 'Register' : 'Log in'}</button>
        <button type="button" className="link" onClick={() => { setMode(isRegister ? 'login' : 'register'); setError(''); }}>
          {isRegister ? 'I already have an account' : 'Create a new account'}
        </button>
      </form>
    </main>
  );
}
