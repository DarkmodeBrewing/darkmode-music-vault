CREATE TABLE IF NOT EXISTS tracks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  absolute_path TEXT NOT NULL UNIQUE,
  source_root TEXT NOT NULL,
  relative_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  extension TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  modified_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  sha256 TEXT,
  duration_seconds INTEGER,
  bitrate INTEGER,
  sample_rate INTEGER,
  channels INTEGER,
  codec TEXT,
  title TEXT,
  artist TEXT,
  album_artist TEXT,
  album TEXT,
  year INTEGER,
  track_number INTEGER,
  disc_number INTEGER,
  genre TEXT,
  comment TEXT,
  musicbrainz_track_id TEXT,
  musicbrainz_release_id TEXT,
  scan_status TEXT NOT NULL,
  last_scanned_at TEXT NOT NULL,
  is_missing INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS scan_errors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  absolute_path TEXT NOT NULL,
  error TEXT NOT NULL,
  created_at TEXT NOT NULL
);
