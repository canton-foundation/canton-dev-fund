// The "Proposal Type" checkboxes in the PR description
// (.github/pull_request_template.md). Used by both checks so they agree.

'use strict';

const RFP_ALIGNED = /-\s*\[[xX]\]\s*RFP-aligned/;
const INDIVIDUAL = /-\s*\[[xX]\]\s*Individual initiative/;

// { rfpAligned, individual } for a PR description (or just its Proposal Type block).
function proposalType(text) {
  const t = text || '';
  return { rfpAligned: RFP_ALIGNED.test(t), individual: INDIVIDUAL.test(t) };
}

// True only when the applicant ticked "Individual initiative" and nothing else.
const isOnlyIndividual = text => {
  const { rfpAligned, individual } = proposalType(text);
  return individual && !rfpAligned;
};

module.exports = { proposalType, isOnlyIndividual };
