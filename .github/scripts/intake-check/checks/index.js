// The check steps, in the order they appear in the report.
// To add a check: write it in one of these files and list it here.

'use strict';

const file = require('./proposal-file');
const pr = require('./pull-request');
const files = require('./pr-files');

module.exports = {
  PULL_REQUEST: [
    pr.title,
    pr.usesTemplate,
    pr.requiredFields,
    pr.totalsMatch,
    pr.withinMaxAmount,
    pr.withinMaxDuration,
    pr.typeMatchesLocation,
  ],
  PROPOSAL_FILE: [
    file.location,
    file.fileName,
    file.infoTable,
    file.requiredSections,
    file.recommendedSections,
    file.milestones,
    file.fundingAddsUp,
    file.volatilityStipulation,
    file.rfpMatchesFolder,
    file.sigLabel,
  ],
  PR_FILES: [
    files.oneProposalPerPr,
    files.strayFiles,
  ],
};
