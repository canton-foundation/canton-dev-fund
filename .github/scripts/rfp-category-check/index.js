// RFP category check.
//
// Labels a proposal PR with the RFP it answers. If none is found it comments
// once and, for files under rfps/, adds `needs-rfp-category`. It never closes
// a PR: individual initiatives under /proposals/ are allowed, and missing
// information is handled by intake-check. Called from
// .github/workflows/rfp-category-check.yml.
//
//   config.js   RFP labels and keywords, links, settings
//   lib/        matching and the comment text (GitHub calls are in ../shared/github.js)

'use strict';

const config = require('./config');
const { client } = require('../shared/github');
const { searchText, matchCategories } = require('./lib/match');
const { noRfpComment } = require('./lib/messages');
const { isOnlyIndividual } = require('../shared/proposal-type');

const isProposal = f => config.paths.proposal.test(f.filename) && !config.paths.notProposal.test(f.filename);

async function run({ github, context, core }) {
  const gh = client(github, context);
  const pr = gh.pr;

  // 1. Should this PR be checked?
  if (gh.labels.some(l => config.labels.rfpPrefix.test(l))) return core.info('PR already has an RFP label');
  // The applicant's choice wins: an individual initiative gets no RFP label,
  // even if its text mentions RFP keywords. (If both boxes are ticked,
  // intake-check flags it and we fall through to normal matching.)
  if (isOnlyIndividual(pr.body)) {
    await gh.setLabel(config.labels.needsCategory, false);
    return core.info('Marked as an individual initiative; no RFP label applied');
  }
  const file = (await gh.listFiles()).find(isProposal);
  if (!file) return core.info('No proposal file in this PR');

  // 2. Read the PR and the proposal
  let content = null;
  try {
    content = await gh.readFile(file.filename);
  } catch (e) {
    core.info(`Could not read ${file.filename}: ${e.message}`);
  }
  const text = searchText({ title: pr.title, body: pr.body, filename: file.filename, content });

  // 3. Match RFP categories
  const matched = matchCategories(text);

  // 4. Report: label it, or ask for the RFP (once)
  if (matched.length) {
    await gh.addLabels(matched);
    await gh.setLabel(config.labels.needsCategory, false);
    return core.info(`Applied RFP labels: ${matched.join(', ')}`);
  }
  const underRfps = file.filename.startsWith('rfps/');
  if (underRfps) await gh.setLabel(config.labels.needsCategory, true);
  if (await gh.findComment(config.marker)) return core.info('No RFP found; already commented');
  await gh.createComment(noRfpComment({ author: pr.user.login, underRfps }));
  core.info('No RFP category found; commented (PR left open)');
}

module.exports = { run };
