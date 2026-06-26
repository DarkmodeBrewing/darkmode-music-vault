import { describe, expect, it } from 'vitest';
import { normalizeTrackNumber, sanitizePathSegment } from '../apply/pathTemplate.js';

describe('path template helpers', () => {
  it('sanitizes unsafe path characters', () => {
    expect(sanitizePathSegment('AC/DC: Live?')).toBe('AC_DC_ Live_');
  });

  it('pads track numbers', () => {
    expect(normalizeTrackNumber(3)).toBe('03');
  });
});
