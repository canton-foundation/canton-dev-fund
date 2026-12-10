// Run with: node --test .github/scripts/rfp-category-check/test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { run } = require('../index');
const { searchText, matchCategories } = require('../lib/match');

const text = (content, extra = {}) => searchText({ title: '', body: '', filename: 'proposals/x.md', content, ...extra });

test('RFP numbers map straight to labels', () => {
  assert.deepStrictEqual(matchCategories(text('| RFP | RFP-1 |')), ['rfp-01:party-hosting']);
  assert.deepStrictEqual(matchCategories(text('', { filename: 'rfps/x/2026-12-RFP-27-y.md' })), ['rfp-27:security-monitoring']);
});

test('numbers below the header are ignored; keywords are the fallback', () => {
  const md = 'header\n'.repeat(45) + 'unlike RFP-9, this is about party hosting';
  assert.deepStrictEqual(matchCategories(text(md)), ['rfp-01:party-hosting']);
});

// ---- run() against a fake GitHub client
function fake({ filename, md, labels = [], comments = [], body = '' }) {
  const calls = [];
  const github = {
    paginate: async (fn, a) => (await fn(a)).data,
    rest: {
      pulls: { listFiles: async () => ({ data: [{ filename }] }) },
      repos: { getContent: async () => ({ data: { content: Buffer.from(md).toString('base64') } }) },
      issues: {
        listComments: async () => ({ data: comments }),
        createComment: async a => calls.push(['comment', a.body]),
        addLabels: async a => calls.push(['add', a.labels]),
        removeLabel: async a => calls.push(['remove', a.name]),
      },
    },
  };
  const context = { repo: { owner: 'o', repo: 'r' }, payload: { pull_request: { number: 1, title: 'Proposal: X', body, labels: labels.map(name => ({ name })), user: { login: 'ada' }, head: { sha: 's', repo: { name: 'r', owner: { login: 'ada' } } } } } };
  return { calls, args: { github, context, core: { info: () => {} } } };
}

test('no RFP under rfps/: label and comment, never close', async () => {
  const f = fake({ filename: 'rfps/developer-experience-tooling-education/x.md', md: '# hi' });
  await run(f.args);
  assert.deepStrictEqual(f.calls.map(c => c[0]), ['add', 'comment']);
  assert.deepStrictEqual(f.calls[0][1], ['needs-rfp-category']);
});

test('no RFP under proposals/: comment only, as an individual initiative', async () => {
  const f = fake({ filename: 'proposals/x.md', md: '# hi' });
  await run(f.args);
  assert.deepStrictEqual(f.calls.map(c => c[0]), ['comment']);
  assert.match(f.calls[0][1], /individual initiative/);
  assert.match(f.calls[0][1], /^<!-- rfp-category-check -->\n> 🧪 \*\*Beta:\*\*/);
});

test('comments only once', async () => {
  const f = fake({ filename: 'proposals/x.md', md: '# hi', comments: [{ body: '<!-- rfp-category-check -->', user: { type: 'Bot' } }] });
  await run(f.args);
  assert.deepStrictEqual(f.calls, []);
});

test('RFP added later: label applied, needs-rfp-category removed', async () => {
  const f = fake({ filename: 'rfps/security-assurance-incident-readiness/x.md', md: '| RFP | RFP 27 |', labels: ['needs-rfp-category'] });
  await run(f.args);
  assert.deepStrictEqual(f.calls, [['add', ['rfp-27:security-monitoring']], ['remove', 'needs-rfp-category']]);
});

const INDIVIDUAL = '**Proposal Type:**\n- [ ] RFP-aligned proposal\n- [x] Individual initiative\n';
const BOTH = '**Proposal Type:**\n- [x] RFP-aligned proposal\n- [x] Individual initiative\n';

test('individual initiative keeps its classification: no RFP label from keywords, no comment', async () => {
  const f = fake({ filename: 'proposals/x.md', md: 'A wallet sdk for Canton', body: INDIVIDUAL });
  await run(f.args);
  assert.deepStrictEqual(f.calls, []);
});

test('both proposal types ticked: falls back to normal matching', async () => {
  const f = fake({ filename: 'proposals/x.md', md: 'A wallet sdk for Canton', body: BOTH });
  await run(f.args);
  assert.deepStrictEqual(f.calls, [['add', ['rfp-14:wallet-dapp-tooling']]]);
});
