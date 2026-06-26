import { describe, expect, it } from 'vitest';
import { configSchema } from './schema.js';

const validConfig = {
  database: { provider: 'sqlite', path: './music-vault.db' },
  scanTargets: ['./music'],
  output: { root: './Clean Library', structure: '/<artist>/<album>/<title>.<ext>' },
  scanner: {
    includeExtensions: ['mp3'],
    followSymlinks: false,
    calculateChecksum: true,
    checksumAlgorithm: 'sha256',
    readAudioProperties: true,
    readId3Tags: true,
  },
  duplicates: {
    durationToleranceSeconds: 2,
    fuzzyTitleThreshold: 0.92,
    fuzzyArtistThreshold: 0.92,
  },
  apply: { defaultMode: 'dry-run', allowDelete: false, collisionStrategy: 'append-counter' },
};

describe('configSchema', () => {
  it('validates the example config shape', () => {
    expect(configSchema.parse(validConfig).database.provider).toBe('sqlite');
  });

  it('rejects empty scan targets', () => {
    expect(() => configSchema.parse({ ...validConfig, scanTargets: [] })).toThrow();
  });
});
