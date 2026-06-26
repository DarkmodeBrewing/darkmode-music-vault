import { describe, expect, it } from 'vitest';
import { normalizeFilenameForDuplicateMatch } from './normalize.js';

describe('normalizeFilenameForDuplicateMatch', () => {
  it('removes extensions, punctuation, repeated spacing, and case differences', () => {
    expect(normalizeFilenameForDuplicateMatch('01 - Enjoy_the Silence!!.MP3')).toBe(
      '01 enjoy the silence',
    );
  });

  it('normalizes accents and ampersands', () => {
    expect(normalizeFilenameForDuplicateMatch('Beyoncé & Jay-Z.flac')).toBe('beyonce and jay z');
  });
});
