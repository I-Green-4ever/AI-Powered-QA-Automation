---
name: self-heal
description: >-
  Repairs Playwright locator drift in Page Objects after CI triage classifies a
  red run as a test issue — never for a real app bug. Use when the build is red
  because a locator broke, fix the drifted selector, the test broke after a UI
  change, heal the suite, or any request to patch a broken getByRole/getByLabel
  without touching assertions. ONLY after ci-failure-triage (or equivalent
  triage) explicitly classifies the failure as test issue (drift / locator
  issue). If classification is real app bug, ambiguous, or missing — stop and
  route to jira-bug-reporter or escalate; never self-heal.
---

# Self-Heal (Locator Drift Repair)

Fix **one** broken POM locator per heal. Patch `pages/` only; leave spec
assertions untouched. Every heal opens a repair PR — never merge without human
approval.

## Prerequisites

- A completed triage report (`ci-failure-triage`) naming the failing test, trace
  path, affected POM, and classification **test issue (drift)** or **locator
  issue**.
- Read `pom-conventions` before editing any Page Object.

## Steps

### 1. Gate on triage classification

**Stop immediately** unless triage classified this failure as **test issue
(drift)** or **locator issue**.

| Triage says | Action |
| --- | --- |
| **Test issue (drift / locator issue)** | Continue to step 2 |
| **Real app bug** | Stop. Route to `jira-bug-reporter`. Do not heal. |
| **Ambiguous / unclassified** | Stop. Escalate to a human. Do not heal or file. |

No triage report yet? Run `ci-failure-triage` first — never heal on instinct.

### 2. Find the failing locator and its POM

From the Playwright trace and triage diagnosis:

1. Open the trace (`test-results/` or downloaded `Reports/playwright-report-*`).
2. Identify the **exact locator** that timed out or resolved to zero elements.
3. Map it to the **POM file** in `pages/` (never start from the spec's inline
   locators — specs must not contain Didaxis locators per `pom-conventions`).
4. Note the **intended element** (role, accessible name, dialog scope) from the
   test's user action — not from the stale selector string alone.

**One repair per run.** Fix the first/root locator failure only; do not batch
multiple POM edits in a single heal.

### 3. Re-discover the element (Playwright MCP)

Use the **Playwright MCP** (cursor-ide-browser: `browser_navigate`,
`browser_snapshot`) against `DIDAXIS_URL` from `.env`:

1. Navigate to the page/state where the failure occurred (reuse auth from
   `auth.setup.ts` / `storageState` if needed).
2. Call `browser_snapshot` and read the **a11y tree**.
3. Find the target element by **role + current accessible name** (and dialog/
   landmark scope when relevant).
4. Record the verified role/name — never guess from screenshots or old POM
   copy.

If the element is missing from the a11y tree, stop and re-triage (may be an app
bug, not drift).

### 4. Patch the POM (minimal role-based diff)

Edit **only** the affected file under `pages/`:

- Use `getByRole`, `getByLabel`, or `getByText` — never CSS/XPath.
- Change the **minimum** lines needed to match the MCP-verified role + name.
- **Never edit** `tests/**/*.spec.ts`.
- **Never weaken, delete, or comment out** assertions in specs or POMs.

Follow `pom-conventions` for class structure and locator style.

### 5. Re-run and prove green (assertions unchanged)

```bash
npx playwright test <failing-spec-path>
```

**Pass criteria:**

- The previously failing test (and its file) is green.
- **Zero changes** to `expect(...)` calls or assertion values in specs.
- If green requires touching assertions → **stop and escalate**. A green run
  via weakened assertions is a **bug in the heal**, not success.

If the same locator error persists after re-discovery, stop and escalate.

### 6. Report and open a repair PR

Every heal becomes a PR. Do not merge — a human approves.

**Branch:** `heal/<short-description>` (e.g. `heal/programs-new-button-label`)

**PR body must include:**

1. **Triage classification** — link or cite `Reports/analysis/ci-triage-run-<run-id>.md`
2. **Failed run** — CI run id/URL
3. **Locator diff** — old → new for each changed POM property (file + line)
4. **Re-run proof** — command run and pass result
5. **Assertions unchanged** — explicit confirmation no spec assertions were modified

**Example locator diff block:**

```markdown
## Locator diff

| POM | Property | Old | New |
| --- | --- | --- | --- |
| `pages/programs.page.ts` | `newProgramButton` | `getByRole('button', { name: '+ New Program' })` | `getByRole('button', { name: 'New Program' })` |
```

Post a PR comment summarizing the heal when the run is tied to an open PR.

## Hard stops

- **Never heal a real app bug** — wrong behavior, missing feature, API error.
- **Never heal assertions** — no softening `expect()`, timeouts, or retries in specs.
- **Never edit specs for locators** — all locator fixes live in POMs.
- **Never merge** a repair PR without explicit human approval.
- **One repair per heal run** — one locator fix, one PR; additional failures
  need a new triage + heal cycle.

## Related skills

- `ci-failure-triage` — required gate; classifies drift vs app bug
- `pom-conventions` — POM structure and MCP-verified locator patterns
- `jira-bug-reporter` — when triage says real app bug, not drift
