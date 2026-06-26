import { and, eq, isNotNull, lt } from 'drizzle-orm';
import { alias } from 'drizzle-orm/sqlite-core';
import { duplicateCandidates, tracks } from '../db/schema.js';
import type { MusicVaultDatabase } from '../db/client.js';

export interface DuplicateDetectionSummary {
  created: number;
  existing: number;
}

export async function findChecksumDuplicates(
  database: MusicVaultDatabase,
): Promise<DuplicateDetectionSummary> {
  const duplicateTrack = alias(tracks, 'duplicate_track');
  const candidates = await database
    .select({
      trackAId: tracks.id,
      trackBId: duplicateTrack.id,
    })
    .from(tracks)
    .innerJoin(
      duplicateTrack,
      and(
        eq(tracks.sha256, duplicateTrack.sha256),
        lt(tracks.id, duplicateTrack.id),
        isNotNull(tracks.sha256),
      ),
    );

  const summary: DuplicateDetectionSummary = { created: 0, existing: 0 };

  for (const candidate of candidates) {
    const existingCandidate = await database
      .select({ id: duplicateCandidates.id })
      .from(duplicateCandidates)
      .where(
        and(
          eq(duplicateCandidates.trackAId, candidate.trackAId),
          eq(duplicateCandidates.trackBId, candidate.trackBId),
          eq(duplicateCandidates.reason, 'same_checksum'),
        ),
      )
      .get();

    if (existingCandidate) {
      summary.existing += 1;
      continue;
    }

    await database.insert(duplicateCandidates).values({
      trackAId: candidate.trackAId,
      trackBId: candidate.trackBId,
      reason: 'same_checksum',
      confidence: 100,
      createdAt: new Date().toISOString(),
    });
    summary.created += 1;
  }

  return summary;
}
