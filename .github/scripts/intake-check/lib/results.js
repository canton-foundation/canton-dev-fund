// Check results and running a list of checks.
// A check is a function (ctx) -> result | result[] | null; null means "doesn't apply".

'use strict';

const result = status => (id, label, detail) => ({ id, label, status, detail });
const pass = result('pass');
const fail = result('fail');
const warn = result('warn');

function runChecks(checks, ctx) {
  return checks.flatMap(check => [check(ctx)].flat().filter(Boolean));
}

const hasFailures = results => results.some(r => r.status === 'fail');

module.exports = { pass, fail, warn, runChecks, hasFailures };
