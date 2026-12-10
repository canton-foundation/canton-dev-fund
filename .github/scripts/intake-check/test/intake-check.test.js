// Run with: node --test .github/scripts/intake-check/test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const ic = require('../index');
const checks = require('../checks');
const { parseAmount, parseMonths, findRfpNumbers } = require('../lib/text');
const { parseProposal } = require('../lib/proposal');
const { parsePullRequest } = require('../lib/pull-request');
const { runChecks } = require('../lib/results');

const checkPr = (pr, path, md) => runChecks(checks.PULL_REQUEST, { pr: parsePullRequest(pr), proposal: parseProposal(path, md) });

const GOOD_MD = `## Development Fund Proposal

| Field | Details |
|---|---|
| **Author** | Ada Lovelace |
| **Organization** | Example Labs |
| **RFP** | RFP-14 |
| **Champion** | Needs Champion |
| **Total Funding Request** | 300,000 CC |
| **Project Duration** | 9 months |
| **Label** | wallet-apps |

## Abstract
Text.
## Specification
### 1. Objective
Text.
### 2. Implementation Mechanics
Text.
### 3. Architectural Alignment
Text.
### 4. Backward Compatibility
No backward compatibility impact.
## Milestones and Deliverables
### Milestone 1: Build
### Milestone 2: Adoption
## Acceptance Criteria
Ten dApps adopt it.
## Funding
**Total Funding Request:** 300,000 CC
- Milestone 1 (Build): 100,000 CC upon committee acceptance
- Milestone 2 (Adoption): 200,000 CC upon committee acceptance
### Volatility Stipulation
Re-evaluation at month 9.
`;

const GOOD_BODY = `## Development Fund Proposal Submission

**Proposal file:**
rfps/developer-experience-tooling-education/2026-12-Example-wallet-kit.md

### Applicant

**Organization:**
Example Labs

**Author / Primary Contact:**
Ada Lovelace

**Champion:**
Needs Champion

---

### Proposal Classification

**Proposal Type:**
- [x] RFP-aligned proposal
- [ ] Individual initiative

**RFP / Roadmap Area:**
RFP-14, Wallet and dApp integration tooling

**Label:**
wallet-apps

---

### Funding & Timeline

**Total Funding Request:**
300,000 CC

**Project Duration:**
9 months

**Maximum Amount:**
N/A

**Maximum Duration:**
N/A
`;

const TEMPLATE_BODY = require('fs').readFileSync(require('path').join(__dirname, '../../../pull_request_template.md'), 'utf8');
const PATH = 'rfps/developer-experience-tooling-education/2026-12-Example-wallet-kit.md';

const fails = rs => rs.filter(r => r.status === 'fail').map(r => r.id);

test('parsers', () => {
  assert.strictEqual(parseAmount('1,270,000 CC'), 1270000);
  assert.strictEqual(parseAmount('500K CC'), 500000);
  assert.strictEqual(parseAmount('**1.2M** CC'), 1200000);
  assert.strictEqual(parseMonths('15 months (3-month build)'), 15);
  assert.strictEqual(parseMonths('26 weeks'), 6);
  assert.deepStrictEqual(findRfpNumbers('RFP-1 and rfp #27, not RFP 2026'), [1, 27]);
});

test('complete proposal passes', () => {
  assert.deepStrictEqual(fails(ic.checkProposalFile(PATH, GOOD_MD)), []);
  assert.deepStrictEqual(fails(checkPr({ title: 'Proposal: Wallet Kit', body: GOOD_BODY }, PATH, GOOD_MD)), []);
});

