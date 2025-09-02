-- Demo data (password hashes are placeholders)
INSERT INTO users (email, password_hash, role) VALUES
  ('admin@eventhub.dev', '$2b$10$hashhashhash', 'ADMIN'),
  ('staff@eventhub.dev', '$2b$10$hashhashhash', 'STAFF'),
  ('attendee@eventhub.dev', '$2b$10$hashhashhash', 'ATTENDEE')
ON CONFLICT DO NOTHING;

-- Sample event owned by admin
INSERT INTO events (owner_id, name, description, starts_at, ends_at, venue)
SELECT id, 'Launch Night', 'Showcase demo event', now() + interval '7 day', now() + interval '7 day' + interval '3 hour', 'Downtown Venue'
FROM users WHERE email='admin@eventhub.dev'
ON CONFLICT DO NOTHING;
