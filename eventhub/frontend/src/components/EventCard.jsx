// src/components/EventCard.jsx
import React from 'react';

export default function EventCard({ event }) {
  const dt = new Date(event.starts_at);
  const date = dt.toLocaleDateString();
  const time = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div style={styles.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h3 style={styles.title}>{event.name}</h3>
          <div style={styles.sub}>
            {date} • {time} • {event.venue || 'TBD'}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    border: '1px solid #e5e7eb',
    borderRadius: 12,
    padding: 16,
    background: '#fff',
  },
  title: { margin: 0, fontSize: 18 },
  sub: { color: '#6b7280', marginTop: 6 },
};
