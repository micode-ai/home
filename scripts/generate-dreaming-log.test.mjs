import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { parseFrontmatter, buildLog } from './generate-dreaming-log.mjs';

describe('generate-dreaming-log', () => {
  it('parses quoted frontmatter', () => {
    expect(parseFrontmatter("---\nid: a\ntitle: 'It''s ok'\n---\nbody").title).toBe("It's ok");
  });

  it('counts, publishes only shipped idea titles and never tech-debt titles', () => {
    const d = mkdtempSync(join(tmpdir(), 'dl-'));
    for (const s of ['product-ideas', 'tech-debt', 'plans']) mkdirSync(join(d, s));
    writeFileSync(join(d, 'product-ideas/a.md'), "---\ntitle: 'Shipped one'\nstatus: shipped\ncreated_at: 2026-11-01\n---\n");
    writeFileSync(join(d, 'product-ideas/b.md'), "---\ntitle: 'Secret roadmap'\nstatus: building\ncreated_at: 2026-11-02\n---\n");
    writeFileSync(join(d, 'tech-debt/c.md'), "---\ntitle: 'Candid debt'\nstatus: closed\ncreated_at: 2026-10-02\n---\n");
    writeFileSync(join(d, 'plans/p.md'), '# plan');
    const log = buildLog(d, new Date('2026-11-24T00:00:00Z'));
    expect(log.ideas.total).toBe(2);
    expect(log.ideas.thisMonth).toBe(2);
    expect(log.ideas.featured.map((f) => f.title)).toEqual(['Shipped one']);
    expect(log.techDebt).toEqual({ total: 1, thisMonth: 0, closed: 1 });
    expect(log.lastActivity).toBe('2026-11-02');
    expect(JSON.stringify(log)).not.toContain('Candid debt');
    expect(JSON.stringify(log)).not.toContain('Secret roadmap');
  });

  it('returns null when docs are missing', () => {
    expect(buildLog(join(tmpdir(), 'nope-xyz'))).toBeNull();
  });
});
