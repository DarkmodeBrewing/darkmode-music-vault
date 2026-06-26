import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const tracks = sqliteTable(
  'tracks',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    absolutePath: text('absolute_path').notNull(),
    sourceRoot: text('source_root').notNull(),
    relativePath: text('relative_path').notNull(),
    fileName: text('file_name').notNull(),
    extension: text('extension').notNull(),
    fileSizeBytes: integer('file_size_bytes').notNull(),
    modifiedAt: text('modified_at').notNull(),
    createdAt: text('created_at').notNull(),
    sha256: text('sha256'),
    durationSeconds: integer('duration_seconds'),
    bitrate: integer('bitrate'),
    sampleRate: integer('sample_rate'),
    channels: integer('channels'),
    codec: text('codec'),
    title: text('title'),
    artist: text('artist'),
    albumArtist: text('album_artist'),
    album: text('album'),
    year: integer('year'),
    trackNumber: integer('track_number'),
    discNumber: integer('disc_number'),
    genre: text('genre'),
    comment: text('comment'),
    musicBrainzTrackId: text('musicbrainz_track_id'),
    musicBrainzReleaseId: text('musicbrainz_release_id'),
    scanStatus: text('scan_status').notNull(),
    lastScannedAt: text('last_scanned_at').notNull(),
    isMissing: integer('is_missing', { mode: 'boolean' }).notNull().default(false),
  },
  (table) => ({ absolutePathIdx: uniqueIndex('tracks_absolute_path_idx').on(table.absolutePath) }),
);

export const duplicateCandidates = sqliteTable(
  'duplicate_candidates',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    trackAId: integer('track_a_id')
      .notNull()
      .references(() => tracks.id),
    trackBId: integer('track_b_id')
      .notNull()
      .references(() => tracks.id),
    reason: text('reason').notNull(),
    confidence: integer('confidence').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => ({
    pairReasonIdx: uniqueIndex('duplicate_candidates_pair_reason_idx').on(
      table.trackAId,
      table.trackBId,
      table.reason,
    ),
  }),
);

export const scanErrors = sqliteTable('scan_errors', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  absolutePath: text('absolute_path').notNull(),
  error: text('error').notNull(),
  createdAt: text('created_at').notNull(),
});
