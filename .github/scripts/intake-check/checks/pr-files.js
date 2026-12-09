// Checks on the set of files in the PR. Each takes { files } (from
// lib/files.js findProposalFiles) and returns results.

'use strict';

const { warn, fail } = require('../lib/results');

function oneProposalPerPr({ files }) {
  if (files.candidates.length <= 1) return null;
  return warn('one-file', 'One proposal per PR', `Found ${files.candidates.length} new proposal files; checked \`${files.target.filename}\`.`);
}

function strayFiles({ files }) {
  return files.strays.map(s =>
    fail('stray', 'File location', `\`${s.filename}\` is not in \`/proposals/\` or a \`/rfps/<category>/\` folder.`));
}

module.exports = { oneProposalPerPr, strayFiles };
