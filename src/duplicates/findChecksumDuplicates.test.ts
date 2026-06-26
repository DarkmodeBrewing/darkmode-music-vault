import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import { describe, expect, it } from 'vitest';
import { createDatabase } from '../db/client.js';
import { duplicateCandidates, tracks } from '../db/schema.js';
import { findChecksumDuplicates } from './findChecksumDuplicates.js';

async function createTestDatabase() {
  const directory = await mkdtemp(path.join(tmpdir(), 'music-vault-duplicates-'));
  const databasePath = path.join(directory, 'music-vault.db');
  const sqlite = new Database(databasePath);
  const migration = await readFile(
    new URL('../db/migrations/0001_initial.sql', import.meta.url),
    'utf8',
  );
  sqlite.exec(migration);
  sqlite.close();
  return { directory, database: createDatabase(databasePath) };
}

function trackValues(id: number, sha256?: string | null) {
  return {
    id,
    absolutePath: `/music/track-${id}.mp3`,
    sourceRoot: '/music',
    relativePath: `track-${id}.mp3`,
    fileName: `track-${id}.mp3`,
    extension: 'mp3',
    fileSizeBytes: 5,
    modifiedAt: '2026-01-01T00:00:00.000Z',
    createdAt: '2026-01-01T00:00:00.000Z',
    sha256,
    scanStatus: 'scanned',
    lastScannedAt: '2026-01-01T00:00:00.000Z',
    isMissing: false,
  };
}

describe('findChecksumDuplicates', () => {
  it('stores exact checksum duplicate candidates once', async () => {
    const { database, directory } = await createTestDatabase();

    await database
      .insert(tracks)
      .values([
        trackValues(1, 'same-checksum'),
        trackValues(2, 'same-checksum'),
        trackValues(3, 'different-checksum'),
        trackValues(4, null),
      ]);

    await expect(findChecksumDuplicates(database)).resolves.toEqual({ created: 1, existing: 0 });
    await expect(findChecksumDuplicates(database)).resolves.toEqual({ created: 0, existing: 1 });

    const rows = await database.select().from(duplicateCandidates);
    expect(rows).toMatchObject([
      { trackAId: 1, trackBId: 2, reason: 'same_checksum', confidence: 100 },
    ]);

    await rm(directory, { recursive: true, force: true });
  });
});
