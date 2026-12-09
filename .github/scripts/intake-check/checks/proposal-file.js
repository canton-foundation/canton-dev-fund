// Checks on the proposal file. Each takes { proposal } and returns a result,
// or null when it doesn't apply.

'use strict';

const config = require('../config');
const { isPlaceholder, formatCC } = require('../lib/text');
const { pass, fail, warn } = require('../lib/results');

function location({ proposal: p }) {
  const label = 'Proposal file location';
  if (p.validLocation) return pass('location', label, `\`${p.path}\``);
  return fail('location', label,
    `\`${p.path}\` should be in \`/proposals/\` (individual initiatives) or \`/rfps/<category>/\` (RFP-aligned). See [rfps/README.md](../blob/main/rfps/README.md).`);
}

function fileName({ proposal: p }) {
  if (config.paths.fileName.test(p.name)) return pass('filename', 'File name', `\`${p.name}\``);
  return warn('filename', 'File name', `\`${p.name}\` should follow \`YYYY-MM-Organization-short-name.md\` with no spaces.`);
}

function infoTable({ proposal: p }) {
  const label = 'Proposal information table';
  if (!Object.keys(p.info).length) {
    return fail('info-table', label, 'The proposal information table from `proposals/_template.md` is missing.');
  }
  const missing = config.infoFields
    .filter(f => !config.optionalInfoFields.includes(f) && isPlaceholder(p.info[f]));
  if (missing.length) {
    return fail('info-table', label, `Fill in: ${missing.join(', ')}. Use \`Needs Champion\` if you don't have a champion yet.`);
  }
  return pass('info-table', label, 'Author, organization, champion, funding and duration filled in.');
}

function requiredSections({ proposal: p }) {
  const missing = p.missingSections.required;
  if (missing.length) {
    return fail('sections', 'Required sections', `Missing: ${missing.join(', ')}. Section names come from \`proposals/_template.md\`.`);
  }
  return pass('sections', 'Required sections', 'All required template sections present.');
}

function recommendedSections({ proposal: p }) {
  const missing = p.missingSections.advisory;
  if (!missing.length) return null;
  return warn('sections-advisory', 'Recommended sections', `Consider adding: ${missing.join(', ')} (write "No backward compatibility impact." if none).`);
}

function milestones({ proposal: p }) {
  if (p.milestoneCount > 0) return pass('milestones', 'Milestones defined', `${p.milestoneCount} milestone(s) found.`);
  return fail('milestones', 'Milestones defined', 'No milestones found. Use `### Milestone 1: <name>` headings or a milestone table.');
}

// Advisory only: bonuses, per-adopter payments and ranges make this hard to read reliably.
function fundingAddsUp({ proposal: p }) {
  const label = 'Milestone funding adds up';
  const ms = p.milestoneAmounts;
  if (p.total === null) return warn('funding-sum', label, 'Could not read the total funding request as a number.');
  if (!ms) return warn('funding-sum', label, 'Could not read per-milestone amounts from the Funding section. A reviewer will check this by hand.');
  const sum = ms.amounts.reduce((a, b) => a + b, 0);
  if (Math.abs(sum - p.total) <= Math.max(1, p.total * config.fundingSumTolerance)) {
    return pass('funding-sum', label, `Milestone payments in the ${ms.source} sum to ${formatCC(p.total)}.`);
  }
  return warn('funding-sum', label,
    `Milestone payments read from the ${ms.source} sum to ${formatCC(sum)}, but the total request is ${formatCC(p.total)}. If the split includes bonuses or per-adopter payments, say so in the Funding section.`);
}

function volatilityStipulation({ proposal: p }) {
  const limit = config.volatilityAfterMonths;
  const label = `Volatility stipulation (projects over ${limit} months)`;
  if (p.durationParts > 1 && !p.mentionsVolatility) {
    return warn('volatility', label,
      `The duration has several parts (for example build plus adoption or maintenance). If the whole grant runs over ${limit} months, add the Volatility Stipulation from the template.`);
  }
  if (p.months === null) return warn('volatility', label, 'Could not read the project duration in months.');
  if (p.months > limit && !p.mentionsVolatility) {
    return fail('volatility', label, `Duration is ${p.months} months, so the proposal needs the Volatility Stipulation from the template.`);
  }
  return pass('volatility', label, p.mentionsVolatility ? 'Included.' : `Not needed (${p.months} months).`);
}

function rfpMatchesFolder({ proposal: p }) {
  const label = 'RFP identified';
  if (p.folder) {
    const inFolder = p.rfps.filter(n => config.rfpToFolder[n] === p.folder);
    if (!p.rfps.length) {
      return fail('rfp', label, `Proposals in \`rfps/${p.folder}/\` must name the RFP they answer (for example \`RFP-${config.rfpFolders[p.folder][0]}\`) in the RFP field.`);
    }
    if (!inFolder.length) {
      const n = p.rfps[0];
      return fail('rfp', label, `RFP-${n} belongs in \`rfps/${config.rfpToFolder[n]}/\`, not \`rfps/${p.folder}/\`.`);
    }
    return pass('rfp', label, `RFP-${inFolder.join(', RFP-')}.`);
  }
  if (p.inProposals) {
    if (!p.rfps.length) return pass('rfp', label, 'Individual initiative (no RFP).');
    const n = p.rfps[0];
    return warn('rfp', label, `This names RFP-${n}. RFP-aligned proposals now go in \`rfps/${config.rfpToFolder[n]}/\`; \`/proposals/\` is for individual initiatives.`);
  }
  return null;
}

function sigLabel({ proposal: p }) {
  if (!p.label || isPlaceholder(p.label)) return null;
  if (config.sigLabels.includes(p.label)) return pass('label', 'Label', `\`${p.label}\``);
  return warn('label', 'Label', `\`${p.label}\` is not one of the available labels in \`proposals/_template.md\`.`);
}

module.exports = {
  location, fileName, infoTable, requiredSections, recommendedSections,
  milestones, fundingAddsUp, volatilityStipulation, rfpMatchesFolder, sigLabel,
};
