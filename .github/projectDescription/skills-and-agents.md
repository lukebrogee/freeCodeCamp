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
| `codebase-qa` run natively after restarting Claude Code (Examples 2 and 3, run in parallel in the background) | ✓ Both loaded and ran as real subagents. Spot-check: 8 cited locations and 9 commit hashes all correct | Example 3 found an error in spec 04, `repo-survey.md` and `codebase-map.html` (they said `client/gatsby-node.ts` creates the challenge pages); all three corrected |
| Maker round 0 on #71470 (planning only, under [NewSession.md](NewSession.md)) | ✓ A plan with 5 discrepancies and 7 questions; no code written before my approval | The session raised the skill's 3-round cap to 15 exchanges, with escalation if the same finding is disputed twice |
| Maker round 1 on #71470 | ✓ 14 files; its tests fail without the fix and pass with it | None |
| Full API test suite run in parallel while the Gatsby and API dev servers were running | ✗ The VM ran out of memory and CPU; the VS Code window disconnected; ~17 test files failed from the environment | Run the API tests with `--no-file-parallelism` and the dev servers stopped |
| The disconnected session kept running in the background | ✗ Its coordinator started a Checker nobody could see; a second loop would have clashed with it | Stopped the old session (with approval) and restarted the Checker from the new window |
| Checker round 1 on #71470 | ✓ APPROVE after re-running 1193 client + 1201 API tests. Only one minor finding | The Checker hasn't yet caught a real defect (see "How success is judged") |
| `/code-to-spec api/src/routes/public` (first run as a skill) | ✓ 9 requirements, each checked at its cited line; 2 corrections recorded in its Verification log | It extended spec 07 instead of creating a duplicate |

### How success is judged
- **`code-to-spec`:** every requirement can be checked at its cited line, and the pre-test written from the specs had an answer key with code evidence for all 12 questions.
- **`codebase-qa`:** answers cite real lines (spot-checked), include history when asked "why", and state their gaps.
- **Maker-Checker:** the Checker catches real problems in at least some rounds, and the final change passes the repo's own tests and lint.
  - **Result on #71470:** the second half was met: everything passes. The first half wasn't shown yet: the Checker approved in round 1 with only a minor finding. Its real value so far was settling, with a serial re-run, that the ~17 parallel-run failures came from the environment.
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

#### Example 2: `codebase-qa`, how the API authenticates a request (2026-12-01)
**Question:** "How does the API authenticate a request, and why does it use cookies instead of bearer tokens?"
**Run:** native `codebase-qa` subagent, 18 tool calls in about 3 minutes.

**Answer (condensed):**
- Each request carries a signed `jwt_access_token` cookie (httpOnly, secure, `sameSite: lax`, 30 days). `fastify.authorize` checks the cookie signature, then the JWT, then the token TTL, then loads the user with Prisma and sets `req.user` (`api/src/plugins/auth.ts:83-134`).
- `authorize` never rejects a request. A separate bouncer hook, `send401IfNoUser`, does that (`api/src/plugins/bouncer.ts:18-32`). `app.ts` attaches it only to protected groups, in the order authorize → CSRF → 401 (`api/src/app.ts:167-184`).
- **Why cookies:** no doc says so directly. The code gives a reason: `api/src/plugins/cookies.ts:43-46` is a "compatibility plugin for using cookies signed by express… we can continue to use the same cookies in Fastify". The cookie format was kept so that users stayed signed in through the Express → Fastify migration. CSRF protection is needed because browsers send cookies automatically.
- **Bearer and header tokens** are used only for callers that aren't browsers: the classroom service (shared-secret bearer, `service-bearer-auth.ts`), the exam-environment app (a custom header token that can be revoked), CodeRoad, and the mobile Auth0 login.

