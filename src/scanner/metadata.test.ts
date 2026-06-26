import { describe, expect, it } from 'vitest';
import { readTrackMetadata } from './metadata.js';

describe('readTrackMetadata', () => {
  it('throws for files that are not parseable audio', async () => {
    await expect(readTrackMetadata('missing.mp3')).rejects.toThrow();
  });
});
