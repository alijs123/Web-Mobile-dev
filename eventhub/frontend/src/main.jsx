// src/main.jsx
import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import EventCard from './components/EventCard';
import TicketTools from './components/TicketTools';
import { getEvents, login, register } from './api';

function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch(e => setErr(String(e.message || e)))
      .finally(() => setLoading(false));
  }, []);

  async function handleRegister() {
    const email = prompt('Enter email to register as ATTENDEE');
    if (!email) return;
    try {
      const res = await register(email, email);
      alert(`Registered: ${res.user.email}`);
    } catch (e) {
      alert(String(e.message || e));
    }
  }

  async function handleLogin() {
    const email = prompt('Enter your email (registered)');
    if (!email) return;
    try {
      const res = await login(email, 'password123');
      setUser(res.user);
      localStorage.setItem('user', JSON.stringify(res.user));
    } catch (e) {
      alert(String(e.message || e));
    }
  }

  function handleLogout() {
    setUser(null);
    localStorage.removeItem('user');
  }

  return (
    <main style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto', maxWidth: 880, margin: '32px auto', padding: '0 16px' }}>
      <header style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0 }}>EventHub</h1>
          <div style={{ color: '#6b7280' }}>Create tickets, show QR, scan with mobile.</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {!user ? (
            <>
              <button onClick={handleRegister}>Register</button>
              <button onClick={handleLogin}>Login</button>
            </>
          ) : (
            <>
              <span style={{ color: '#6b7280' }}>{user.email} ({user.role})</span>
              <button onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
      </header>

      {loading && <div>Loading events…</div>}
      {err && <div style={{ color: '#991b1b' }}>Error: {err}</div>}

      {!loading && !err && (
        events.length === 0
          ? <div>No events yet.</div>
          : (
            <div style={{ display: 'grid', gap: 12 }}>
              {events.map(ev => (
                <section key={ev.id} style={{ marginBottom: 12 }}>
                  <EventCard event={ev} />
                  <TicketTools event={ev} attendeeId={user?.id} />
                </section>
              ))}
            </div>
          )
      )}
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
