# QA Automation Harness

Architecture diagram: orchestrator, sub-agents, skills, and data flow.

```
                    ┌──────────────────────────────┐
                    │  Ticket / Red Run / Backlog   │  ← input
                    └──────────────┬───────────────┘
                                   │
                                   ▼
                    ┌──────────────────────────────┐
                    │       QA Orchestrator         │  ← coordinator
                    │        (delegates only)       │
                    └──────┬───────────────┬───────┘
                           │               │
                 ┌─────────▼──────┐ ┌──────▼─────────┐
                 │ jira-ticket-   │ │ explore-and-    │
                 │ analyzer       │ │ generate        │  ← skills
                 │ (analyze AC)   │ │ (coverage gaps) │
                 └────────┬──────┘ └──────┬──────────┘
                          │               │
                          └───────┬───────┘
                                  ▼
                    ┌──────────────────────────────┐
                    │        test-writer            │  ← sub-agent (Task tool)
                    └──────────────┬───────────────┘
                                   │
                                   ▼
                    ┌──────────────────────────────┐
            ┌ ─ ─ ▶│     npx playwright test       │  ← terminal
            ╎      └──────────────┬───────────────┘
            ╎                     │ red
            ╎                     ▼
            ╎      ┌──────────────────────────────┐
            ╎      │          triage               │  ← sub-agent (Task tool)
            ╎      │    (ci-failure-triage)        │
            ╎      └───┬──────────┬───────────┬───┘
            ╎          │          │           │
            ╎       drift     real bug    ambiguous
            ╎          │          │           │
            ╎          ▼          ▼           ▼
            ╎   ┌────────────┐ ┌──────────┐ ┌──────────────┐
            ╎   │ self-heal  │ │  bug-    │ │ Escalate to  │
            ╎   │ (POM-only) │ │ reporter │ │    Human     │
            ╎   └──┬─────┬──┘ └────┬─────┘ └──────────────┘
            ╎      │     │         │              ← outputs
   re-run   ╎      │     │ green   │
  (max 5)   ╎      │     ▼        ▼
            ╎      │  ┌────────┐ ┌──────────┐
            └ ─ ─ ─┘  │Repair │ │ Jira Bug │
                       │  PR   │ │          │
                       │(human │ │ (human   │
                       │merges)│ │ approves)│
                       └───────┘ └──────────┘
```

## Legend

| Color / Style       | Meaning                              |
| ------------------- | ------------------------------------ |
| **Orchestrator**    | QA Orchestrator — coordinator only   |
| **Sub-agent**       | Delegated via Task tool              |
| **Skill**           | Coordinator applies directly         |
| **Terminal**        | `npx playwright test`                |
| **Output**          | Human-gated deliverable              |
| **Dashed line**     | Heal re-run back-edge (max 5 heals)  |

## Tools

| Tool               | Purpose                                              |
| ------------------- | ---------------------------------------------------- |
| **Atlassian MCP**   | Jira tickets, backlog queries, labels                |
| **GitHub MCP / gh** | CI runs, PRs, artifacts                              |
| **Playwright MCP**  | `browser_snapshot` a11y tree for locator re-discovery |
| **Terminal**        | `npx playwright test`                                |

## Guardrails

| Guard                  | Behavior                                                                    |
| ---------------------- | --------------------------------------------------------------------------- |
| **afterFileEdit hook** | Blocks edits that drop `expect()` count (exit 2, `failClosed: true`)        |
| **Refusals**           | Never weaken assertions, CSS/XPath, `waitForTimeout`, hardcode creds, `any` |
| **Human gates**        | Never merge a PR or file a bug without explicit approval                    |

## Budget Limits

| Constraint                 | Limit | On breach                                |
| -------------------------- | ----- | ---------------------------------------- |
| Heals per red run          | 5     | Stop, leave repair PR open, escalate     |
| Delegations per task       | 3     | Stop (excludes heal retries)             |
| Identical spec re-runs     | 2     | Stop, escalate                           |
| Tickets per backlog run    | 1     | Never batch                              |

## Routing Summary

### Single ticket
Analyze (`jira-ticket-analyzer`) → `test-writer` → run → heal-on-red if needed → PR

### Coverage expansion
`explore-and-generate` → Gherkin plan → `test-writer` → run → PR

### Backlog mode
Outer runner picks 1 ticket → full pipeline → PR + label `tests-generated`

## Heal-on-Red Flow

1. **Triage** — delegate to `triage` (skill: `ci-failure-triage`); classify as drift / real bug / ambiguous
2. **Drift** → apply `self-heal`: re-discover via Playwright MCP → patch POM → re-run → open repair PR
3. **Real bug** → delegate to `bug-reporter`: file Jira bug, link to story/run — **never heal a bug**
4. **Ambiguous** → stop and escalate — do not heal or file

### Hard stops
- Never heal an assertion (the `afterFileEdit` hook enforces this)
- Never heal a real app bug
- Never merge a repair PR without human approval
- Stop after 5 heals or repeated identical failure
