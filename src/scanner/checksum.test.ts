import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { calculateChecksum } from './checksum.js';

describe('calculateChecksum', () => {
  it('calculates a SHA-256 hash for a file', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'music-vault-'));
    const filePath = path.join(directory, 'track.mp3');
    await writeFile(filePath, 'music');

    await expect(calculateChecksum(filePath)).resolves.toBe(
      '80f189984e5ca70287d13342f6daa0db45cba3c131c4e46dc81360f3a4c4f690',
    );

    await rm(directory, { recursive: true, force: true });
  });
});
