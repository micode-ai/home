// Build-time feed for the public "AI dreaming log" page.
// Reads ../docs/{product-ideas,tech-debt,plans} and writes src/data/dreaming-log.json.
// Privacy: only counts, plus titles of product ideas with status `shipped`.
// Tech-debt and plans are NEVER published by title. Never fails the build.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLISHABLE_STATUSES = ['shipped'];
const MAX_TITLES = 5;

export function parseFrontmatter(text) {
  const m = text.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (/^'.*'$/.test(v)) v = v.slice(1, -1).replace(/''/g, "'");
    else if (/^".*"$/.test(v)) v = v.slice(1, -1);
    out[kv[1]] = v;
  }
  return out;
}

function readDir(dir) {
  if (!existsSync(dir)) return null;
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !f.endsWith('-questions.md'))
    .map((f) => ({ file: f, fm: parseFrontmatter(readFileSync(join(dir, f), 'utf8')) }));
}

const count = (items, key) =>
  items.reduce((acc, { fm }) => {
    const k = fm[key] || 'unknown';
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});

const isoDate = (s) => (/^\d{4}-\d{2}-\d{2}/.test(s || '') ? s.slice(0, 10) : null);

export function buildLog(docsDir, now = new Date()) {
  const ideas = readDir(join(docsDir, 'product-ideas'));
  const debt = readDir(join(docsDir, 'tech-debt'));
  const plans = readDir(join(docsDir, 'plans'));
  if (!ideas && !debt && !plans) return null;
  const month = now.toISOString().slice(0, 7);
  const dates = [...(ideas || []), ...(debt || [])].map((i) => isoDate(i.fm.created_at)).filter(Boolean).sort();
  const featured = (ideas || [])
    .filter((i) => PUBLISHABLE_STATUSES.includes(i.fm.status) && i.fm.title)
    .sort((a, b) => (isoDate(b.fm.created_at) || '').localeCompare(isoDate(a.fm.created_at) || ''))
    .slice(0, MAX_TITLES)
    .map((i) => ({ title: i.fm.title, status: i.fm.status, date: isoDate(i.fm.created_at) }));
  return {
    generatedAt: now.toISOString(),
    lastActivity: dates.length ? dates[dates.length - 1] : null,
    ideas: {
      total: (ideas || []).length,
      thisMonth: (ideas || []).filter((i) => (i.fm.created_at || '').startsWith(month)).length,
      byStatus: count(ideas || [], 'status'),
      featured,
    },
    techDebt: {
      total: (debt || []).length,
      thisMonth: (debt || []).filter((i) => (i.fm.created_at || '').startsWith(month)).length,
      closed: (debt || []).filter((i) => i.fm.status === 'closed').length,
    },
    plans: { total: (plans || []).length },
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outputPath = join(__dirname, '../src/data/dreaming-log.json');
  const docsDir = join(__dirname, '../../docs');
  let log = null;
  try {
    log = buildLog(docsDir);
  } catch (err) {
    console.warn('  dreaming-log: failed to read docs:', err.message);
  }
  if (log) {
    writeFileSync(outputPath, JSON.stringify(log, null, 2) + '\n');
    console.log(`  dreaming-log.json: ${log.ideas.total} ideas, ${log.techDebt.total} tech-debt items`);
  } else if (!existsSync(outputPath)) {
    writeFileSync(outputPath, JSON.stringify({ generatedAt: null, lastActivity: null, ideas: { total: 0, thisMonth: 0, byStatus: {}, featured: [] }, techDebt: { total: 0, thisMonth: 0, closed: 0 }, plans: { total: 0 } }, null, 2) + '\n');
    console.warn('  dreaming-log: no docs/ found, wrote empty feed');
  } else {
    console.warn('  dreaming-log: no docs/ found, keeping existing feed');
  }
}
