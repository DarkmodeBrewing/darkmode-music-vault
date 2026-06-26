export type ScanStatus = 'scanned' | 'failed';

export interface TrackMetadata {
  durationSeconds?: number;
  bitrate?: number;
  sampleRate?: number;
  channels?: number;
  codec?: string;
  title?: string;
  artist?: string;
  albumArtist?: string;
  album?: string;
  year?: number;
  trackNumber?: number;
  discNumber?: number;
  genre?: string;
  comment?: string;
  musicBrainzTrackId?: string;
  musicBrainzReleaseId?: string;
}
