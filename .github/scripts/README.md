# PR check scripts

Scripts behind the proposal PR workflows. Each workflow checks out this folder
from the base branch and calls the script's `run()` through
`actions/github-script`. No code from the PR is ever run.

| Folder | Workflow | What it does |
|---|---|---|
| `intake-check/` | `workflows/intake-check.yml` | Formal checks on new proposals; one comment, `needs-info` label |
| `rfp-category-check/` | `workflows/rfp-category-check.yml` | Adds the RFP label; asks for the RFP if none is found |
| `shared/` | | GitHub calls used by both |

Each check folder has the same layout: `index.js` (the steps), `config.js`
(settings), `lib/` (helpers) and `test/`.

## Run locally

Needs Node 18 or newer. No install step.

```
node --test .github/scripts/*/test/*.test.js
node .github/scripts/intake-check/cli.js proposals/<file>.md
```
