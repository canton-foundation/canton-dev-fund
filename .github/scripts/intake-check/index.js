// Dev Fund intake check.
//
// Runs formal checks on a new proposal PR, posts one comment that refreshes on
// every push, and adds `needs-info` while anything required is missing. It
// never closes a PR. Called from .github/workflows/intake-check.yml.
//
//   config.js   labels, folders, required sections and fields, thresholds
//   checks/     one function per check; checks/index.js sets the order
//   lib/        parsing and the report (GitHub calls are in ../shared/github.js)

'use strict';

const config = require('./config');
const checks = require('./checks');
const { client } = require('../shared/github');
const { findProposalFiles } = require('./lib/files');
const { parseProposal } = require('./lib/proposal');
const { parsePullRequest } = require('./lib/pull-request');
const { runChecks, hasFailures } = require('./lib/results');
const { renderComment, summarize } = require('./lib/report');

async function run({ github, context, core }) {
  const gh = client(github, context);
  const pr = context.payload.pull_request;

  // 1. Should this PR be checked?
  if (gh.hasLabel(config.labels.skip)) return core.info(`PR has ${config.labels.skip}; skipping.`);
  const files = findProposalFiles(await gh.listFiles());
  if (!files.target) return core.info('No new proposal file in this PR; nothing to check.');

  // 2. Read the PR and the proposal
  const proposal = parseProposal(files.target.filename, await gh.readFile(files.target.filename));
  const pullRequest = parsePullRequest(pr);

  // 3. Run the checks
  const results = [
    ...runChecks(checks.PULL_REQUEST, { pr: pullRequest, proposal }),
    ...runChecks(checks.PROPOSAL_FILE, { proposal }),
    ...runChecks(checks.PR_FILES, { files }),
  ];

  // 4. Report
  await gh.upsertComment(config.marker, renderComment({ author: pr.user.login, path: proposal.path, results }));
  await gh.setLabel(config.labels.needsInfo, hasFailures(results));
  core.info(summarize(results));
}

// Proposal-file checks only, for local dry runs and tests.
const checkProposalFile = (path, md) => runChecks(checks.PROPOSAL_FILE, { proposal: parseProposal(path, md) });

module.exports = { run, checkProposalFile };
