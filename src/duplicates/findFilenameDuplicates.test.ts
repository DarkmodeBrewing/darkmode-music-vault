import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import { describe, expect, it } from 'vitest';
import { createDatabase } from '../db/client.js';
import { duplicateCandidates, tracks } from '../db/schema.js';
import { findFilenameDuplicates } from './findFilenameDuplicates.js';

async function createTestDatabase() {
  const directory = await mkdtemp(path.join(tmpdir(), 'music-vault-filename-duplicates-'));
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

function trackValues(id: number, fileName: string) {
  return {
    id,
    absolutePath: `/music/${fileName}`,
    sourceRoot: '/music',
    relativePath: fileName,
    fileName,
    extension: path.extname(fileName).replace('.', '').toLowerCase(),
    fileSizeBytes: 5,
    modifiedAt: '2026-01-01T00:00:00.000Z',
    createdAt: '2026-01-01T00:00:00.000Z',
    scanStatus: 'scanned',
    lastScannedAt: '2026-01-01T00:00:00.000Z',
    isMissing: false,
  };
}

describe('findFilenameDuplicates', () => {
  it('stores normalized filename duplicate candidates once', async () => {
    const { database, directory } = await createTestDatabase();

    await database
      .insert(tracks)
      .values([
        trackValues(1, '01 - Song Title.mp3'),
        trackValues(2, '01_song title.flac'),
        trackValues(3, 'different-song.mp3'),
      ]);

    await expect(findFilenameDuplicates(database)).resolves.toEqual({ created: 1, existing: 0 });
    await expect(findFilenameDuplicates(database)).resolves.toEqual({ created: 0, existing: 1 });

    const rows = await database.select().from(duplicateCandidates);
    expect(rows).toMatchObject([
      { trackAId: 1, trackBId: 2, reason: 'same_filename_normalized', confidence: 60 },
    ]);

    await rm(directory, { recursive: true, force: true });
  });
});
