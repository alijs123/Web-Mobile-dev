import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'

function App() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://localhost:4000/api/events')
      .then(r => r.json())
      .then(setEvents)
      .finally(() => setLoading(false))
  }, [])

  return (
    <main style={{ fontFamily: 'system-ui', margin: 24 }}>
      <h1>EventHub</h1>
      <p>Showcase demo: create events, issue tickets, and check in.</p>
      {loading ? <p>Loading…</p> : (
        <ul>
          {events.map(e => (
            <li key={e.id}>
              <strong>{e.name}</strong> — {new Date(e.starts_at).toLocaleString()} @ {e.venue || 'TBD'}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
