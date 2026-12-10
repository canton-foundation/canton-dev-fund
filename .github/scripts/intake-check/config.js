// Dev Fund intake check: settings.
// Everything a reviewer might want to change lives here: labels, folders,
// required sections and fields, and thresholds. Keep RFP_FOLDERS in step with
// rfps/README.md and SIG_LABELS in step with proposals/_template.md.

'use strict';

const RFP_FOLDERS = {
  'protocol-infrastructure-scalability-resilience': [1, 2, 3, 4, 5, 6, 7],
  'governance-identity-network-coordination': [8, 9, 10],
  'financial-markets-standards-verification': [11, 12, 13],
  'developer-experience-tooling-education': [14, 15, 16, 17, 18, 19, 20],
  'security-assurance-incident-readiness': [21, 22, 23, 24, 25, 26, 27, 28],
};

module.exports = {
  // Comment and labels
  marker: '<!-- dev-fund-intake-check -->',
  labels: {
    needsInfo: 'needs-info',
    skip: 'skip-intake-check',
  },

  // Where proposals live
  paths: {
    proposal: /^(proposals\/[^/]+|rfps\/[^/]+\/[^/]+)\.md$/,
    notProposal: /(^|\/)(README|_template)\.md$|_evidence\.md$/i,
    proposalRoots: /^(proposals|rfps)\//,
    fileName: /^\d{4}-\d{2}-[^\s]+\.md$/,
  },

  // RFP number -> folder under rfps/
  rfpFolders: RFP_FOLDERS,
  rfpToFolder: Object.fromEntries(
    Object.entries(RFP_FOLDERS).flatMap(([folder, nums]) => nums.map(n => [n, folder])),
  ),

  // Union of the labels in proposals/_template.md and sig-label-check.yml
  sigLabels: [
    'attestor-pools-daos-multisig', 'canton-apis', 'canton-protocol-multi-synchronizer',
    'daml-tooling', 'dapp-integration', 'dar-app-management', 'defi-liquidity',
    'defi-protocols', 'financial-workflows-composability', 'global-synchronizer-scaling',
    'node-deployment-operations', 'onchain-governance', 'party-portability-data-resilience',
    'regulatory-compliance', 'token-asset-standards', 'tokenomics', 'wallet-apps',
  ],

  // Proposal sections. A section is found when any heading (or bold-only
  // line) matches one of its patterns. Advisory sections warn instead of fail.
  requiredSections: [
    { name: 'Abstract', patterns: [/abstract/, /summary/] },
    { name: 'Objective', patterns: [/objective/] },
    { name: 'Implementation Mechanics', patterns: [/implementation/] },
    { name: 'Architectural Alignment', patterns: [/architectur/] },
    { name: 'Backward Compatibility', patterns: [/backward/, /compatibility/], advisory: true },
    { name: 'Milestones and Deliverables', patterns: [/milestone/, /deliverable/] },
    { name: 'Acceptance Criteria', patterns: [/acceptance/] },
    { name: 'Funding', patterns: [/funding/, /budget/, /payment/] },
  ],

  // Proposal header fields (RFP is optional for individual initiatives)
  infoFields: ['Author', 'Organization', 'RFP', 'Champion', 'Total Funding Request', 'Project Duration'],
  optionalInfoFields: ['RFP'],
  // Field names as written in proposals -> the names above
  fieldAliases: {
    'author': 'Author', 'authors': 'Author', 'author(s)': 'Author', 'author / primary contact': 'Author',
    'primary contact': 'Author', 'organization': 'Organization', 'organisation': 'Organization',
    'rfp': 'RFP', 'rfp / roadmap area': 'RFP', 'champion': 'Champion',
    'total funding request': 'Total Funding Request', 'funding request': 'Total Funding Request',
    'project duration': 'Project Duration', 'duration': 'Project Duration',
  },

  // PR description (.github/pull_request_template.md): [field key, name shown]
  prRequiredFields: [
    ['organization', 'Organization'],
    ['author / primary contact', 'Author / Primary Contact'],
    ['champion', 'Champion (or `Needs Champion`)'],
    ['total funding request', 'Total Funding Request'],
    ['project duration', 'Project Duration'],
  ],
  // Required only when the PR template has the field (added by PR #1343)
  prOptionalRequiredFields: [['sig alignment', 'SIG Alignment']],
  // Template guidance left in place counts as empty
  prTemplateHints: [
    /^link to the full proposal/i, /^organization submitting the proposal/i,
    /^name and organization of the development fund champion/i,
    /^identify the applicable rfp/i, /^select the applicable development fund label/i,
    /^the special interest group this proposal/i, /^if the applicable rfp specifies/i,
  ],

  // Thresholds
  volatilityAfterMonths: 6,
  fundingSumTolerance: 0.005, // 0.5% of the total
};
