-- The site's own measurement (lib/shipsite-events.ts, POST /api/_site/events):
-- one row per page view, tool step, export and funnel event.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  sid TEXT,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS shipsite_events_created_at ON shipsite_events (created_at);
CREATE INDEX IF NOT EXISTS shipsite_events_name ON shipsite_events (name);
