import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';

// [stats key, label, page to open when the card is clicked]
const CARDS = [
  ['devices', 'Devices', '/devices'],
  ['faulty', 'Faulty devices', '/devices?status=faulty'],
  ['open', 'Open tickets', '/tickets?status=open'],
  ['inProgress', 'In progress', '/tickets?status=in_progress'],
  ['resolved', 'Resolved', '/tickets?status=resolved'],
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/stats')
      .then((res) => setStats(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!stats) return <p>Loading...</p>;

  const total = stats.open + stats.inProgress + stats.resolved;
  const percent = total ? Math.round((stats.resolved / total) * 100) : 0;

  return (
    <>
      <h1>Dashboard</h1>
      <div className="grid">
        {CARDS.map(([key, label, link]) => (
          <Link className="card tile" key={key} to={link}>
            <div className="number">{stats[key]}</div>
            {label}
          </Link>
        ))}
      </div>
      <div className="card">
        <label htmlFor="resolved">Tickets resolved: {percent}%</label>
        <progress id="resolved" value={percent} max="100" />
      </div>
    </>
  );
}
