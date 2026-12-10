# How the proposal PR checks work

Two GitHub Actions run on every proposal PR: the **intake check** (is the
proposal complete?) and the **RFP category check** (which RFP does it answer?).
Neither one ever closes a PR. GitHub draws the diagrams below; to edit one,
change its Mermaid code and the picture updates.

Code: [`intake-check/`](intake-check/) · [`rfp-category-check/`](rfp-category-check/) · [`shared/`](shared/) · workflows in [`../workflows/`](../workflows/)

## High level

What happens when someone opens or updates a proposal PR.

```mermaid
flowchart TD
    A["Applicant opens or updates a PR<br/>that touches proposals/ or rfps/"] --> B{{"GitHub runs two workflows<br/>(pull_request_target)"}}

    B --> IC["<b>Intake check</b><br/>Is the proposal complete?"]
    B --> RC["<b>RFP category check</b><br/>Which RFP does it answer?"]

    IC --> IC1["Reads the PR description<br/>and the new proposal file"]
    IC1 --> IC2["Runs ~19 format checks"]
    IC2 --> IC3["Posts one comment with a ✅ / ❌ / ⚠️ table<br/>(edited in place on every push)"]
    IC2 --> IC4{"Anything<br/>required missing?"}
    IC4 -- yes --> IC5["Adds <code>needs-info</code>"]
    IC4 -- no --> IC6["Removes <code>needs-info</code><br/>→ ready for a champion"]

    RC --> RC1{"Applicant chose<br/>Individual initiative only?"}
    RC1 -- yes --> RC2["Leaves it unlabeled<br/>(their choice wins)"]
    RC1 -- no --> RC3{"RFP found by number<br/>or keyword?"}
    RC3 -- yes --> RC4["Adds the RFP label,<br/>e.g. <code>rfp-14:wallet-dapp-tooling</code>"]
    RC3 -- no --> RC5["Comments once asking for the RFP<br/>(+ <code>needs-rfp-category</code> if under rfps/)"]

    IC3 & IC5 & IC6 & RC2 & RC4 & RC5 --> R["Reviewer triages the PR<br/>using the comment and labels"]

    classDef wf fill:#e8f0fe,stroke:#4a6fd8;
    classDef out fill:#eef7ee,stroke:#3c8c3c;
    class IC,RC wf;
    class IC3,IC5,IC6,RC2,RC4,RC5 out;
```

**Safe by design:** both workflows check out scripts from the *base* branch
and read the proposal through the GitHub API as text. Code in the PR is
never run, even though the workflows have write access.

## What happens on one push

The same flow as a sequence: who talks to whom, in order, when an applicant
pushes to a proposal PR. Both workflows run side by side; the intake check is
shown in full, and the RFP check follows the same pattern.

```mermaid
sequenceDiagram
    autonumber
    actor A as Applicant
    participant GH as GitHub
    participant WF as Workflow runner
    participant S as Check script<br/>(from base branch)
    participant API as GitHub API

    A->>GH: Push to proposal PR (proposals/ or rfps/)
    GH->>WF: pull_request_target event<br/>(intake-check + rfp-category-check)
    Note over WF: Older run for the same PR<br/>is cancelled (concurrency)
    WF->>WF: Check out .github/scripts<br/>from the BASE branch only
    WF->>S: run({ github, context, core })

    S->>API: List the PR's files
    API-->>S: Files changed
    alt No new proposal file, or skip-intake-check label
        S-->>WF: Stop, nothing to check
    else New proposal found
        S->>API: Read the proposal file (as text)
        API-->>S: Markdown content
        S->>S: Parse PR + proposal, run ~19 checks,<br/>build comment (with beta notice)
        S->>API: Find the bot's existing comment (by marker)
        alt No comment yet
            S->>API: Create comment
        else Comment exists and changed
            S->>API: Edit comment in place
        end
        S->>API: Add or remove needs-info
    end

    API-->>A: Comment + labels appear on the PR
    Note over A,API: Applicant fixes and pushes again,<br/>and the same comment refreshes
```

## Low level

What each script does, step by step, and which file does it. Both checks
take their settings (labels, folders, required fields, RFP keywords) from
their own `config.js`, and share the helpers in `shared/`.

### Intake check — `intake-check/index.js → run()`

