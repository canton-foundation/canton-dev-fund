# PR check scripts

Scripts behind the proposal PR workflows. Each workflow checks out this folder
from the base branch and calls the script's `run()` through
`actions/github-script`. No code from the PR is ever run.

| Folder | Workflow | What it does |
|---|---|---|
| `intake-check/` | `workflows/intake-check.yml` | Formal checks on new proposals; one comment, `needs-info` label |
| `rfp-category-check/` | `workflows/rfp-category-check.yml` | Adds the RFP label; asks for the RFP if none is found |
| `shared/` | | GitHub calls used by both, and the beta notice (`beta.js`) on every bot comment |

For flowcharts of how it all fits together, see [ARCHITECTURE.md](ARCHITECTURE.md).

Each check folder has the same layout: `index.js` (the steps), `config.js`
(settings), `lib/` (helpers) and `test/`.

## Run locally

Needs Node 18 or newer. No install step: the repo's `package.json` has no
dependencies, only these shortcuts. They work from any folder in the repo.

```
npm test                    # tests for both checks
npm run check               # dry run on every proposal
npm run check:fails         # only proposals with a failing check
npm run check -- <path>     # one proposal, or a folder of them
npm run check:json          # same as check, as JSON
```

The dry run covers the proposal-file checks. PR title and description checks,
and the RFP check's labels and comments, need a real PR. It exits with 1 when
any proposal fails a check; that's expected for older proposals written before
the current template.