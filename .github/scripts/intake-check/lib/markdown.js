// Markdown structure helpers: headings, sections and table rows.

'use strict';

const { clean } = require('./text');

const splitRow = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
const isTableRow = line => line.trim().startsWith('|');
const isTableDivider = line => /^\s*\|?\s*:?-{3,}/.test(line);

function headings(md) {
  const out = [];
  md.split('\n').forEach((line, i) => {
    const m = line.match(/^(#{1,6})\s+(.*)$/);
    if (m) out.push({ level: m[1].length, text: clean(m[2]).toLowerCase(), line: i });
  });
  return out;
}

// Lines under heading `hs[idx]`, up to the next heading of the same or higher level.
function linesUnder(md, hs, idx) {
  const lines = md.split('\n');
  const h = hs[idx];
  const next = hs.slice(idx + 1).find(x => x.level <= h.level);
  return lines.slice(h.line + 1, next ? next.line : lines.length);
}

// Body of the first section whose heading matches `pattern`, or null.
function sectionBody(md, pattern) {
  const hs = headings(md);
  const idx = hs.findIndex(h => pattern.test(h.text));
  return idx < 0 ? null : linesUnder(md, hs, idx).join('\n');
}

// Headings plus bold-only lines ("**Acceptance Criteria**"), which some
// proposals use in place of headings. Lower-cased.
function sectionTitles(md) {
  const bold = md.split('\n')
    .map(l => l.match(/^\s*\*\*([^*\n]{3,80})\*\*:?\s*$/))
    .filter(Boolean)
    .map(m => clean(m[1]).toLowerCase());
  return [...headings(md).map(h => h.text), ...bold];
}

module.exports = { splitRow, isTableRow, isTableDivider, headings, linesUnder, sectionBody, sectionTitles };
