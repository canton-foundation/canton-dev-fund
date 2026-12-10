// Text helpers: cleaning markdown values and reading amounts, durations and
// RFP numbers out of free text.

'use strict';

const { rfpToFolder } = require('../config');

// Strip comments, links, and bold/italic/code markers.
const clean = s => (s || '')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/[*_`]/g, '')
  .trim();

// Empty, or still a template placeholder ("XX CC", "X months", "(Name)", "TBD").
function isPlaceholder(v) {
  const s = clean(v).toLowerCase();
  if (!s) return true;
  if (/^(xx+|x)\s*(cc)?$/.test(s)) return true;
  if (/^x+\s*months?$/.test(s)) return true;
  if (/^\(?name\)?$/.test(s)) return true;
  if (/^(tbd|todo|-|–|—)$/.test(s)) return true;
  if (/one of the available labels/.test(s)) return true;
  return false;
}

// "1,270,000 CC" -> 1270000, "500K" -> 500000, "1.2M CC" -> 1200000
function parseAmount(text) {
  if (text == null) return null;

  const s = clean(String(text))
    .replace(/[\u00A0\u202F]/g, ' ');

  const token = s.match(/[+-]?(?:\d[\d., \t]*|\.\d+)(?:[kKmM])?/);
  if (!token) return null;

  const value = token[0].trim();
  const start = token.index;
  const end = start + value.length;

  if (/[\w.,+-]/.test(s[start - 1] || '') ||
      /[\w.,+-]/.test(s[end] || '')) {
    return null;
  }

  const m = value.match(/^((?:\d{1,3}(?:,\d{3})+|\d{1,3}(?:[ \t]+\d{3})+|\d+)(?:\.\d+)?)[ \t]*([km])?$/i);
  if (!m) return null;

  let n = Number(m[1].replace(/[, \t]/g, ''));

  if (m[2]) {
    n *= m[2].toLowerCase() === 'k' ? 1e3 : 1e6;
  }

  return Number.isFinite(n) ? n : null;
}

// "15 months (...)" -> 15, "26 weeks" -> 6, "1 year" -> 12
function parseMonths(text) {
  const s = clean(text).toLowerCase();
  let m = s.match(/(\d+(?:\.\d+)?)\s*(?:-\s*\d+\s*)?months?/);
  if (m) return parseFloat(m[1]);
  m = s.match(/(\d+(?:\.\d+)?)\s*weeks?/);
  if (m) return Math.round(parseFloat(m[1]) / 4.33);
  m = s.match(/(\d+(?:\.\d+)?)\s*years?/);
  if (m) return parseFloat(m[1]) * 12;
  return null;
}

// How many separate time spans a duration names ("12 weeks ... six months" -> 2)
function countDurationParts(text) {
  const re = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(calendar\s+)?(weeks?|months?|years?)\b/gi;
  return (clean(text).match(re) || []).length;
}

// RFP numbers written as "RFP-17", "RFP #9", "RFP 1", "rfp-01"
function findRfpNumbers(text) {
  const out = new Set();
  for (const m of (text || '').matchAll(/\brfp[\s#\-_:]*0?(\d{1,2})\b/gi)) {
    const n = parseInt(m[1], 10);
    if (rfpToFolder[n]) out.add(n);
  }
  return [...out];
}

const formatCC = n => `${n.toLocaleString('en-US')} CC`;

module.exports = { clean, isPlaceholder, parseAmount, parseMonths, countDurationParts, findRfpNumbers, formatCC };
