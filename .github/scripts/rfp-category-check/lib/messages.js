// The comment posted when no RFP is found.

'use strict';

const config = require('../config');
const { withBeta } = require('../../shared/beta');

function noRfpComment({ author, underRfps }) {
  const { roadmap, rfpIndex } = config.links;
  const body = underRfps
    ? `@${author}, thanks for your proposal. It is filed under \`rfps/\` but doesn't say which RFP it answers. Please add the RFP number (for example \`RFP-14\`) to the RFP field of your proposal. The [RFP index](${rfpIndex}) lists each RFP and its folder.`
    : `@${author}, thanks for your proposal. We couldn't find an RFP reference, so it will be reviewed as an **individual initiative**. Individual initiatives are welcome, but they compete with work the Foundation has already prioritized, so show strong ecosystem demand and a clear champion.\n\nIf it does answer one of the [published RFPs](${roadmap}), name the RFP in your proposal and move the file to the matching folder listed in the [RFP index](${rfpIndex}).`;
  return withBeta(config.marker, body);
}

module.exports = { noRfpComment };
