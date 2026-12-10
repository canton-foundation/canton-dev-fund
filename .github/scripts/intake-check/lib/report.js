// The PR comment and the log summary.

'use strict';

const config = require('../config');
const { withBeta } = require('../../shared/beta');

const ICON = { pass: '✅', fail: '❌', warn: '⚠️' };
const ORDER = { fail: 0, warn: 1, pass: 2 };

function renderComment({ author, path, results }) {
  const failing = results.some(r => r.status === 'fail');
  const sorted = [...results].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const intro = failing
    ? `@${author}, thanks for your proposal. A few required items are missing, so this PR is labeled \`${config.labels.needsInfo}\`. Update the PR and this comment refreshes on every push. Once everything passes, the label comes off and the proposal moves to \`Needs Champion\`.`
    : 'All required items are present. A reviewer will move this proposal to `Needs Champion`.';
  return withBeta(config.marker, [
    '### Dev Fund intake check',
    '',
    intro,
    '',
    `Proposal file: \`${path}\``,
    '',
    '| | Check | Details |',
    '|---|---|---|',
    ...sorted.map(r => `| ${ICON[r.status]} | ${r.label} | ${r.detail.replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`),
    '',
    '_✅ passed · ❌ required, please fix · ⚠️ worth a look, not blocking. These are automated format checks only; they say nothing about whether the proposal will be funded._',
  ].join('\n'));
}

// For terminal output (cli.js)
const renderText = (path, results) =>
  [`\n${path}`, ...results.map(r => `  ${ICON[r.status]} ${r.label}: ${r.detail}`)].join('\n');

const summarize = results =>
  `${results.filter(r => r.status === 'fail').length} failing, ${results.filter(r => r.status === 'warn').length} warnings.`;

module.exports = { renderComment, renderText, summarize };
