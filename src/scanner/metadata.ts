import { parseFile } from 'music-metadata';
import type { TrackMetadata } from '../shared/types.js';

export async function readTrackMetadata(filePath: string): Promise<TrackMetadata> {
  const metadata = await parseFile(filePath, { duration: true });
  const firstComment = Array.isArray(metadata.common.comment)
    ? metadata.common.comment[0]
    : undefined;

  return {
    durationSeconds: metadata.format.duration ? Math.round(metadata.format.duration) : undefined,
    bitrate: metadata.format.bitrate ? Math.round(metadata.format.bitrate) : undefined,
    sampleRate: metadata.format.sampleRate,
    channels: metadata.format.numberOfChannels,
    codec: metadata.format.codec,
    title: metadata.common.title,
    artist: metadata.common.artist,
    albumArtist: metadata.common.albumartist,
    album: metadata.common.album,
    year: metadata.common.year,
    trackNumber: metadata.common.track.no ?? undefined,
    discNumber: metadata.common.disk.no ?? undefined,
    genre: metadata.common.genre?.join(', '),
    comment: firstComment,
    musicBrainzTrackId: metadata.common.musicbrainz_trackid,
    musicBrainzReleaseId: metadata.common.musicbrainz_albumid,
  };
}