test('missing pieces fail with specific messages', () => {
  const md = GOOD_MD
    .replace('| **Champion** | Needs Champion |', '| **Champion** | |')
    .replace(/## Acceptance Criteria\n.*\n/, '')
    .replace(/### Volatility Stipulation\n.*\n/, '');
  const results = ic.checkProposalFile(PATH, md);
  assert.deepStrictEqual(fails(results).sort(), ['info-table', 'sections', 'volatility']);
  assert.match(results.find(r => r.id === 'sections').detail, /Acceptance Criteria/);
});

test('RFP in the wrong folder fails', () => {
  const results = ic.checkProposalFile('rfps/security-assurance-incident-readiness/2026-12-x.md', GOOD_MD);
  assert.match(results.find(r => r.id === 'rfp').detail, /developer-experience-tooling-education/);
});

test('mismatched milestone total is a warning, not a failure', () => {
  const results = ic.checkProposalFile(PATH, GOOD_MD.replace('200,000 CC upon', '150,000 CC upon'));
  assert.strictEqual(results.find(r => r.id === 'funding-sum').status, 'warn');
});

test('unfilled PR template fails, over-maximum fails', () => {
  const blank = checkPr({ title: 'my proposal', body: TEMPLATE_BODY }, PATH, GOOD_MD);
  assert.ok(fails(blank).includes('pr-fields'));
  assert.strictEqual(blank.find(r => r.id === 'title').status, 'warn');
  const over = checkPr({ title: 'Proposal: X', body: GOOD_BODY.replace('**Maximum Amount:**\nN/A', '**Maximum Amount:**\n250,000 CC') }, PATH, GOOD_MD);
  assert.ok(fails(over).includes('max-amount'));
});

test('ticking both proposal types fails', () => {
  const both = GOOD_BODY.replace('- [ ] Individual initiative', '- [x] Individual initiative');
  const results = checkPr({ title: 'Proposal: Wallet Kit', body: both }, PATH, GOOD_MD);
  assert.ok(fails(results).includes('pr-fields'));
  assert.match(results.find(r => r.id === 'pr-fields').detail, /tick only one box/);
});

// ---- run() against a fake GitHub client

function fakeGitHub({ files, md, labels = [], comments = [] }) {
  const calls = [];
  const state = { labels: [...labels], comments: [...comments] };
  const api = {
    paginate: async (fn, args) => fn(args).then(r => r.data),
    rest: {
      pulls: { listFiles: async () => ({ data: files }) },
      repos: { getContent: async () => ({ data: { content: Buffer.from(md).toString('base64') } }) },
      issues: {
        listComments: async () => ({ data: state.comments }),
        createComment: async a => { calls.push(['create', a]); state.comments.push({ id: 1, body: a.body, user: { type: 'Bot' } }); },
        updateComment: async a => { calls.push(['update', a]); state.comments[0].body = a.body; },
        addLabels: async a => { calls.push(['addLabels', a.labels]); state.labels.push(...a.labels); },
        removeLabel: async a => { calls.push(['removeLabel', a.name]); state.labels = state.labels.filter(l => l !== a.name); },
      },
    },
  };
  return { api, calls, state };
}
const ctx = (body, labels = []) => ({
  repo: { owner: 'canton-foundation', repo: 'canton-dev-fund' },
  payload: { pull_request: { number: 9, title: 'Proposal: Wallet Kit', body, labels: labels.map(name => ({ name })), user: { login: 'ada' }, head: { sha: 'abc', repo: { name: 'canton-dev-fund', owner: { login: 'ada' } } } } },
});
const core = { info: () => {} };
const added = [{ filename: PATH, status: 'added', additions: 40 }];

test('run: incomplete PR gets one comment and needs-info', async () => {
  const gh = fakeGitHub({ files: added, md: GOOD_MD.replace(/## Acceptance Criteria\n.*\n/, '') });
  await ic.run({ github: gh.api, context: ctx(GOOD_BODY), core });
  assert.deepStrictEqual(gh.calls.map(c => c[0]), ['create', 'addLabels']);
  assert.match(gh.calls[0][1].body, /❌ \| Required sections/);
  assert.match(gh.calls[0][1].body, /^<!-- dev-fund-intake-check -->\n> 🧪 \*\*Beta:\*\*/);
});

test('run: fixed PR updates the same comment and removes needs-info', async () => {
  const gh = fakeGitHub({ files: added, md: GOOD_MD, labels: ['needs-info'], comments: [{ id: 1, body: '<!-- dev-fund-intake-check --> old', user: { type: 'Bot' } }] });
  await ic.run({ github: gh.api, context: ctx(GOOD_BODY, ['needs-info']), core });
  assert.deepStrictEqual(gh.calls.map(c => c[0]), ['update', 'removeLabel']);
  assert.match(gh.state.comments[0].body, /All required items are present/);
});

test('run: edits to existing proposals are skipped', async () => {
  const gh = fakeGitHub({ files: [{ filename: PATH, status: 'modified', additions: 2 }], md: '' });
  await ic.run({ github: gh.api, context: ctx(''), core });
  assert.deepStrictEqual(gh.calls, []);
});

test('run: skip label is respected', async () => {
  const gh = fakeGitHub({ files: added, md: '' });
  await ic.run({ github: gh.api, context: ctx('', ['skip-intake-check']), core });
  assert.deepStrictEqual(gh.calls, []);
});

test('run: a misplaced proposal is still checked and flagged', async () => {
  const gh = fakeGitHub({ files: [{ filename: 'rfps/2026-12-x.md', status: 'added', additions: 40 }], md: GOOD_MD });
  await ic.run({ github: gh.api, context: ctx(GOOD_BODY), core });
  assert.deepStrictEqual(gh.calls.map(c => c[0]), ['create', 'addLabels']);
  assert.match(gh.calls[0][1].body, /❌ \| Proposal file location/);
});
