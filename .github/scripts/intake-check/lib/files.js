// Which new .md file in the PR is the proposal, and which are misplaced.
// Only new files count, so edits to approved proposals are not re-checked.

'use strict';

const config = require('../config');

function findProposalFiles(files) {
  const { proposal, notProposal, proposalRoots } = config.paths;
  const isNew = f => f.status === 'added' || f.status === 'renamed';
  const valid = files.filter(f => isNew(f) && proposal.test(f.filename) && !notProposal.test(f.filename));
  const strays = files.filter(f => isNew(f) && f.filename.endsWith('.md')
    && !proposal.test(f.filename) && !notProposal.test(f.filename) && proposalRoots.test(f.filename));
  // If the only new file is misplaced, check it anyway so the location failure is reported.
  const candidates = valid.length ? valid : strays.splice(0);
  const target = [...candidates].sort((a, b) => b.additions - a.additions)[0] || null;
  return { candidates, target, strays };
}

module.exports = { findProposalFiles };
