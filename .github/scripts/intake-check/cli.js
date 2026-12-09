// Local dry run of the proposal-file checks (no GitHub needed):
//   node .github/scripts/intake-check/cli.js [--json] <proposal.md> [...]
// Exits 1 if any file has a failing check.

'use strict';

const fs = require('fs');
const { checkProposalFile } = require('./index');
const { renderText } = require('./lib/report');

const args = process.argv.slice(2);
const json = args.includes('--json');
const paths = args.filter(a => a !== '--json');
if (!paths.length) {
  console.error('usage: node .github/scripts/intake-check/cli.js [--json] <proposal.md> [...]');
  process.exit(2);
}

const report = paths.map(path => ({ path, results: checkProposalFile(path, fs.readFileSync(path, 'utf8')) }));
console.log(json ? JSON.stringify(report, null, 2) : report.map(r => renderText(r.path, r.results)).join('\n'));
process.exit(report.some(r => r.results.some(c => c.status === 'fail')) ? 1 : 0);
