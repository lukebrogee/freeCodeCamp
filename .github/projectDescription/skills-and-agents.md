# Claude Code Skills and Subagents for Learning a Codebase

Built for Project 3a (AI for Code Understanding) on the freeCodeCamp repo. They are written to work on any repo, apart from freeCodeCamp-specific conventions in the Maker and Checker.

| Name | Kind | Spec item | File | What it does |
|---|---|---|---|---|
| `code-to-spec` | Skill | 1a | [.claude/skills/code-to-spec/SKILL.md](../../.claude/skills/code-to-spec/SKILL.md) | Turns code into verified, staged Markdown specs with `file:line` citations |
| `codebase-qa` | Subagent | 1b | [.claude/agents/codebase-qa.md](../../.claude/agents/codebase-qa.md) | Answers "how / where / why" questions with citations, the README and git history |
| `maker` | Subagent | 1g / Part 3 | [.claude/agents/maker.md](../../.claude/agents/maker.md) | Writes a code change following the repo's conventions and runs the tests |
| `checker` | Subagent | 1g / Part 3 | [.claude/agents/checker.md](../../.claude/agents/checker.md) | Reviews the Maker's change on its own (read-only), re-runs the tests, gives a verdict |
| `maker-checker` | Skill | 1g / Part 3 | [.claude/skills/maker-checker/SKILL.md](../../.claude/skills/maker-checker/SKILL.md) | Runs the Maker → Checker loop (up to 3 rounds) |

**Skill or subagent?** A skill is a recipe the current conversation follows. A subagent works in its own context window and returns only its result.
- `code-to-spec` is a **skill**: you want to see and steer the stages as it goes.
- `codebase-qa` is a **subagent**: answering a question means many greps and file reads, and only the cited answer is worth keeping in the main context.
- `maker` and `checker` are **subagents** *on purpose*. Each gets a separate context, so the Checker can't be swayed by the Maker's reasoning. It only sees the task, the Maker's claims and the actual diff.

## Installation

1. Copy `.claude/skills/*` and `.claude/agents/*` into the target repo's `.claude/` folder, or into `~/.claude/` to use them in every repo.
2. **Restart Claude Code.** Subagents are loaded when a session starts; one created mid-session gives "Agent type not found" until you restart.
3. Check that they loaded: `/agents` lists `codebase-qa`, `maker` and `checker`, and the skills appear as `/code-to-spec` and `/maker-checker`.

## Usage

### `/code-to-spec [path | subsystem | all]`
```
/code-to-spec api/src/plugins
/code-to-spec all
```
- **Output:** `.github/projectDescription/specs/NN-<name>.md`, using a fixed template (Purpose, Requirements R1…, Interfaces, Dependencies, Open questions, Verification log).
- **Main safeguard:** before saving, the skill re-opens the cited file for every requirement, and records any corrections in a Verification log.

### `codebase-qa` subagent
Ask naturally, or name it:
```
Use the codebase-qa agent: how does the client decide which API endpoint to call when a challenge is completed?
```
- **Returns:** an Answer, How it works (numbered steps, each with `file:line`), Why (commits and PRs from `git log -L` / `git blame`), and Confidence and gaps.
- **Tools:** Read, Grep, Glob and read-only Bash. It cannot edit.

### `/maker-checker <task or issue #>`
```
/maker-checker 71234
```
```
                ┌──────────── findings (C1, C2…) ◄─────────────┐
 task ─► MAKER (edits, runs tests) ─► report ─► CHECKER (read-only,
                                                re-runs tests)  │
                                                   ├─ APPROVE ──► summary to user
                                                   └─ round 3 ──► escalate to human
```
- **Maker:**
  - Keeps the change minimal and follows freeCodeCamp's conventions (Prettier/oxlint, co-located Vitest tests, Playwright for browser behavior, curriculum Markdown rules).
  - Reports only verification it actually ran.
  - **Never commits, pushes or writes PR or issue comments.**
- **Checker:**
  - Treats the Maker's report as a claim to verify.
  - Compares `git diff` with the report, traces correctness across callers, and confirms that a test fails without the fix.
  - Re-runs the tests itself.
  - Gives numbered findings with severities. It approves only when there are no blockers and no majors.
- **Why the main agent runs the loop:** subagents can't start subagents, so the `maker-checker` skill tells the main agent to pass reports back and forth. It stops after 3 rounds, or after the same disagreement comes up twice, and hands the decision to the human.

## How these were designed

