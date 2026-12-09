// Working out which RFP categories a proposal answers.

'use strict';

const config = require('../config');

// Lower-cased text to search: the PR title, description and file name, plus
// the proposal's header (for RFP numbers) or whole file (for keywords).
function searchText({ title, body, filename, content }) {
  const pr = `${title}\n${body || ''}\n${filename}`.toLowerCase();
  const file = (content || '').toLowerCase();
  return {
    header: content == null ? pr : `${pr}\n${file.split('\n').slice(0, config.headerLines).join('\n')}`,
    full: content == null ? pr : `${pr}\n${file}`,
  };
}

// "RFP-1", "RFP 01", "RFP #27" -> that RFP's label.
function labelsFromNumbers(text) {
  const out = [];
  for (const m of text.matchAll(/\brfp[\s#\-_:]*0?(\d{1,2})\b/g)) {
    const cat = config.categories[parseInt(m[1], 10) - 1];
    if (cat && !out.includes(cat.label)) out.push(cat.label);
  }
  return out;
}

// Every category with a keyword in the text.
function labelsFromKeywords(text) {
  return config.categories
    .filter(cat => cat.keywords.some(kw => text.includes(kw.toLowerCase())))
    .map(cat => cat.label);
}

// RFP numbers win; keywords are the fallback.
function matchCategories(text) {
  const byNumber = labelsFromNumbers(text.header);
  return byNumber.length ? byNumber : labelsFromKeywords(text.full);
}

module.exports = { searchText, matchCategories };
