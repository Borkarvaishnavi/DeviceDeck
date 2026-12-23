import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  // Put the theme on <html> so CSS can react to it, and remember the choice
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <>
      <nav>
        <strong>DeviceDesk</strong>
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/devices">Devices</NavLink>
        <NavLink to="/tickets">Tickets</NavLink>
        <span className="spacer">{user.name}</span>
        <button className="secondary" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          {theme === 'light' ? 'Dark mode' : 'Light mode'}
        </button>
        <button className="secondary" onClick={logout}>Log out</button>
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  );
}
