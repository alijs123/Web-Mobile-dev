// src/components/TicketTools.jsx
import React, { useState } from 'react';
import QRCode from 'qrcode';
import { createTicket, checkIn } from '../api';

export default function TicketTools({ event, attendeeId }) {
  const [ticketId, setTicketId] = useState('');
  const [qr, setQr] = useState('');
  const [status, setStatus] = useState('idle'); // idle | creating | ready | checking
  const [error, setError] = useState('');

  async function makeTicket() {
    if (!attendeeId) {
      const msg = 'You must log in or create an account before creating a ticket.';
      setError(msg);
      alert(msg); // popup for clarity
      return;
    }
    try {
      setStatus('creating');
      setError('');
      const { id } = await createTicket({ eventId: event.id, purchaserId: attendeeId });
      setTicketId(id);
      const dataUrl = await QRCode.toDataURL(id, { margin: 1, width: 220 });
      setQr(dataUrl);
      setStatus('ready');
    } catch (e) {
      setError(e?.message || 'Failed to create ticket');
      setStatus('idle');
    }
  }

  async function quickCheckIn() {
    if (!ticketId) return;
    try {
      setStatus('checking');
      setError('');
      const res = await checkIn(ticketId);
      alert(`Checked in: ${res.id} → ${res.status}`);
      setStatus('ready');
    } catch (e) {
      setError(e?.message || 'Check-in failed');
      setStatus('ready');
    }
  }

  return (
    <div style={wrap}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          style={btn}
          onClick={makeTicket} // always clickable
          disabled={status === 'creating'}
        >
          {status === 'creating' ? 'Creating…' : 'Create Ticket'}
        </button>

        {!attendeeId && (
          <span style={{ color: '#6b7280' }}>
            (Must log in or create an account)
          </span>
        )}

        {ticketId && (
          <>
            <button
              style={btnGhost}
              onClick={quickCheckIn}
              disabled={status === 'checking'}
            >
              {status === 'checking' ? 'Checking…' : 'Test Check-in'}
            </button>
            <code style={{ color: '#6b7280' }}>{ticketId}</code>
          </>
        )}
      </div>

      {qr && (
        <div
          style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 16 }}
        >
          <img
            src={qr}
            alt="Ticket QR"
            width={220}
            height={220}
            style={{ border: '1px solid #e5e7eb', borderRadius: 8 }}
          />
          <div style={{ color: '#6b7280' }}>
            Scan this QR with the mobile app to mark as USED.
          </div>
        </div>
      )}

      {error && <div style={errBox}>⚠️ {error}</div>}
    </div>
  );
}

// inline styles
const wrap = {
  marginTop: 12,
  border: '1px dashed #e5e7eb',
  borderRadius: 12,
  padding: 12,
  background: '#fafafa',
};
const btn = {
  background: '#111827',
  color: '#fff',
  border: 'none',
  padding: '8px 12px',
  borderRadius: 8,
  cursor: 'pointer',
};
const btnGhost = {
  background: '#fff',
  color: '#111827',
  border: '1px solid #e5e7eb',
  padding: '8px 12px',
  borderRadius: 8,
  cursor: 'pointer',
};
const errBox = {
  marginTop: 8,
  color: '#991b1b',
  background: '#fee2e2',
  border: '1px solid #fecaca',
  borderRadius: 8,
  padding: 8,
};
