// Beta notice shown at the top of every bot comment while the PR checks are
// new. To drop it, set BETA to false (or remove the withBeta calls).

'use strict';

const BETA = true;

const BETA_BANNER =
  '> 🧪 **Beta:** these automated checks are a work in progress. If anything looks wrong or unclear, reply on this PR and let us know. Your feedback helps us improve them.';

// Puts the banner under the comment's marker line, so findComment still works.
function withBeta(marker, body) {
  if (!BETA) return `${marker}\n${body}`;
  return `${marker}\n${BETA_BANNER}\n\n${body}`;
}

module.exports = { BETA, BETA_BANNER, withBeta };