**History found:**
| Commit | Date | Change |
|---|---|---|
| `aacfb281fb` | 2024-03-20 | `jwt_access_token` with Express-compatible signing (#53997) |
| `512547e76c` | 2024-06-27 | Sensible default cookie config (#55227) |
| `e9ac6c5e72` | 2024-08-08 | Auth split into `auth` and `bouncer` plugins (#55671) |
| `ea44135808` | 2024-10-04 | Exam-environment header tokens (#55662) |
| `06c40cc23f` | 2026-04-08 | `getAuthedUser` separated from `authorize` (#66842) |

**Checked by hand:** 4 citations and 5 commit hashes, all correct. The agent labeled the security rationale as "(inferred)", which is honest about where the evidence ran out.

**What I learned:** this confirms pre-test Q11 and adds to Q10: the API is Fastify, and it replaced an older Express server.

#### Example 3: `codebase-qa`, what decides which page template a challenge renders with (2026-12-01)
**Question:** "What decides which page template a challenge renders with?"
**Run:** native `codebase-qa` subagent, in parallel with Example 2. 25 tool calls in about 3.3 minutes.

**Answer (condensed):**
- The decision is one line: `getTemplateComponent` returns `views[viewTypes[challengeType]]` (`client/utils/gatsby/challenge-page-creator.js:81-83`).
- `challengeType` is a frontmatter integer (0–33). `viewTypes` (`packages/shared/src/config/challenge-types.ts:106-140`) maps it to a view name. `views` (`challenge-page-creator.js:58-71`) maps the view name to a `show.tsx` template, and `modern` is an alias for `classic`.
- The pages are created by `tools/client-plugins/gatsby-source-challenges/gatsby-node.js:334-340`, **not by `client/gatsby-node.ts`**. Type 7 (certification) becomes a `CertificateNode`, so it never gets a challenge page (`create-challenge-nodes.js:16`).

**History found:**
- The pattern dates from 2016: commit `988ab1d0e3`, "Add extensible views to challenges", replaced an `isStep` boolean with a `views` lookup table.
- It was carried into the Gatsby app's first commit, `15aae9a57c` (2018).
- `viewTypes` moved five times, ending at `packages/shared` (#64167, 2026).
- Many types now map to `generic` because of #56631 (2024).

**Checked by hand:** 4 citations and 4 commit hashes, all correct.

**Correction it caused:** spec 04 (R3), `repo-survey.md` and `codebase-map.html` all said `client/gatsby-node.ts` creates the challenge pages. That was wrong: `client/gatsby-node.ts` never calls `createChallengePages`. All three were fixed. This is the third error the tools have caught in AI-written summaries.

**What I learned:** this confirms pre-test Q7 and explains the design: a lookup table, so that new challenge kinds don't need new if/else branches.

#### Example 4: `maker-checker`, issue #71470 (2026-12-03)
**Task:** "Don't show C# exam results on cert page". Public cert pages and the timeline showed the owner's exam score and time.
**Run:** `/maker-checker` with the main agent passing reports between the `maker` and `checker` subagents. Logs: [MakerChecker.md](MakerChecker.md) (plan, decisions, consumer trace) and [MakerCheckerConversation.md](MakerCheckerConversation.md) (every exchange).

| Exchange | Who | Result |
|---|---|---|
| 0 | Maker (planning) | Root cause found: `getSolutionDisplayType` + `SolutionDisplayWidget`, which were reused for every context in 2023 (`97f33a9d9c`, #51195), plus a public API leak that included failed attempts. 5 discrepancies, 7 questions. **Waited for my approval.** |
| 1 | Maker (round 1) | 14 files: "Passed" on public pages, unused modal code removed, `examResults` and `completedExams` removed from the public profile, and the client now detects exams by `challengeType` 17. Its tests fail without the fix and pass with it. |
| 2 | Checker (round 1) | **APPROVE**: 0 blockers, 0 majors, 1 minor (commit scope). It re-traced the API consumers itself and re-ran 1193 client + 1201 API tests serially, plus lint, type-check and Prettier. |

**What I learned:**
- The public profile and cert pages get their data from a *different* endpoint than the owner's own pages (`/users/get-public-profile` vs `/user/get-session-user`).
- `createUserByNameSelector` picks between them.
- This was the deciding fact for removing the data from the API safely.

#### Example 5: `code-to-spec`, public-profile privacy filtering (2026-12-03)
**Input:** `/code-to-spec api/src/routes/public`. I asked it to extend spec 07 rather than start a new spec.
**Output:** [spec 07, section "Public profile and privacy filtering"](specs/07-api-routes-data-certs.md#public-profile-and-privacy-filtering-added-2026-12-03-by-code-to-spec-apisrcroutespublic).
- **Requirements:** 9 (R8–R16), each with `file:line`. They cover the user-agent block, the omit list, locked profiles, the `replacePrivateData` toggles, the `examResults` removal from #71470, the response schema, and how the session-user endpoint differs.
- **Verification log (2 entries):**
  - A naming trap: `challengeTypes.step` is 7, the *certification* type, not lesson steps.
  - A draft claim that `ajv`'s `removeAdditional` strips response fields: it configures validation, so the claim was moved to Open questions.
- **Open questions (3):** whether the response serializer already drops fields that aren't in the schema; social links returned whatever the privacy settings are; the user-agent block is easy to get around.

**What I learned:** the public profile is filtered in three layers: a fixed omit list, the user's privacy toggles, and the response schema. Before #71470, exam data got through all three.

