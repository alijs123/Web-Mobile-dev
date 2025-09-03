const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

function humanizeError(json) {
  if (!json) return "Unknown error";
  if (json.error?.fieldErrors || json.error?.formErrors) {
    const parts = [];
    const fe = json.error.fieldErrors || {};
    for (const k of Object.keys(fe)) {
      const msgs = fe[k]?.join("; ");
      if (msgs) parts.push(`${k}: ${msgs}`);
    }
    const form = json.error.formErrors?.join("; ");
    if (form) parts.push(form);
    return parts.join(" | ") || "Invalid input";
  }
  if (typeof json.error === "string") return json.error;
  try { return JSON.stringify(json); } catch { return "Request failed"; }
}

async function jsonOrThrow(r, label) {
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(humanizeError(j) || `${label} failed`);
  return j;
}

export async function register(email, name) {
  const r = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, name }),
  });
  return jsonOrThrow(r, "Register");
}

export async function login(email, password = "password123") {
  const r = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return jsonOrThrow(r, "Login"); // → { token, user: { id, email, role } }
}

export async function getEvents() {
  const r = await fetch(`${API_BASE}/api/events`);
  if (!r.ok) throw new Error(`Events HTTP ${r.status}`);
  return r.json();
}

export async function createTicket({ eventId, purchaserId }) {
  const r = await fetch(`${API_BASE}/api/tickets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventId, purchaserId }),
  });
  return jsonOrThrow(r, "Create ticket"); // { id }
}

export async function checkIn(ticketId) {
  const r = await fetch(`${API_BASE}/api/tickets/${ticketId}/checkin`, { method: "POST" });
  return jsonOrThrow(r, "Check-in"); // { id, status }
}
