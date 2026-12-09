// Reads a proposal markdown file into the facts the checks need.

'use strict';

const config = require('../config');
const { clean, parseAmount, parseMonths, countDurationParts, findRfpNumbers } = require('./text');
const { splitRow, isTableRow, isTableDivider, headings, linesUnder, sectionBody, sectionTitles } = require('./markdown');

// Header fields, from the template table (| **Field** | value |) or from
// "**Field:** value" lines near the top of the file.
function parseInfo(md) {
  const info = {};
  const set = (rawKey, value) => {
    const field = config.fieldAliases[clean(rawKey).toLowerCase().replace(/:$/, '').trim()];
    if (field && !(field in info)) info[field] = clean(value);
  };
  const lines = md.split('\n');
  for (const line of lines.filter(isTableRow)) {
    const cells = splitRow(line);
    if (cells.length >= 2) set(cells[0], cells[1]);
  }
  for (const line of lines.slice(0, 60)) {
    const m = line.match(/^\s*\*\*([^*\n]+?):?\*\*:?\s*(.+?)\s*$/);
    if (m) set(m[1], m[2]);
  }
  return info;
}

function missingSections(md) {
  const titles = sectionTitles(md);
  const missing = config.requiredSections.filter(s => !titles.some(t => s.patterns.some(p => p.test(t))));
  return {
    required: missing.filter(s => !s.advisory).map(s => s.name),
    advisory: missing.filter(s => s.advisory).map(s => s.name),
  };
}

// Milestones written as headings, bold lines or milestone-table rows.
function countMilestones(md) {
  const fromHeadings = sectionTitles(md).filter(t => /^(milestones?|m)\s*\d/.test(t)).length;
  const fromBold = md.split('\n').filter(l => /^\s*(?:[-*]\s*)?\*\*\s*(milestone|m)\s*\d/i.test(l)).length;
  const fromRows = (sectionBody(md, /milestone|deliverable/) || '').split('\n')
    .filter(isTableRow)
    .map(l => clean(splitRow(l)[0]).toLowerCase())
    .filter(c => /^(milestone\s*\d|m\d|\d+[.)]?\s)/.test(c + ' ')).length;
  return Math.max(fromHeadings, fromBold, fromRows);
}

// "Milestone 2", "M2", "2.", "M4.1" -> { top: '2', sub: true|false } or null
function milestoneNumber(label) {
  const m = label.match(/^(?:milestone\s*|m)?(\d+)(\.\d+)?[.)]?(?=\s|$|:|—|–|-)/);
  return m ? { top: m[1], sub: !!m[2] } : null;
}

// Sub-milestones count only when their parent has no amount of its own.
function topLevelAmounts(rows) {
  const parents = new Set(rows.filter(r => !r.sub).map(r => r.top));
  return rows.filter(r => !r.sub || !parents.has(r.top)).map(r => r.amount);
}

// Amounts from a milestone table in the Funding section: picks the amount column.
function amountsFromTable(lines) {
  for (let i = 0; i < lines.length - 1; i++) {
    if (!isTableRow(lines[i]) || !isTableDivider(lines[i + 1])) continue;
    const header = splitRow(lines[i]).map(h => clean(h).toLowerCase());
    if (!/milestone|payment/.test(header[0])) continue;
    let col = header.findIndex((h, j) => j > 0 && /^(cc|amount|amount \(cc\)|cc amount|funding|funding \(cc\)|payment)$/.test(h));
    if (col < 0) col = header.findIndex((h, j) => j > 0 && /\bcc\b|amount|funding|payment/.test(h) && !/trigger|upon|split|%|share|equivalent|recipient/.test(h));
    if (col < 0) continue;
    const rows = [];
    for (let k = i + 2; k < lines.length && isTableRow(lines[k]); k++) {
      const cells = splitRow(lines[k]);
      const label = clean(cells[0]).toLowerCase();
      const num = milestoneNumber(label);
      if (/total/.test(label) || !num) continue;
      const amount = parseAmount(cells[col]);
      if (amount !== null) rows.push({ ...num, amount });
    }
    if (rows.length) return topLevelAmounts(rows);
  }
  return null;
}

// Amounts from lines like "- Milestone 1: 200,000 CC upon acceptance".
function amountsFromList(lines) {
  const rows = [];
  for (const line of lines) {
    const s = clean(line).replace(/^[-*+]\s*/, '');
    if (!/^(milestone\s*\d+|m\d+)/i.test(s)) continue;
    const num = milestoneNumber(s.toLowerCase());
    const m = s.match(/(\d{1,3}(?:[,\s]\d{3})+|\d+(?:\.\d+)?)\s*([kKmM])?\s*CC\b/);
    if (num && m) rows.push({ ...num, amount: parseAmount(m[0]) });
  }
  return rows.length ? topLevelAmounts(rows) : null;
}

// Amounts from "| **Funding** | 200,000 CC |" inside each "### Milestone N" section.
function amountsFromMilestoneSections(md) {
  const hs = headings(md);
  const amounts = [];
  hs.forEach((h, i) => {
    if (!/^milestone\s*\d+\b/.test(h.text) || /^milestone\s*\d+\.\d+/.test(h.text)) return;
    for (const line of linesUnder(md, hs, i).filter(isTableRow)) {
      const cells = splitRow(line);
      if (/funding|amount|payment/.test(clean(cells[0]).toLowerCase())) {
        const amount = parseAmount(cells[1]);
        if (amount !== null) { amounts.push(amount); break; }
      }
    }
  });
  return amounts.length ? amounts : null;
}

// Per-milestone payments, or null when they can't be read.
function milestoneAmounts(md) {
  const body = sectionBody(md, /funding|budget|payment/);
  if (!body) return null;
  const lines = body.split('\n');
  const table = amountsFromTable(lines);
  if (table) return { amounts: table, source: 'funding table' };
  const list = amountsFromList(lines);
  if (list) return { amounts: list, source: 'funding list' };
  const sections = amountsFromMilestoneSections(md);
  if (sections) return { amounts: sections, source: 'milestone sections' };
  return null;
}

function sigLabel(md) {
  const cell = (md.match(/^\|\s*\*{0,2}Label\*{0,2}\s*\|([^|\n]*)\|/mi) || [])[1];
  return clean(cell || '').toLowerCase();
}

// Everything the checks need to know about one proposal file.
function parseProposal(path, md) {
  const parts = path.split('/');
  const name = parts[parts.length - 1];
  const inProposals = parts[0] === 'proposals' && parts.length === 2;
  const folder = parts[0] === 'rfps' && parts.length === 3 && config.rfpFolders[parts[1]] ? parts[1] : null;
  const info = parseInfo(md);
  return {
    path, name, md, info,
    inProposals, folder,
    validLocation: inProposals || !!folder,
    total: parseAmount(info['Total Funding Request']),
    months: parseMonths(info['Project Duration']),
    durationParts: countDurationParts(info['Project Duration']),
    mentionsVolatility: /volatility/i.test(md),
    missingSections: missingSections(md),
    milestoneCount: countMilestones(md),
    milestoneAmounts: milestoneAmounts(md),
    rfps: findRfpNumbers(`${info.RFP || ''}\n${name}`),
    label: sigLabel(md),
  };
}

module.exports = { parseProposal };
