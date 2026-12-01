---
name: maker-checker
description: Run the Maker-Checker loop for a code change. The `maker` subagent writes the change, the `checker` subagent reviews it independently, and they repeat until the Checker approves or 3 rounds pass. Use when the user wants to implement a fix or feature with independent AI review, or says "maker-checker" or "make and check".
argument-hint: "[task / issue description or issue number]"
---

# Maker-Checker loop

Subagents cannot start other subagents, so **you** (the main agent) run the loop and pass the reports between the two.

## 0. Set up

- Get the task from `$ARGUMENTS`. If it is an issue number, read it with `gh issue view <n> --repo freeCodeCamp/freeCodeCamp`.
- Write down clear **acceptance criteria**. If they can't be derived from the task, ask the user.
- Make sure you are on a feature branch, not `main`. If you are on `main`, ask the user for a branch name before continuing.

## 1. Maker round

Start the `maker` agent with:
- the task,
- the acceptance criteria,
- and, from round 2 on, the Checker's full previous report.

## 2. Checker round

Start the `checker` agent with:
- the task,
- the acceptance criteria,
- and the Maker's full report from this round.

Do **not** add your own opinion of the code; the Checker should judge it on its own.

## 3. Decide

| Checker verdict | Action |
|---|---|
| `APPROVE` | Stop. Go to step 4. |
| `CHANGES_REQUESTED`, round < 3 | Go back to step 1 with the Checker's report. |
| `CHANGES_REQUESTED`, round = 3 | Stop. Report the unresolved findings to the user; a human has to decide. |

If the Maker and Checker disagree on the same finding twice, stop and ask the user. Don't let the loop decide it.

## 4. Report to the user

```
## Maker-Checker result: <APPROVED in N rounds | UNRESOLVED after 3 rounds>
| Round | Maker summary | Checker verdict | Findings (blocker/major/minor) |
|---|---|---|---|

Final diff: <git diff --stat>
Verification (from the Checker's re-run): ...
Suggested commit title: ...
Unresolved / for human judgment: ...
```

Then remind the user of the following:
- **They** review the diff and make the commit.
- Under freeCodeCamp's AI policy, any issue or PR comments must be written by them.

If `.github/projectDescription/documentation.md` exists, log the run there: the task, the number of rounds, the findings per round and the outcome. These are the examples the project write-up asks for.
