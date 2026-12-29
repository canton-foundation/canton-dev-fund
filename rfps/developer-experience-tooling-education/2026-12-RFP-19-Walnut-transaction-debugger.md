## Development Fund Proposal

| Field | Details |
|---|---|
| **Author** | Roman Mazur (roman@walnut.dev), Djordje Todorovic (djordje@walnut.dev), Marija Mijailovic (marija@walnut.dev) |
| **Organization** | Walnut |
| **RFP** | RFP-19 |
| **Champion** | Curtis Hrischuk, Digital Asset |
| **Total Funding Request** | 5,965,000 CC |
| **Project Duration** | ~63 weeks of delivery and adoption, followed by 12 months of maintenance |
| **Status** | Draft |
| **PR** | |
| **Created** | 2026-12-28 |
| **Approved** | |
| **Label** | daml-tooling |

---

## Abstract

We propose `dpm debug`, a transaction debugger for Canton built on `dpm trace`. It re-runs a transaction on the developer’s machine, in the same Daml engine that Canton uses, and shows which step failed, on which line, and with which values. It also shows profiling information such as the size of each event and the time spent in each function, so the developer can see what makes a transaction expensive. A local web UI shows the same information visually. `dpm debug` uses only the data the developer’s own participant can see, submits nothing to the ledger, and needs no changes to the compiler, the Daml engine, or Canton.

This proposal is built for the Daml compiler as it exists today and does not depend on any compiler changes. This way, Canton gets a highly functional debugger without having to wait for new compiler features. Later, a more robust solution will follow, which is also the standard way to build debuggers: the compiler will emit debug info, and `dpm debug` will consume it once it is available. To support this, we will share our findings and debug info requirements with the Digital Asset team and file them as issues. We have discussed this plan with our champion, Curtis Hrischuk, and it is aligned with the Digital Asset team’s vision and plans.

## Motivation

