// "Continue reading" positions, kept only in this browser; see
// docs/contracts/blog-resume-reading-position.md.
import { getItem, setItem } from './storage';

export type Position = { index: number; ratio: number; percent: number; savedAt: number };

export const STORAGE_KEY = 'micode_reading_positions';
const MIN_PERCENT = 10;
const MAX_PERCENT = 95;
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Which section the `line` falls in, and how far through it. A section index instead of a heading
 * id survives a language switch (ids are derived from the translated heading text).
 */
export function locate(tops: number[], end: number, line: number): { index: number; ratio: number } {
  let index = 0;
  while (index + 1 < tops.length && tops[index + 1] <= line) index++;
  const length = (tops[index + 1] ?? end) - tops[index];
  return { index, ratio: length > 0 ? clamp((line - tops[index]) / length) : 0 };
}

/** Inverse of `locate`. */
export function resolveOffset(tops: number[], end: number, index: number, ratio: number): number {
  const i = Math.min(index, tops.length - 1);
  return tops[i] + ((tops[i + 1] ?? end) - tops[i]) * ratio;
}

function isFresh(value: unknown, now: number): value is Position {
  const p = value as Position | null;
  return (
    !!p &&
    Number.isInteger(p.index) &&
    p.index >= 0 &&
    Number.isFinite(p.ratio) &&
    Number.isFinite(p.percent) &&
    Number.isFinite(p.savedAt) &&
    now - p.savedAt <= MAX_AGE_MS
  );
}

/** All still-valid records; expired and malformed ones are dropped on the next write. */
function readAll(now: number): Record<string, Position> {
  try {
    const parsed = JSON.parse(getItem(STORAGE_KEY) ?? '{}');
    return Object.fromEntries(
      Object.entries(parsed ?? {}).filter((entry): entry is [string, Position] => isFresh(entry[1], now))
    );
  } catch {
    return {};
  }
}

export function loadPosition(slug: string, now = Date.now()): Position | null {
  return readAll(now)[slug] ?? null;
}

export function savePosition(slug: string, pos: Omit<Position, 'savedAt'>, now = Date.now()): void {
  // Barely started: keep whatever was saved on an earlier, deeper visit.
  if (pos.percent < MIN_PERCENT) return;
  const all = readAll(now);
  if (pos.percent > MAX_PERCENT) delete all[slug];
  else all[slug] = { ...pos, savedAt: now };
  setItem(STORAGE_KEY, JSON.stringify(all));
}

export function clearPosition(slug: string): void {
  const all = readAll(Date.now());
  delete all[slug];
  setItem(STORAGE_KEY, JSON.stringify(all));
}
