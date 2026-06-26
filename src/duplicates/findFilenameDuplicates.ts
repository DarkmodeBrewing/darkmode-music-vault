import { and, eq } from 'drizzle-orm';
import { duplicateCandidates, tracks } from '../db/schema.js';
import type { MusicVaultDatabase } from '../db/client.js';
import { normalizeFilenameForDuplicateMatch } from './normalize.js';

export interface FilenameDuplicateDetectionSummary {
  created: number;
  existing: number;
}

export async function findFilenameDuplicates(
  database: MusicVaultDatabase,
): Promise<FilenameDuplicateDetectionSummary> {
  const indexedTracks = await database
    .select({ id: tracks.id, fileName: tracks.fileName })
    .from(tracks)
    .where(eq(tracks.scanStatus, 'scanned'));

  const tracksByNormalizedFilename = new Map<string, number[]>();

  for (const track of indexedTracks) {
    const normalizedFilename = normalizeFilenameForDuplicateMatch(track.fileName);
    if (!normalizedFilename) continue;

    const matchingTrackIds = tracksByNormalizedFilename.get(normalizedFilename) ?? [];
    matchingTrackIds.push(track.id);
    tracksByNormalizedFilename.set(normalizedFilename, matchingTrackIds);
  }

  const summary: FilenameDuplicateDetectionSummary = { created: 0, existing: 0 };

  for (const matchingTrackIds of tracksByNormalizedFilename.values()) {
    if (matchingTrackIds.length < 2) continue;

    const sortedTrackIds = [...matchingTrackIds].sort((left, right) => left - right);

    for (let leftIndex = 0; leftIndex < sortedTrackIds.length - 1; leftIndex += 1) {
      for (let rightIndex = leftIndex + 1; rightIndex < sortedTrackIds.length; rightIndex += 1) {
        const trackAId = sortedTrackIds[leftIndex];
        const trackBId = sortedTrackIds[rightIndex];

        const existingCandidate = await database
          .select({ id: duplicateCandidates.id })
          .from(duplicateCandidates)
          .where(
            and(
              eq(duplicateCandidates.trackAId, trackAId),
              eq(duplicateCandidates.trackBId, trackBId),
              eq(duplicateCandidates.reason, 'same_filename_normalized'),
            ),
          )
          .get();

        if (existingCandidate) {
          summary.existing += 1;
          continue;
        }

        await database.insert(duplicateCandidates).values({
          trackAId,
          trackBId,
          reason: 'same_filename_normalized',
          confidence: 60,
          createdAt: new Date().toISOString(),
        });
        summary.created += 1;
      }
    }
  }

  return summary;
}