Canton has no transaction debugger, and it is one of the most requested features in the ecosystem. When a transaction fails, the developer gets an error message, and `dpm trace` shows the transaction. Developers miss the ability to step through a transaction and see the values. To find the line, `dpm trace` searches the source for the error text, using `damlc inspect` only to pick the module. So it cannot tell apart two checks with the same text ([dpm-trace#124](https://github.com/walnuthq/dpm-trace/issues/124)) or show a line for each event ([dpm-trace#126](https://github.com/walnuthq/dpm-trace/issues/126)). Moonsong Labs ran into both when they tested `dpm trace` and asked that matches inside the failing choice come first ([comment](https://github.com/canton-foundation/canton-dev-fund/issues/824#issuecomment-6807074336)).

We propose `dpm debug`. It runs a transaction again on the developer’s machine, on the contracts the participant had at a chosen offset. At each step, it shows:

- the function and its values
- the source line, when it is available
- fetches, key lookups, and the values that made a check fail, which the Ledger API does not show

The developer can step into and over calls, and go back. It works for both failed and successful transactions.

`dpm debug` also helps with profiling. Today, `prepare` gives one traffic number for the whole transaction. `dpm debug` shows the size of each event and the time spent in each function, so the developer can see what to change. This works for transactions before deployment as well as those already on MainNet.

## Specification

### 1. Objective

`dpm debug` shows which step of a transaction failed, on which line, and with which values. It also shows the size of each event and the time spent in each function. It needs no changes to the compiler, the Daml engine, or Canton.

### 2. Implementation Mechanics

`dpm debug` runs the transaction again on the developer’s machine. It uses the same Daml engine as Canton. It reads the transaction, the contracts, and the packages from the participant, and writes nothing.

The transaction runs in a local runner: a small program, written in Scala, that calls the Daml engine. `dpm debug` builds it with the Scala compiler that comes with the Daml SDK, so nothing else needs to be installed. `dpm debug` gives the runner the contracts and packages, and the runner returns the markers and the result. Everything else, such as source lines, the tree, and stepping, is done in `dpm debug`.

```mermaid
flowchart TD
    I["<b>1. Input</b><br/>update ID, saved command (export.json)<br/>or new command"]
    P["<b>2. Read from the participant</b><br/>the update, contracts at offset N,<br/>packages (.dalf)"]
    S["<b>3. Find the steps</b> (runner)<br/>steps of each choice in the .dalf,<br/>real names of renamed fields"]
    M["<b>4. Add markers and run</b> (runner)<br/>TRACE before and after each step,<br/>run in the local Daml engine, nothing is committed"]
    L["<b>5. Find the lines</b> (Go)<br/>from the .dalf where it has them,<br/>else matched with the Daml source"]
    T["<b>6. Recording</b> (Go)<br/>steps, lines, values, failed step,<br/>tree and stepper"]
    I --> P --> S --> M --> L --> T
```

1. Take an update ID, a saved command (`export.json`) or a new command.
2. Read the update, the contracts at offset N and the packages (`.dalf`) from the participant.
3. Find the steps of each choice in the `.dalf`: creates, fetches, exercises, `assertMsg` checks and calls to other functions.
4. Add a marker before and after each step, and run the transaction.
5. Find the source line of each step.
6. Show the result as a tree, or step by step.

The sections below follow one check through these steps. Take a `Transfer` choice that moves an amount from an account. Its first four actions are on lines 45, 46, 48 and 50. `amount` and `express` are arguments of the choice. The transaction runs with `express = True` and `amount = 60`, so the check on line 50 fails:

```scala
45        checkPositive amount
46        fee <- exercise feeCid CalculateFee with amount
47        let total = amount + fee
48        assertMsg "Invalid amount" (total <= balance)
49        when express do
50          assertMsg "Invalid amount" (amount <= 50)
```

#### Markers

A marker is a `TRACE` call. `TRACE` is a built-in Daml-LF instruction that writes a message to the log and changes nothing else. The runner adds markers to a copy of the `.dalf` in memory. The Daml source and the package on the participant stay the same.

Each contract on the participant says in which package its code is, by the package ID. The ID is computed from the package content, so the copy with markers would get a new ID, and the engine would not find it. The engine gets the packages as a table from package ID to package. The runner puts the copy in that table under the old ID, in place of the original. When a contract asks for the code in package X, the engine finds the copy. The engine normally checks that an ID matches the package content; the runner turns this check off.

In the `.dalf`, line 50 is:

```scala
case ds4 of
  true -> Demo:$$sc_Account_7 (LESS_EQ @Int64 ds2 50)
  false -> upure @Unit unit
```

The compiler renamed `express` to `ds4` and `amount` to `ds2`. `Demo:$$sc_Account_7` is a function the compiler made for `assertMsg "Invalid amount"`.

With markers, it becomes:

```scala
case ds4 of
  true ->
    ubind _ : Unit = upure @Unit unit
          _ : Unit = upure @Unit (TRACE @Unit "@@dbg|S|Demo:$$sc_Account_13|3" unit)
          _ : Unit = upure @Unit (TRACE @Unit
                       (APPEND_TEXT "@@dbg|C|Demo:$$sc_Account_13|3|"
                          (case LESS_EQ @Int64 ds2 50 of true -> "True"; false -> "False"))
                       unit)
          $dbg : Unit = Demo:$$sc_Account_7 (LESS_EQ @Int64 ds2 50)
          _ : Unit = upure @Unit (TRACE @Unit "@@dbg|E|Demo:$$sc_Account_13|3" unit)
    in upure @Unit $dbg
  false -> upure @Unit unit
```

Each message has the form `@@dbg|<letter>|<function>|<step>`. The runner keeps only the messages that start with `@@dbg|`. The letter says what happened: `S` the step started, `E` it ended, `C` the value of the condition. `A`, `K`, `L`, `D` and `V` carry values, as described in Values below. The function is the one the step is in, here `Demo:$$sc_Account_13`, which the compiler made for the body of `Transfer`. The step is its number in that function. The runner numbers the actions of each function from 0, in the order the `.dalf` has them, so the check on line 50, the fourth action, after those on lines 45, 46 and 48, is step `3`. This format is our own, not part of Daml.

With `amount = 60`, the run writes:

```scala
@@dbg|S|Demo:$$sc_Account_13|3
@@dbg|C|Demo:$$sc_Account_13|3|False
```

Step 3 has an `S` but no `E`: it started and never ended, so it is the step that failed. The `C` line shows why: the condition was `False`.

#### Values

Values are not matched with the source. The markers carry them, with their names:

- Arguments (`A`) and contract fields (`K`): one marker per field, with the real name from the `.dalf`, such as `@@dbg|A|Demo:$$sc_Account_13|amount|60`. A name the compiler changed, such as `ds2`, is shown as the field it reads, `amount`.
- `let` values, results of `x <- …` and function parameters: a `V` marker. A `let` the developer wrote also gets `L` before it and `D` after it, so it shows as its own line.

A value goes under the step that is open when its marker comes. For `Transfer` (shortened):

```javascript
S 0             start of checkPositive amount
V value|60      parameter of checkPositive, under step 0
E 0
S 1 … E 1       exercise CalculateFee
V fee|6         result of step 1
L total
V total|66
D total
S 3
C 3|False       step 3 starts and never ends
```

Values are shown for `Int`, `Text`, `Party`, `Bool`, `Numeric`, and `Optional`, as well as the lists of these. Other types show only the type, such as `<ContractId Fee>`.

The compiler keeps most `let`s in the .dalf with their names. It inlines or renames some, such as a local function or a tuple. For now, `dpm debug` does not show the name or value of such a `let`.

#### Source lines

The markers say that step 3 failed, but not on which line. The compiler keeps source lines for:

- functions outside templates
- `signatory` and `ensure`

It keeps no source lines for:

- the `controller` of a choice
- the body of a choice, including the parts the compiler moves into separate functions, such as a loop body

`damlc inspect` shows the same `.dalf`, so it has none either. So `dpm debug` puts two lists side by side and pairs them. The first list is the steps of the choice, in the order the `.dalf` has them:

```scala
0  checkPositive amount
1  exercise CalculateFee feeCid ..
2  assertMsg "Invalid amount" (total <= balance)
3  assertMsg "Invalid amount" (amount <= 50)
4  assertMsg "Invalid amount" (text /= "")
5  forA_ parts (assertMsg "Invalid amount" (part > 0))
6  checkSum ((sum parts) == amount)
7  create (this with balance = (balance - total) - share)
```

The second list is the lines of the same choice in the Daml source:

```scala
44        let checkSum ok = assertMsg "Invalid amount" ok
45        checkPositive amount
46        fee <- exercise feeCid CalculateFee with amount
47        let total = amount + fee
48        assertMsg "Invalid amount" (total <= balance)
49        when express do
50          assertMsg "Invalid amount" (amount <= 50)
51        case note of
52          None -> pure ()
53          Some text -> assertMsg "Invalid amount" (text /= "")
54        forA_ parts $ \part ->
55          assertMsg "Invalid amount" (part > 0)
56        checkSum (sum parts == amount)
57        let share = total / people
58        create this with balance = balance - total - share
```

A step and a line can be a pair only if they pass three rules:

1. The line must name the action of the step: `assertMsg` for an `assertMsg` step, `create` for a `create`, `checkPositive` for a call to `checkPositive`. A line that defines a function, such as `let checkSum ok = …` on line 44, does not count as a call to it. For `create` and `exercise`, the line must also name the template or the choice, such as `CalculateFee`.
2. If the step and the line both have a fixed error text, the texts must be the same. For example, a step with “Insufficient funds” cannot be paired with a line that says “Invalid amount”. In `Transfer`, every check says “Invalid amount”, so the text does not help here.
3. The `.dalf` has the steps in the same order as the source has the lines. So a later step must get a later line. For example, if step 2 is on line 48, step 3 cannot be on line 48 or before it, only after it.

Nothing else is compared. The condition is not, because in the `.dalf` it reads `ds2 <= 50`, not `amount <= 50`. The values from the run are not either; they come from the markers, as described in Values above.

A step inside a `case` branch or a local function is paired only with the lines of that branch or function. So step 4, in the `Some text ->` branch, gets line 53, and line 53 is not a choice for the other steps.

For `Transfer`, the rules give:

| Step | Lines with the same action | Line after the order rule |
| --- | --- | --- |
| 0 `checkPositive` | 45 | 45 |
| 1 `exercise CalculateFee` | 46 | 46 |
| 2 `assertMsg` (`total <= balance`) | 44, 48, 50, 55 | 48 |
| 3 `assertMsg` (`amount <= 50`) | 44, 48, 50, 55 | 50 |
| 4 `assertMsg` (`text /= ""`) | 53 | 53 |
| 5 `forA_` | 54 | 54 |
| 6 `checkSum` | 56 | 56 |
| 7 `create` | 58 | 58 |

Steps 2 and 3 have the same action and the same text, so only the order tells them apart. Between step 1 (line 46) and step 5 (line 54), only lines 48 and 50 are left. Step 4 does not count here: it is in the `Some text ->` branch, so it was paired on its own, with line 53. So step 2 is line 48 and step 3 is line 50.

If exactly one line fits, it is shown. Otherwise the line is shown as unavailable, so the developer is not pointed to a wrong line. One line can still be wrong in two known cases: a check inside a loop gets the line of the loop, and a check inside a `let` function gets the line of the call. `signatory`, `ensure` and functions outside templates need no matching, because the `.dalf` has their lines.

#### Result

`dpm debug` prints each step that ran, with its line and values:

```scala
✗ exercise Demo:Account.Transfer on <contract-id>
  Account.Transfer
    contract:  owner = Alice, balance = 100
    arguments: amount = 60, feeCid = <ContractId Fee>, express = True, note = Some "rent", parts = [20, 20], people = 2
  ├─ ✓ 44  let checkSum
  ├─ ✓ 45  checkPositive amount
  │    checkPositive  (value = 60)
  │    └─ ✓ 9  assertMsg "Invalid amount" (value > 0)  -> True
  ├─ ✓ 46  exercise CalculateFee feeCid ..
  │    Fee.CalculateFee
  │      contract:  owner = Alice, percent = 10
  │      arguments: amount = 60
  │    └─ ✓ 23  assertMsg "Invalid amount" (amount <= 1000)  -> True
  ├─ · fee = 6
  ├─ ✓ 47  let total = 66
  ├─ ✓ 48  assertMsg "Invalid amount" (total <= balance)  -> True
  └─ ✗ 50  assertMsg "Invalid amount" (amount <= 50)  -> False

FAILED: AssertionFailed: Invalid amount
> Demo:50 | assertMsg "Invalid amount" (amount <= 50)
Nothing was committed: the steps above ran, but the ledger did not change.
```

In step-by-step mode, the developer moves through the same steps: into a call, over it, out of it, back, or straight to the error.

#### Size, cost and time

With the `--profile` option, `dpm debug` also shows how large the transaction is, what it costs, and where the time goes. For the size, it encodes the transaction from the run and counts the bytes of each event and field, linked to its template, choice, and source line. The markers do not change the size of the transaction.

Traffic is counted in bytes. `dpm debug` shows which events and fields make the transaction large, and `dpm trace compare` shows how a change in the code changes the size. On a network that counts traffic, it also shows the estimate from `prepare` as the total. A local sandbox has no traffic, so `prepare` there returns 0, but the sizes work the same, so the developer can make a transaction smaller before it reaches TestNet or MainNet.

The time per function comes from the profiler in the Daml engine. The runner turns it on with `profileDir` in `EngineConfig`, and the engine writes a speedscope file, which `dpm debug` also turns into a flame graph. The markers add some time of their own, so the profile comes from a separate run without them.

### 3. Architectural Alignment

`dpm debug` follows the Canton privacy model. It connects to one participant and uses only the data that participant can see. Every result names that participant and the offset, so it is never shown as a global state. It uses the existing Ledger API and the same Daml engine as the participant. Canton, the engine and the compiler stay unchanged. It is part of `dpm trace`, not a completely new tool.

The runner uses the Daml engine from the developer’s SDK. If a new SDK release changes the engine’s Scala API, `dpm debug` supports that release only after we update the runner. The M4 CI report shows this on each release, and M9 covers the updates.

### 4. Backward Compatibility

No backward compatibility impact. `dpm debug` is a new command, it never submits to the ledger, and it does not change Daml applications, Canton nodes, or Ledger API semantics.

## Milestones and Deliverables

The following milestone estimates are development time for one engineer, with support from the Walnut team for adoption and maintenance.

Source lines inside a choice come from matching, and the M4 CI report shows the improvement as the compiler adds lines.

### Milestone 1: Runner and Full Transaction Tree

- **Estimated Delivery:** 11 weeks
- **Estimated Effort:** 11 engineer-weeks (1 engineer for 11 weeks)
- **Funding:** 605,000 CC
- **Focus:** Run a transaction in a local Daml engine on the participant’s contracts at an offset and show every node in it.
- **Deliverables / Value Metrics:**
  - A local runner that runs a transaction with the Daml engine on the developer’s machine, on the participant’s contracts at a chosen offset.
  - `dpm debug` for committed transactions, saved commands, and commands not submitted yet.
  - The developer can pick a contract and a choice, give the arguments, and run the choice locally on the ledger state at a chosen offset.
  - The full transaction tree with creates, exercises, fetches, and key lookups, and the template and choice of each node.
  - Input contracts that the participant cannot see are listed as missing, with the reason, so the run does not fail without an explanation.
  - Support for upgraded packages and interface choices, so a transaction gives the same result when its contracts were created with an older package version.
  - Documentation and tests with LocalNet examples.
- **Acceptance Criteria:**
  - For the documented examples, `dpm debug` gives the same result as the original.
  - Nothing is submitted to the ledger.
  - Every result shows its participant and offset.
  - For a documented example where the participant cannot see an input contract, the output names the missing contract.

### Milestone 2: Arguments and Local Variables

- **Estimated Delivery:** 6 weeks
- **Estimated Effort:** 6 engineer-weeks (1 engineer for 6 weeks)
- **Funding:** 330,000 CC
- **Focus:** Show the values at each node.
- **Deliverables / Value Metrics:**
  - Choice arguments, contract fields, and results for each node.
  - Real names of the contract fields and arguments used in a choice, read from the `.dalf`.
  - Values of `let` variables in a choice, for `Int`, `Text`, `Party`, `Bool`, `Numeric`, and `Optional`, as well as the lists of these.
- **Acceptance Criteria:**
  - For the documented examples, the values of each node match the contract and argument data from the ledger.
  - For the documented examples, fields renamed by the compiler are shown with their real names.
  - For the documented examples, when a check fails, the output shows the values of the `let` variables computed before it, except those the compiler has inlined or renamed, such as a local function or a tuple pattern.

### Milestone 3: Source Lines

- **Estimated Delivery:** 9 weeks
- **Estimated Effort:** 9 engineer-weeks (1 engineer for 9 weeks)
- **Funding:** 495,000 CC
- **Focus:** Link each node to a line in the Daml source.
- **Deliverables / Value Metrics:**
  - A source line for each node, from the package where it has one and from matching where it does not, or a note that the line is unavailable.
  - Step-by-step mode in the CLI: step into a call, step over it, step out, and go back, with the values at each step.
  - Public beta release of the `dpm debug` CLI, with installation instructions, so developers can use it while Milestones 4–7 are built.
- **Acceptance Criteria:**
  - For the documented examples, every node has a source line or a note that the line is unavailable.
  - For the documented examples, a developer can go step by step from the start of the transaction to the failed step.
  - The beta release is public, and a developer can install it by following the instructions.

### Milestone 4: Debugging Quality in CI

- **Estimated Delivery:** 3 weeks
- **Estimated Effort:** 3 engineer-weeks (1 engineer for 3 weeks)
- **Funding:** 165,000 CC
- **Focus:** Measure how good the debugging is and track it over time.
- **Deliverables / Value Metrics:**
  - A set of example contracts with the expected line, names, and values of each node written down.
  - A CI job that reports the share of nodes with an exact line, correct variable names, and correct values.
  - The report runs on each new SDK release, so it shows the improvement when the compiler adds debug info.
  - The cases that heuristics cannot solve, such as inlined functions, are filed as issues with the Daml compiler team, so that the debug info can be improved.
- **Acceptance Criteria:**
  - The CI report is published for the documented examples.
  - The report runs on a new SDK version with the same example contracts and expected results.

### Milestone 5: Local Browser UI

- **Estimated Delivery:** 7 weeks
- **Estimated Effort:** 7 engineer-weeks (1 engineer for 7 weeks)
- **Funding:** 385,000 CC
- **Focus:** Make large transactions easy to read.
- **Deliverables / Value Metrics:**
  - `dpm debug --ui` local page with the transaction tree, source lines, and values.
  - The page works without internet access.
  - Documentation on how to run the local browser UI.
- **Acceptance Criteria:**
  - The UI shows the same result as the CLI for the documented examples.
  - The UI works without internet access.

### Milestone 6: Transaction Size and Cost

- **Estimated Delivery:** 8 weeks
- **Estimated Effort:** 8 engineer-weeks (1 engineer for 8 weeks)
- **Funding:** 440,000 CC
- **Focus:** Show which parts of the code make a transaction large and what it costs, and how changes to those parts reduce cost.
- **Deliverables / Value Metrics:**
  - `dpm debug --profile`, which shows the size of each encoded event and field, linked to its template, choice, and source line. The size shows where the bytes come from, not the traffic Canton charges.
  - The participant’s traffic estimate as the total, next to the size of each event, on a network that counts traffic.
  - Size difference per event and field in `dpm trace compare`.
  - Size and cost in the local browser UI.
  - Documentation and tests with LocalNet examples.
- **Acceptance Criteria:**
  - For the documented examples, the size of each encoded event matches the encoded transaction, and each event links to its template and choice, and to a source line where the `.dalf` has one.
  - `dpm trace compare` shows the size difference between two versions of a documented example.
  - The local browser UI shows the same size and cost as the CLI for the documented examples.

### Milestone 7: Execution Time

- **Estimated Delivery:** 6 weeks
- **Estimated Effort:** 6 engineer-weeks (1 engineer for 6 weeks)
- **Funding:** 330,000 CC
- **Focus:** Show which parts of the code make a transaction slow.
- **Deliverables / Value Metrics:**
  - Time per function from the engine profiler, linked to template, choice, and source line.
  - Flame graph and speedscope export, and time difference per function in `dpm trace compare`.
  - The flame graph in the local browser UI.
- **Acceptance Criteria:**
  - For the documented examples, time per function comes from the engine profiler and is exported as a speedscope file and a flame graph.
  - `dpm trace compare` shows the time difference per function between two versions of a documented example.
  - The local browser UI shows the same flame graph as the CLI export.

### Milestone 8: Adoption

- **Estimated Delivery:** 3 months, because it depends on teams outside Walnut
- **Estimated Effort:** 4 engineer-weeks over 3 months
- **Funding:** 2,225,000 CC
- **Focus:** Get feedback from at least 3 teams outside Walnut and fix the issues they report.
- **Deliverables / Value Metrics:**
  - Stable public release, following the beta from Milestone 3, with a getting-started guide and a short demo video.
  - Feedback from at least three independent organizations building on Canton.
  - Short adoption report with follow-up items.
  - Fixes for the issues these teams report.
- **Acceptance Criteria:**
  - At least three independent organizations use `dpm debug` on their own Daml project and confirm, in writing or through public issues, whether it helped them find the cause of a failure.
  - A new user can debug a failed transaction with the getting-started guide, without Walnut’s help.
  - Feedback is published as a short report with follow-up items.

### Milestone 9: Maintenance

- **Duration:** 12 months following Milestone 8 acceptance
- **Estimated Effort:** 18 engineer-weeks over 12 months (about 1.5 engineer-weeks per month)
- **Funding:** 82,500 CC per month, paid quarterly (990,000 CC in total)
- **Focus:** Keep `dpm debug` working as Daml and Canton change.
- **Deliverables / Value Metrics:**
  - Compatibility with each Daml SDK release during the window, and bug fixes.
  - A quarterly maintenance report with versions tested, issues handled, and the latest CI quality report.
- **Acceptance Criteria:**
  - `dpm debug` and the CI quality report work on each SDK release published during the window.
  - The quarterly maintenance report is published each quarter.

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- `dpm debug <update-id>` without `--at-offset` gives the same result as the original transaction for the documented examples, and nothing is submitted to the ledger.
- The transaction tree shows creates, exercises, fetches, and key lookups, and the values of each node match the contract and argument data from the ledger.
- Every node has a source line or a note that the line is unavailable.
- The CI report on debugging quality is published for each new SDK release, using the same example contracts and expected results.
- Profiling output shows the size of each encoded event with its template and choice, and the time per function from the engine profiler, and `dpm trace compare` shows the size and time difference between two versions of a documented example.
- The local browser UI shows the same result, size, cost, and flame graph as the CLI for the documented examples and works without internet access.
- The getting-started guide shows, step by step on a LocalNet project, how to find the cause of a failed transaction with `dpm debug`.
- At least three independent organizations use `dpm debug` on their own Daml project and confirm, in writing or through public issues, whether it helped them find the cause of a failure.
- During the maintenance window, `dpm debug` and the CI report work on each new SDK release, and the quarterly report is published.
- All software is open source under Apache-2.0 and works with the current stable DPM and Daml SDK.

### Next steps

`dpm debug` is a first step, and it works with the compiler as it is today. As we discussed with Curtis Hrischuk at Digital Asset, some gaps are best fixed in the compiler. So, throughout this proposal, we will open issues with the Daml compiler team for what we find, and improve `dpm debug` with each new compiler release.

## Funding

**Total Funding Request:** 5,965,000 CC (about \$477,000 at \$0.08 per CC)

- 2,750,000 CC for delivery (Milestones 1–7)
- 2,225,000 CC for adoption (Milestone 8), 37% of the total
- 990,000 CC for 12 months of maintenance (Milestone 9)

### Effort Estimates

| Milestone | Calendar | Engineer-weeks | CC | CC per engineer-week |
| --- | --- | --- | --- | --- |
| M1 Runner and Full Transaction Tree | 11 weeks | 11 | 605,000 | 55,000 |
| M2 Arguments and Local Variables | 6 weeks | 6 | 330,000 | 55,000 |
| M3 Source Lines | 9 weeks | 9 | 495,000 | 55,000 |
| M4 Debugging Quality in CI | 3 weeks | 3 | 165,000 | 55,000 |
| M5 Local Browser UI | 7 weeks | 7 | 385,000 | 55,000 |
| M6 Transaction Size and Cost | 8 weeks | 8 | 440,000 | 55,000 |
| M7 Execution Time | 6 weeks | 6 | 330,000 | 55,000 |
| M8 Adoption | 3 months | 4 | 2,225,000 | adoption milestone |
| **Total delivery and adoption** | **63 weeks** | **54** | **4,975,000** | **92,100 (blended)** |
| M9 Maintenance | 12 months | 18 | 990,000 | 55,000 |
| **Total** |  | **72** | **5,965,000** | **82,800 (blended)** |

Calendar time does not include committee review between milestones.

### Payment Breakdown by Milestone

- Milestone 1, Runner and Full Transaction Tree: 605,000 CC upon committee acceptance
- Milestone 2, Arguments and Local Variables: 330,000 CC upon committee acceptance
- Milestone 3, Source Lines: 495,000 CC upon committee acceptance
- Milestone 4, Debugging Quality in CI: 165,000 CC upon committee acceptance
- Milestone 5, Local Browser UI: 385,000 CC upon committee acceptance
- Milestone 6, Transaction Size and Cost: 440,000 CC upon committee acceptance
- Milestone 7, Execution Time: 330,000 CC upon committee acceptance
- Milestone 8, Adoption: 2,225,000 CC upon committee acceptance and adoption criteria
- Milestone 9, Maintenance: 247,500 CC per quarter for 4 quarters, upon acceptance of each quarterly maintenance report

### Funding Rationale

The delivery and maintenance budget is based on effort, at 55,000 CC per engineer-week. At the reference price of \$0.08 per CC, this is \$4,400 per engineer-week.

This is in line with our approved dpm trace proposal. Its delivery milestones paid about 36,500 CC per engineer-week when CC was about \$0.115, or about \$4,200. The USD rate is slightly higher here because the work goes deeper: `dpm debug` runs the Daml engine and changes a copy of the compiled package, while `dpm trace` reads data from the Ledger API. The CC price has since fallen by about 30%, so the same work needs more CC. The total is higher than for dpm trace because the scope is larger: 50 engineer-weeks of delivery instead of 26, plus 12 months of maintenance.

Adoption is paid as its own milestone, as in dpm trace, because it depends on teams outside Walnut and takes about 3 months. It is 37% of the total request, so a large share of the funding is paid only when teams use the tool.

Maintenance uses the same rate, for 1.5 engineer-weeks per month.

We are open to feedback from the committee on the scope and phasing of this proposal.

### Volatility Stipulation

The grant is denominated in fixed Canton Coin, at the reference price above. Delivery takes longer than 6 months, so at the 6-month mark, and again before maintenance starts, the remaining milestones are re-evaluated if the CC/USD price has moved significantly.

## Co-Marketing

Upon release, Walnut will collaborate with the Foundation on an announcement, a technical blog post that explains how `dpm debug` works with Canton’s privacy model, and a short demo video of the CLI and the UI.

## Rationale

In the Ledger API, `prepare` can run a command without committing it. But `prepare` runs the command inside the participant and reads the contracts from its current state, not from offset N. It also returns only the final transaction or error, with no steps, source lines, or values. So `dpm debug` runs the command in its own local runner, on the participant’s contracts at offset N. The runner uses the Daml engine from the SDK as it is, so it gives the same result as a participant on the same version and needs no changes in the compiler or the engine. Because it runs on the developer’s machine, it can add markers to a copy of the package, and the markers show each step and its values. For the source line of each step, `dpm debug` first uses the source locations that the compiler keeps in Daml-LF, and then matches for the steps that have none, as described in the section “Source lines”. When the compiler inlines a function, `dpm debug` may show the line where the function was called instead of the line where the check failed. We plan to work with Digital Asset to preserve more source locations in the compiled Daml-LF code and improve the accuracy of source mapping.

## About Walnut

Walnut has built debugging tools for blockchain programs for four years, and a large part of this work is in compilers:

- debug info generation in the official Solidity compiler [`solc`](https://github.com/argotorg/solidity), with the Ethereum Foundation / Argot
- [Walnut Starknet Debugger](https://walnut.dev/), with Starkware
- [StylusDB](https://github.com/OffchainLabs/stylus-sdk-rs/blob/main/cargo-stylus/docs/StylusDebugger.md), a debugger for Stylus, with Offchain Labs

On Canton, we are building `dpm trace` under the approved proposal [2026-08-Walnut-dpm-trace-visualization](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-08-Walnut-dpm-trace-visualization.md).