```mermaid
flowchart TD
    W["<b>workflows/intake-check.yml</b><br/>on PR opened · edited · pushed · reopened · ready for review"]
    W --> S1

    S1{"<b>1 · Should this PR be checked?</b><br/>lib/files.js finds the new proposal file"}
    S1 -- "no: skip-intake-check label,<br/>or no new proposal file" --> X0["stop"]

    S1 -- yes --> S2["<b>2 · Read the PR and the proposal</b><br/>lib/proposal.js → info table, sections,<br/>milestones, total, duration<br/>lib/pull-request.js → template fields<br/>shared/proposal-type.js → type checkboxes<br/>lib/text.js → amounts, months, RFP numbers"]

    S2 --> S3["<b>3 · Run the checks</b> (lib/results.js)<br/>order set in checks/index.js"]

    S3 --> C1["<b>checks/pull-request.js</b><br/>PR title · uses template · required fields<br/>(incl. exactly one proposal type) · totals match ·<br/>max amount · max duration · type vs location"]
    S3 --> C2["<b>checks/proposal-file.js</b><br/>location · file name · info table ·<br/>required + recommended sections · milestones ·<br/>funding adds up · volatility · RFP vs folder · SIG label"]
    S3 --> C3["<b>checks/pr-files.js</b><br/>one proposal per PR · stray files"]

    C1 & C2 & C3 --> S4["<b>4 · Report</b><br/>lib/report.js → comment table<br/>shared/beta.js → beta notice<br/>shared/github.js → post or edit the one comment"]
    S4 --> S5{"Any ❌?"}
    S5 -- yes --> L1["add <code>needs-info</code>"]
    S5 -- no --> L2["remove <code>needs-info</code>"]

    classDef step fill:#e8f0fe,stroke:#4a6fd8;
    classDef chk fill:#fff4e5,stroke:#d08c1a;
    classDef out fill:#eef7ee,stroke:#3c8c3c;
    classDef stop fill:#f3f3f3,stroke:#999;
    class S1,S2,S3,S4 step;
    class C1,C2,C3 chk;
    class L1,L2 out;
    class X0 stop;
```

### RFP category check — `rfp-category-check/index.js → run()`

```mermaid
flowchart TD
    W["<b>workflows/rfp-category-check.yml</b><br/>on PR opened · edited · pushed · reopened"]
    W --> S1{"<b>1 · Already has an RFP label?</b>"}
    S1 -- yes --> X1["stop"]
    S1 -- no --> S2{"<b>2 · Only 'Individual initiative' ticked?</b><br/>shared/proposal-type.js"}
    S2 -- yes --> X2["stop, no RFP label<br/>(clears <code>needs-rfp-category</code>)"]
    S2 -- no --> S3["<b>3 · Find and read the proposal</b><br/>shared/github.js (listFiles, readFile)"]
    S3 --> S4["<b>4 · Match RFPs</b> — lib/match.js<br/>RFP numbers in the PR or file header first;<br/>otherwise keywords anywhere in the file<br/>(28 RFPs + keywords in config.js)"]
    S4 --> S5{"Match?"}
    S5 -- yes --> L1["add the RFP label(s),<br/>remove <code>needs-rfp-category</code>"]
    S5 -- no --> L2["under rfps/ → add <code>needs-rfp-category</code><br/>comment once (lib/messages.js + shared/beta.js):<br/>ask for the RFP, or note it's an individual initiative"]

    classDef step fill:#e8f0fe,stroke:#4a6fd8;
    classDef out fill:#eef7ee,stroke:#3c8c3c;
    classDef stop fill:#f3f3f3,stroke:#999;
    class S1,S2,S3,S4 step;
    class L1,L2 out;
    class X1,X2 stop;
```

### Where things live

| Want to change… | Edit |
|---|---|
| Required sections, fields, labels, folders | `intake-check/config.js` |
| Add or reorder a check | a file in `intake-check/checks/`, then `checks/index.js` |
| Comment wording | `intake-check/lib/report.js`, `rfp-category-check/lib/messages.js` |
| RFP labels and keywords | `rfp-category-check/config.js` |
| Turn the beta notice off | `BETA = false` in `shared/beta.js` |
| GitHub API calls | `shared/github.js` |
