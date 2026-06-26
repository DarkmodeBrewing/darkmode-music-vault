import path from 'node:path';
import { stat } from 'node:fs/promises';
import { eq } from 'drizzle-orm';
import { scanErrors, tracks } from '../db/schema.js';
import type { MusicVaultDatabase } from '../db/client.js';
import type { MusicVaultConfig } from '../config/schema.js';
import { calculateChecksum } from './checksum.js';
import { readTrackMetadata } from './metadata.js';

export async function scanFile(
  database: MusicVaultDatabase,
  config: MusicVaultConfig,
  sourceRoot: string,
  absolutePath: string,
): Promise<'scanned' | 'skipped' | 'failed'> {
  const existingTrack = await database
    .select()
    .from(tracks)
    .where(eq(tracks.absolutePath, absolutePath))
    .get();
  if (existingTrack) return 'skipped';

  const scannedAt = new Date().toISOString();

  try {
    const fileStats = await stat(absolutePath);
    const metadata =
      config.scanner.readId3Tags || config.scanner.readAudioProperties
        ? await readTrackMetadata(absolutePath)
        : {};
    const sha256 = config.scanner.calculateChecksum
      ? await calculateChecksum(absolutePath)
      : undefined;

    await database.insert(tracks).values({
      absolutePath,
      sourceRoot,
      relativePath: path.relative(sourceRoot, absolutePath),
      fileName: path.basename(absolutePath),
      extension: path.extname(absolutePath).replace('.', '').toLowerCase(),
      fileSizeBytes: fileStats.size,
      modifiedAt: fileStats.mtime.toISOString(),
      createdAt: fileStats.birthtime.toISOString(),
      sha256,
      ...metadata,
      scanStatus: 'scanned',
      lastScannedAt: scannedAt,
      isMissing: false,
    });

    return 'scanned';
  } catch (error) {
    await database.insert(scanErrors).values({
      absolutePath,
      error: error instanceof Error ? error.message : String(error),
      createdAt: scannedAt,
    });
    return 'failed';
  }
}
