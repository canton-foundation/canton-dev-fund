// Reads the PR title and description (from .github/pull_request_template.md).

'use strict';

const config = require('../config');
const { clean, isPlaceholder } = require('./text');

// "**Field:**  \nvalue" blocks -> { 'field': 'value' }
function parseFields(text) {
  const fields = {};
  const re = /\*\*([^*\n]+?):\*\*[ \t]*\n?([\s\S]*?)(?=\n\s*\*\*[^*\n]+?:\*\*|\n#{1,6}\s|\n---|$)/g;
  for (const m of text.matchAll(re)) {
    const key = m[1].trim().toLowerCase();
    if (!(key in fields)) fields[key] = m[2].trim();
  }
  return fields;
}

function parsePullRequest({ title, body }) {
  const text = (body || '').replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '');
  const fields = parseFields(text);
  const typeBlock = fields['proposal type'] || '';
  // A filled-in value, or '' when empty, a placeholder or template guidance.
  const value = key => {
    const v = clean(fields[key] || '');
    if (config.prTemplateHints.some(h => h.test(v))) return '';
    return isPlaceholder(v) ? '' : v;
  };
  return {
    title: title || '',
    fields,
    has: key => key in fields,
    value,
    usesTemplate: /Development Fund Proposal Submission/i.test(text) || Object.keys(fields).length >= 4,
    rfpAligned: /-\s*\[[xX]\]\s*RFP-aligned/.test(typeBlock),
    individual: /-\s*\[[xX]\]\s*Individual initiative/.test(typeBlock),
  };
}

module.exports = { parsePullRequest };
