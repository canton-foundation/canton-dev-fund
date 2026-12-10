// Checks on the PR title and description. Each takes { pr, proposal } and
// returns a result, or null when it doesn't apply.

'use strict';

const config = require('../config');
const { parseAmount, parseMonths, formatCC } = require('../lib/text');
const { pass, fail, warn } = require('../lib/results');

function title({ pr }) {
  if (/^proposal:\s*\S/i.test(pr.title)) return pass('title', 'PR title', `\`${pr.title}\``);
  return warn('title', 'PR title', 'Use `Proposal: <Project Name>` as the PR title.');
}

function usesTemplate({ pr }) {
  if (pr.usesTemplate) return null;
  return fail('pr-template', 'PR description uses the submission template',
    'Copy the template from `.github/pull_request_template.md` into the PR description and fill it in.');
}

function requiredFields({ pr }) {
  if (!pr.usesTemplate) return null;
  const fields = [...config.prRequiredFields, ...config.prOptionalRequiredFields.filter(([k]) => pr.has(k))];
  const missing = fields.filter(([k]) => !pr.value(k)).map(([, name]) => name);
  if (!pr.rfpAligned && !pr.individual) missing.push('Proposal Type (tick one box)');
  if (pr.rfpAligned && pr.individual) missing.push('Proposal Type (tick only one box, not both)');
  if (pr.rfpAligned && !pr.value('rfp / roadmap area')) missing.push('RFP / Roadmap Area');
  if (missing.length) return fail('pr-fields', 'PR description fields', `Fill in: ${missing.join(', ')}.`);
  return pass('pr-fields', 'PR description fields', 'All required fields filled in.');
}

function totalsMatch({ pr, proposal }) {
  if (!pr.usesTemplate) return null;
  const prTotal = parseAmount(pr.value('total funding request'));
  if (prTotal === null || proposal.total === null || Math.abs(prTotal - proposal.total) <= 1) return null;
  return fail('totals-match', 'Funding request matches the proposal',
    `PR says ${formatCC(prTotal)}; the proposal says ${formatCC(proposal.total)}.`);
}

function withinMaxAmount({ pr, proposal }) {
  if (!pr.usesTemplate) return null;
  const max = parseAmount(pr.value('maximum amount'));
  const total = parseAmount(pr.value('total funding request')) ?? proposal.total;
  if (max === null || total === null) return null;
  const label = 'Within RFP maximum amount';
  if (total > max) return fail('max-amount', label, `Requests ${formatCC(total)}; the RFP maximum is ${formatCC(max)}.`);
  return pass('max-amount', label, `Under the ${formatCC(max)} maximum.`);
}

function withinMaxDuration({ pr, proposal }) {
  if (!pr.usesTemplate) return null;
  const max = parseMonths(pr.value('maximum duration'));
  const months = parseMonths(pr.value('project duration')) ?? proposal.months;
  if (max === null || months === null) return null;
  const label = 'Within RFP maximum duration';
  if (months > max) return fail('max-duration', label, `${months} months requested; the RFP maximum is ${max} months.`);
  return pass('max-duration', label, `Within the ${max}-month maximum.`);
}

function typeMatchesLocation({ pr, proposal }) {
  if (!pr.usesTemplate || !pr.individual || !proposal.folder) return null;
  return warn('type-location', 'Proposal type matches location', 'Marked as an individual initiative but filed under `rfps/`.');
}

module.exports = { title, usesTemplate, requiredFields, totalsMatch, withinMaxAmount, withinMaxDuration, typeMatchesLocation };