### What led to each design choice
- **Verification is built into `code-to-spec`.** While writing the Step 1 survey and Step 2 specs by hand, two plausible-sounding claims turned out to be wrong:
  1. The certification rules were said to come from `certificate-utils.ts`. They actually come from the certification challenge's `tests` in `certificate.ts`.
  2. The client was said to post to `/modern-challenge-completed`. It actually posts to `/encoded/modern-challenge-completed`.

  Both errors came from trusting file names and from reading only one side of the client/API boundary. So the skill requires re-opening each cited file, and the Q&A agent's rules say "don't trust names" and "check both sides".
- **Staged reading:** the project description asks for specs to be written in stages. With about 20,000 files, reading everything at once isn't possible, so the skill works through one subsystem at a time.
- **freeCodeCamp's AI policy shaped the Maker and Checker.** "AI OK in code, not in comments" led to the hard rule that neither agent commits or writes PR or issue text. "Low-effort PRs get closed" led to the Checker's re-run of the tests and its rule that a fix needs a test that fails without it.
- **The Checker is independent.** It is read-only, so it can't fix things quietly. It is given the Maker's *report* rather than its reasoning, and the main agent is told not to add its own opinion.

### Attempts and what did or didn't work
| Attempt | Result | Change made |
|---|---|---|
| Called `codebase-qa` with the Agent tool right after creating it | ✗ "Agent type 'codebase-qa' not found": subagents load at session start | Tested the definition through a general-purpose agent told to follow `codebase-qa.md`; added a "restart Claude Code" step to Installation |
| First `codebase-qa` run (through the general-purpose agent) | ✓ Correct, fully cited answer. Spot-check: 4 cited code locations and 6 commit hashes all correct | None needed. It also found a fact missing from spec 07 (certification YAML files + `certToIdMap`), so spec 07 was updated |
| _More rows are added as the tools are used_ | | |

### How success is judged
- **`code-to-spec`:** every requirement can be checked at its cited line, and the pre-test written from the specs had an answer key with code evidence for all 12 questions.
- **`codebase-qa`:** answers cite real lines (spot-checked), include history when asked "why", and state their gaps.
- **Maker-Checker:** the Checker catches real problems in at least some rounds, and the final change passes the repo's own tests and lint.
- **Overall:** the improvement from the pre-test to the post-test.

## Example runs
See [Examples](#examples) below. Each run is logged as it happens.

### Examples

#### Example 1: `codebase-qa`, how the API knows challenges and certification requirements (2026-12-01)
**Question:** "How does the API know which challenges exist, and which challenge IDs a certification requires? And why does it load the curriculum the way it does? Check the git history."
**Run:** 18 tool calls in about 56 seconds, through the general-purpose agent (the subagent wasn't loaded yet).

**Answer (condensed):**
- The API has no challenges table. At module load, `api/src/utils/get-challenges.ts:10-15` reads `curriculum/generated/curriculum.json` with `readFileSync` and flattens it into an in-memory `challenges` array (`:41-59`).
- Certifications are ordinary "challenges" built from `curriculum/challenges/english/certifications/*.yml`. Their `tests` list the required challenge IDs.
- `createCertLookup(challenges)` runs at route registration (`api/src/routes/protected/certificate.ts:205`) and uses `certToIdMap` (`packages/shared/src/config/certification-settings.ts:105`). A certification that can't be found crashes the server at startup rather than failing a request later.
- `PUT /certificate/verify` reads `certLookup[certSlug].tests` (`:305`) and requires every one of those IDs to be in `user.completedChallenges` (`hasCompletedTests`).

**History found:**
| Commit | Date | Change |
|---|---|---|
| `e32f0c83f1` | 2023-07-04 | Original `import` of the JSON (#50642) |
| `bbc1ffa489` | 2024-02-28 | Switched to `readFileSync` because the file is "too large for VSCode's LSP" (#51507) |
| `9c0de67a1e` | 2024-05-02 | Resolve the path from `__dirname`, so the server runs from any directory (#54610) |
| `bed3811952` | 2025-09-19 | ESM migration (#61915) |
| `c5f4795641` | 2025-12-04 | `createCertLookup` covers every certification automatically (#64295) |
| `f03ad05e84` | 2026-01-19 | Path moved to `curriculum/generated/` (#64167) |

**Checked by hand:** every citation above was re-opened and every commit hash run through `git log`. All were correct.

**What I learned:** this answers pre-test Q5, which I got wrong ("queries a challenges table"). It also explains the design: in-memory curriculum, with checks that fail at startup.
