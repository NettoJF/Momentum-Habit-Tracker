export const initial = `
CREATE TABLE goals (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL,
  year INTEGER NOT NULL,
  start_date TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  archived_at TEXT,
  created_at TEXT NOT NULL
) STRICT;
CREATE INDEX idx_goals_year ON goals (year);

CREATE TABLE goal_targets (
  goal_id INTEGER NOT NULL REFERENCES goals (id) ON DELETE CASCADE,
  from_week TEXT NOT NULL,
  times_per_week INTEGER NOT NULL,
  PRIMARY KEY (goal_id, from_week)
) STRICT;

CREATE TABLE activities (
  id INTEGER PRIMARY KEY,
  goal_id INTEGER NOT NULL REFERENCES goals (id) ON DELETE CASCADE,
  scheduled_date TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  completed_at TEXT,
  note TEXT NOT NULL DEFAULT '',
  reminder_time TEXT,
  reminded_at TEXT
) STRICT;
CREATE INDEX idx_activities_date ON activities (scheduled_date);
CREATE INDEX idx_activities_goal ON activities (goal_id, scheduled_date);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
) STRICT;
`
