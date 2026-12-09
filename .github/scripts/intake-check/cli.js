// Local dry run of the proposal-file checks (no GitHub needed).
//   npm run check                       every proposal
//   npm run check:fails                 only proposals with a failing check
//   npm run check -- <file|folder>...   just these
// or call it directly: node .github/scripts/intake-check/cli.js [--json] [--fails] [paths]
// Works from any folder. Exits 1 if any file has a failing check.

'use strict';

const fs = require('fs');
const path = require('path');
const config = require('./config');
const { checkProposalFile } = require('./index');
const { renderText } = require('./lib/report');

const args = process.argv.slice(2);
const json = args.includes('--json');
const failsOnly = args.includes('--fails');
const targets = args.filter(a => !a.startsWith('--'));

// The checks judge location by repo-relative paths ("rfps/<category>/x.md"),
// so every path is resolved against the repo root, wherever this is run from.
const REPO_ROOT = path.resolve(__dirname, '../../..');
const toRepoPath = abs => path.relative(REPO_ROOT, abs).split(path.sep).join('/');

// All proposal .md files under a folder (absolute paths).
function proposalsIn(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...proposalsIn(full));
    else if (entry.name.endsWith('.md') && !config.paths.notProposal.test(toRepoPath(full))) out.push(full);
  }
  return out;
}

// npm runs scripts from the repo root; INIT_CWD is the folder npm was called from.
const CWD = process.env.INIT_CWD || process.cwd();
const roots = targets.length
  ? targets.map(t => path.resolve(CWD, t))
  : ['proposals', 'rfps'].map(d => path.join(REPO_ROOT, d));
const missing = roots.filter(r => !fs.existsSync(r));
if (missing.length) {
  console.error(`Not found: ${missing.join(', ')}`);
  process.exit(2);
}
const files = roots
  .flatMap(r => (fs.statSync(r).isDirectory() ? proposalsIn(r) : [r]))
  .map(abs => ({ abs, rel: toRepoPath(abs) }))
  .sort((a, b) => a.rel.localeCompare(b.rel));

const report = files.map(f => ({ path: f.rel, results: checkProposalFile(f.rel, fs.readFileSync(f.abs, 'utf8')) }));
const failing = report.filter(r => r.results.some(c => c.status === 'fail'));
const shown = failsOnly ? failing : report;

if (json) {
  console.log(JSON.stringify(shown, null, 2));
} else {
  console.log(shown.map(r => renderText(r.path, r.results)).join('\n'));
  console.log(`\n${files.length} proposal(s) checked, ${failing.length} with a failing check.`);
}
process.exit(failing.length ? 1 : 0);