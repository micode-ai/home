import { describe, it, expect, beforeEach } from 'vitest';
import { STORAGE_KEY, locate, resolveOffset, loadPosition, savePosition, clearPosition } from './resumeReading';

const DAY = 24 * 60 * 60 * 1000;
const pos = { index: 2, ratio: 0.5, percent: 62 };

beforeEach(() => localStorage.clear());

describe('locate / resolveOffset', () => {
  const tops = [-900, -500, 100, 800];

  it('finds the section containing the line and the fraction read', () => {
    expect(locate(tops, 1500, 100)).toEqual({ index: 2, ratio: 0 });
    expect(locate(tops, 1500, -200)).toEqual({ index: 1, ratio: 0.5 });
  });

  it('clamps above the article and past its end', () => {
    expect(locate(tops, 1500, -2000)).toEqual({ index: 0, ratio: 0 });
    expect(locate(tops, 1500, 9000)).toEqual({ index: 3, ratio: 1 });
  });

  it('round-trips', () => {
    const { index, ratio } = locate(tops, 1500, 450);
    expect(resolveOffset(tops, 1500, index, ratio)).toBeCloseTo(450);
  });

  it('falls back to the last section when the saved index no longer exists', () => {
    expect(resolveOffset(tops, 1500, 9, 0)).toBe(800);
  });
});

describe('saved positions', () => {
  it('saves and loads per slug', () => {
    savePosition('a', pos, 1000);
    expect(loadPosition('a', 1000)).toEqual({ ...pos, savedAt: 1000 });
    expect(loadPosition('b', 1000)).toBeNull();
  });

  it('keeps the earlier record when barely started', () => {
    savePosition('a', pos, 1000);
    savePosition('a', { ...pos, percent: 5 }, 2000);
    expect(loadPosition('a', 2000)?.percent).toBe(62);
  });

  it('forgets a finished article', () => {
    savePosition('a', pos);
    savePosition('a', { ...pos, percent: 98 });
    expect(loadPosition('a')).toBeNull();
  });

  it('expires after 30 days', () => {
    savePosition('a', pos, 0);
    expect(loadPosition('a', 30 * DAY)).not.toBeNull();
    expect(loadPosition('a', 31 * DAY)).toBeNull();
  });

  it('clears one slug only', () => {
    savePosition('a', pos);
    savePosition('b', pos);
    clearPosition('a');
    expect(loadPosition('a')).toBeNull();
    expect(loadPosition('b')).not.toBeNull();
  });

  it.each(['not json', 'null', '{"a":{"index":"x"}}'])('ignores broken storage: %s', (raw) => {
    localStorage.setItem(STORAGE_KEY, raw);
    expect(loadPosition('a')).toBeNull();
  });
});
