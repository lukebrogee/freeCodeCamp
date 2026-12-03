# Project 3a: AI for Code Understanding — Progress Log

Running record of completed steps and anything from [projectDescription.md](projectDescription.md) worth referencing later. Updated as work is completed.

---

## Target Repository

- **Repo:** freeCodeCamp (local clone at `c:\Development\project2`)
- **My fork:** https://github.com/lukebrogee/freeCodeCamp, branch `C#ExamResultsBug`. It holds the skills and subagents (`.claude/`), this documentation (`.github/projectDescription/`) and the #71470 fix.
- **Main branch:** `main`
- **Recent commit activity (at start):** mostly `fix(curriculum): …` changes, e.g. `552803d157 fix(curriculum): clarify object meaning in python lesson (#71839)`

---

## Deliverables Checklist (from projectDescription.md)

Final status on 2026-12-03. Each item links to its evidence. Items that weren't built are marked as not done rather than left out.

### Part 1: Skills & Subagents (at least one of each)
- [x] a. Code to spec overview markdown: the `code-to-spec` **skill**. The [specs/](specs/) were written with its method; Example 5 is a run invoked as a skill.
- [x] b. Question + answering with file/line citations (uses README and git history): the `codebase-qa` **subagent**, Examples 1–3.
- [~] c. Code structure visualizations: **partly**. [codebase-map.html](codebase-map.html) is a hand-built interactive map (build, browser and server lanes; clickable components; traceable flows). It was not turned into a reusable skill.
- [ ] d. Interactive guided tour: **not built.** The clickable flows in `codebase-map.html` are the nearest thing.
- [~] e. Path tracing: **partly**, as part of `codebase-qa`. Its required "How it works" section is a numbered path trace with `file:line` at each step (Examples 1–3, and the consumer trace in the #71470 run). It isn't a separate tool and it isn't visualized.
- [~] f. Git history for sections of code: **partly**, as part of `codebase-qa`. Its "Why" section uses `git log -L` / `git blame` and commit/PR tables (Examples 1–3, and section 4 of [MakerChecker.md](MakerChecker.md)). Text only; not visualized.
- [x] g. Other tasks identified: the Maker-Checker pair (`maker` + `checker` **subagents**, `maker-checker` **skill**), used on issue #71470 (Example 4).
- [x] Document each skill/subagent so others can use it: [skills-and-agents.md](skills-and-agents.md) (installation, usage, inputs and outputs).
- [x] Publish skills on GitHub: `.claude/skills/` and `.claude/agents/` are on branch `C#ExamResultsBug` of `github.com/lukebrogee/freeCodeCamp` (the human pushes).
- [x] Describe the design process: see [Design process](#design-process) below.
- [x] Show example uses of each skill/subagent: see [Examples of the tools in use](#examples-of-the-tools-in-use) below.

> **Skill vs. subagent:** Skills are instructions the current agent follows within the conversation. Subagents run independently in a separate context window and return a result.

### Part 2: Analyze the Codebase + Pre/Post Test
- [x] Have Claude translate code into spec files (in stages): [specs/](specs/)
- [x] Have Claude write a pre-test from those specs: [pretest.md](pretest.md), [answer key](pretest-answer-key.md)
- [x] Take the pre-test **before** exploring the repo with the tools: **8/12 (67%)**
- [x] Explore the repo using the skills/subagents: `codebase-qa` Examples 1–3, the #71470 investigation, and the spec 07 update
- [x] Take the test again (post-test): **11/12 (92%)**
- [x] Publish the test, pre-test results and post-test results: [pretest-results.md](pretest-results.md), summarized in [The test and results](#the-test-and-results) below

> Note: no code modifications happen in Parts 1–2.

### Part 3: Solve an Issue on a Local Fork
- [x] Identify an issue: freeCodeCamp **#71470**, "Don't show C# exam results on cert page"
- [x] Find and cite the project's published AI contribution policy: [ai-contribution-policy.md](ai-contribution-policy.md)
- [x] Decide: AI-assisted, AI agent, or manual (justified with policy and literature): see [Part 3 write-up](#part-3-write-up-issue-71470)
- [x] Solve the issue and validate results: Checker APPROVE, with the full client and API suites passing
- [x] Extra skills/subagents for impact and conventions: the `checker` subagent covers convention checking and impact review; no separate impact tool was built
- [x] Have Claude document the impact of the change on the project: see [Impact of the change](#impact-of-the-change)

---

## Completed Steps

### 2026-12-01: Project setup
- Read and summarized `projectDescription.md`.
- Identified the target repository as freeCodeCamp.
- Created this documentation file to track progress.
- **File-location rule:** all project files go in `.github/projectDescription/`. The only exception is the code for the Part 3 issue fix, which goes in the repo itself; the issue will be chosen later.
- **Planned order:** spec files and pre-test come *before* building the skills, so the pre-test is taken before learning the codebase.

### 2026-12-01: Step 1, repository survey and first visual
- Surveyed the repo: workspace layout, the curriculum content format, the build pipeline, the client architecture, API routes and plugins, the data model, and CI.
- Output: [repo-survey.md](repo-survey.md). It covers the package table, the subsystem breakdown, the three key data flows, and 8 proposed spec stages for Step 2.
- Output: [codebase-map.html](codebase-map.html). This is a one-page interactive diagram showing three lanes (build time, browser, server) with clickable components (description plus key files), traceable flows (build, solving a challenge, claiming a certification) and the file distribution per package.
- **Verification:** I checked the diagram's claims against the code. The first draft said the certification requirements came from `certificate-utils.ts`. In fact `certificate.ts` checks the certification challenge's `tests` IDs, using curriculum data loaded by `api/src/utils/get-challenges.ts`. Both files were corrected. This is an example of why AI-generated summaries need checking against the source.
- Key facts:
  - ~20,100 tracked files, 92% of them in `curriculum/`.
  - ~17,200 challenge Markdown files.
  - pnpm + Turborepo monorepo.
  - Stack: Gatsby/React/Redux client, Fastify/Prisma/MongoDB API.
  - Maintainers' AI review rules are in `.github/copilot-instructions.md`, which is relevant to Part 3.

### 2026-12-01: Step 2, staged spec files and the pre-test
- **Staged specs:** Claude turned the code into 8 spec files in [specs/](specs/), one subsystem per stage. Each spec lists its source files and numbered requirements (R1, R2, ...) so the test questions can be traced back to the code.
  1. [01 Repo layout and tooling](specs/01-repo-layout-and-tooling.md)
  2. [02 Curriculum content and structure](specs/02-curriculum-content-and-structure.md)
  3. [03 Curriculum build pipeline](specs/03-curriculum-build-pipeline.md)
  4. [04 Client pages and templates](specs/04-client-pages-and-templates.md)
  5. [05 Client state and execution](specs/05-client-state-and-execution.md)
  6. [06 API bootstrap and auth](specs/06-api-bootstrap-and-auth.md)
  7. [07 API routes, data and certification](specs/07-api-routes-data-certs.md)
  8. [08 Contribution and AI policy](specs/08-contribution-and-ai-policy.md)
- **Another correction while writing the specs:** the client posts to `/encoded/modern-challenge-completed`, not `/modern-challenge-completed`. Fixed in `repo-survey.md` and `codebase-map.html`.
- **Test design:** 12 multiple-choice questions written from the specs, covering every spec. The answer key, with code evidence for each answer, is in a separate file.
- **How the test was given:** through Claude Code's interactive question tool, in 3 rounds of 4 questions, with the answer positions varied. A "not sure" option was offered through "Other", but it was not used.
- **Pre-test result: 8/12 (67%).** Missed: Q1 (Turborepo/pnpm), Q5 (the API loads curriculum JSON rather than querying the DB), Q9 (contribution docs are on an external site), Q10 (Fastify/Prisma/MongoDB). Strong on the curriculum format and the client; weakest on tooling and the backend. Details: [pretest-results.md](pretest-results.md).

### 2026-12-01: Read freeCodeCamp's AI contribution policy
- **Method:** a web-fetch subagent read contribute.freecodecamp.org (home, how-to-open-a-pull-request, how-to-work-on-coding-challenges, faq, moderator-handbook) and searched for AI-related rules.
- **Policy location:** https://contribute.freecodecamp.org/faq/, "Can I use AI tools to help with my contributions?" It is the only AI policy on the site; the repo has none.
- **The policy in short:** "Use any tool you want, but put in the effort."
  - AI is **OK in code** (writing, refactoring, debugging).
  - AI is **not OK in comments and responses**; they will not engage with AI-generated replies.
  - Read the guidelines for at least 10 minutes before letting an AI change code.
  - Low-effort PRs may be labeled `deprioritized` or closed. No disclosure is required.
- **Decision constraints recorded for Part 3:**
  - Claude may help with the code.
  - Issue and PR comments must be written by me, not by Claude.
  - The fix must follow the Conventional Commits format, be tested locally, and fill in the PR checklist honestly.
  - The issue should be labeled "help wanted" or "first timers only".
- Full quotes and PR rules: [ai-contribution-policy.md](ai-contribution-policy.md).

### 2026-12-01: Built the first skills and subagents
- **Docs, usage, design rationale and examples:** [skills-and-agents.md](skills-and-agents.md).
- **Location:** with my approval, skills and agents live in `.claude/` so Claude Code loads them. Their documentation stays here.
- **Built:**
  - `code-to-spec` skill (1a): staged specs with `file:line` citations and a required verification pass. The pass exists because of the 2 errors caught in Steps 1–2.
  - `codebase-qa` subagent (1b): read-only. Cited answers covering how it works and why it is that way, from git history.
  - **Maker-Checker** (1g, for Part 3):
    - `maker` subagent: writes the change following freeCodeCamp's conventions and runs tests; it never commits or writes PR comments.
    - `checker` subagent: read-only independent review. It re-runs the tests and returns APPROVE or CHANGES_REQUESTED with cited findings.
    - `maker-checker` skill: runs the loop for at most 3 rounds, then hands the decision to a human.
- **Lesson learned:** subagents created mid-session aren't available until Claude Code restarts ("Agent type not found"). I tested `codebase-qa` through the general-purpose agent instead.
- **Example 1, `codebase-qa`:** how the API knows challenges and certification requirements. All citations and 6 commit hashes checked correct. It also found a gap in spec 07, which was then fixed.

### 2026-12-01: Native subagent runs (Examples 2 and 3) and choosing an issue
- **After restarting Claude Code**, `codebase-qa`, `maker` and `checker` loaded as real subagents, which fixes the "Agent type not found" problem.
- **Example 2, `codebase-qa`:** how the API authenticates requests, and why it uses cookies. The cookie is a signed JWT checked by `authorize`, and the 401 comes from the separate bouncer hook. Cookies were kept for compatibility with the old Express server. All spot-checked citations and commit hashes were correct.
- **Example 3, `codebase-qa`:** which template a challenge renders with: `views[viewTypes[challengeType]]`. The run **found an error** in spec 04, `repo-survey.md` and `codebase-map.html`: the challenge pages are created by the `gatsby-source-challenges` plugin, not by `client/gatsby-node.ts`. All three were corrected.
- Both runs count as Part 2 exploration. They confirm pre-test Q7 and Q11, and add to Q10.
- **Issue search (Part 3):**
  - The `gh` CLI is not installed, so the issues were read through GitHub's public REST API.
  - Open "help wanted" issues were filtered by checking for existing PRs.
  - **#71494**, the Digital Pet Game lab's tests rejecting valid TypeScript, is the leading candidate. A maintainer confirmed it and opened it for contribution on 2026-12-01, with acceptance criteria, and all 4 earlier PRs are closed.
  - #71585, #70200 and #70497 already have open PRs.
  - **#62666** (pinned by the maintainers) records their stance on AI-assisted PRs: low-effort PRs get a `deprioritized` label and may be closed after 5–7 days, whether or not AI was used. Cite it in the Part 3 decision.

### 2026-12-03: Maker-Checker run on issue #71470 (C# exam results on public pages)
- **Task:** stop showing detailed C# exam results (questions, correct answers, percent, time) on the public certification page and the profile timeline; show only "Passed". Branch `C#ExamResultsBug`. Full log: [MakerCheckerConversation.md](MakerCheckerConversation.md). Plan and decisions: [MakerChecker.md](MakerChecker.md).
- **Round 0 (planning):** the Maker's plan listed 5 discrepancies (D1: the issue isn't open for contribution) and 7 questions. I approved it. The public API data was to be removed only if the cert page and timeline were its only consumers; the Maker traced this and they were.
- **Round 1:** the Maker changed 14 files across client, API and e2e: the widget shows "Passed" outside Settings, the dead modal wiring is removed, and `examResults`/`completedExams` are removed from `/users/get-public-profile`. Its tests fail before the fix and pass after.
- **Incident:** the VS Code window disconnected during the run. The VM was out of memory and CPU: Gatsby dev (~3.8 GB) and the API dev server were running next to a parallel full API Vitest run. That run's ~17 failures were from the environment. The orphaned session's Checker was stopped and re-run from a new session with the dev servers off.
- **Checker (round 1):** **APPROVE**. 0 blockers, 0 majors, 1 minor (C1: use a `fix(client)` commit scope). It re-ran the full client suite (1193 tests) and the full API suite serially (1201 tests), plus lint, type-check and Prettier. All passed. Playwright could not run (browsers not installed).
- **Outcome:** approved in 1 round (2 of the 15 allowed exchanges). I review the diff and commit; any issue or PR comments are mine, per the AI policy. D1 still applies, so no upstream PR unless a maintainer opens the issue.

### 2026-12-03: Before/after copies of the changed files
- Copied the 14 files the Maker changed into [issue-71470-exam-results/](issue-71470-exam-results/). `original files/` holds the version from before the fix (from commit `d23827caa9`) and `changed files/` holds the version after. Both keep the repo paths, so you can compare them side by side without git.

### 2026-12-03: Post-test
- Took the same 12-question test again, through the same question tool and with the same answer order. **11/12 (92%)**, up from 8/12. Details: [pretest-results.md](pretest-results.md) and [The test and results](#the-test-and-results).

### 2026-12-03: `/code-to-spec api/src/routes/public` (Example 5)
- The first run of `code-to-spec` invoked as a skill. It extended [spec 07](specs/07-api-routes-data-certs.md) instead of creating a duplicate. It added a "Public profile and privacy filtering" section with **9 requirements (R8–R16)**, interfaces, dependencies, 3 open questions and a verification log with **2 entries**. This fills the gap the Maker noted during #71470: spec 07 didn't explain how the public profile hides private data.

---

## Design process

The full design rationale, the attempts table and the success criteria are in [skills-and-agents.md](skills-and-agents.md#how-these-were-designed). In short:

1. **Survey first, then specs in stages, then tools.** Before building anything, I surveyed the repo by hand ([repo-survey.md](repo-survey.md), [codebase-map.html](codebase-map.html)) and wrote 8 staged specs. The tools were designed from what went wrong in that manual pass, not in advance.
2. **Errors drove the design.** The manual pass made 2 plausible but wrong claims: certification rules "from `certificate-utils.ts`", and the client posting to `/modern-challenge-completed` instead of `/encoded/...`. Both came from trusting file names and reading only one side of the client/API boundary. That is why `code-to-spec` has a required verification pass and `codebase-qa` has the rules "don't trust names" and "check both sides".
3. **Skill or subagent was decided by where the context should live.** `code-to-spec` is a skill because I want to see and steer each stage. `codebase-qa` is a subagent because its many greps are noise, and only the cited answer matters. `maker` and `checker` are separate subagents *so that the Checker can't see the Maker's reasoning*, which keeps the review independent.
4. **The project's AI policy shaped Part 3's tools.** Because AI is allowed in code but not in comments, neither agent commits or writes issue or PR text. Because low-effort PRs get closed, the Checker re-runs the tests itself and requires a test that fails without the fix.
5. **Process rules were added after real use.** [NewSession.md](NewSession.md) adds a stop for my approval before any code is written. The #71470 session raised the round cap from 3 to 15 exchanges (with escalation if the same finding is disputed twice), and the crash led to the rule to run API tests serially.

### What worked and what didn't
| Attempt | Outcome | What changed |
|---|---|---|
| Calling a subagent right after creating it | ✗ "Agent type not found" | A restart step was added to the install docs |
| `codebase-qa`, Examples 1–3 | ✓ 12 citations and 15 commit hashes spot-checked, all correct | Example 1 found a gap in spec 07; Example 3 found an error in spec 04, the survey and the map, and all were fixed |
| Maker round 0 (planning only, approval gate) | ✓ It found 5 discrepancies, including that #71470 is not open for contribution | My answers to its 7 questions set the scope (Q1: remove the API data only if no other code uses it) |
| Maker round 1 | ✓ 14 files; its tests fail without the fix and pass with it | None |
| Full API test suite in parallel while the Gatsby and API dev servers were running | ✗ VM out of memory and CPU (load 58, swap 3.8/4 GB); the VS Code window disconnected; ~17 test files failed from the environment | Dev servers stopped; tests run with `--no-file-parallelism`; the cause was saved to Claude's memory |
| The disconnected session kept running in the background | ✗ An unseen coordinator had started its own Checker, so two loops could have edited the same files | I approved stopping the old session; the loop restarted from the new window |
| Checker round 1 | ✓ APPROVE, with the full suites re-run (1193 client + 1201 API tests) | One minor finding (commit scope) |
| `/code-to-spec` run as a skill (Example 5) | ✓ 9 requirements verified at their cited lines | It caught a naming trap (`challengeTypes.step` is 7, the certification type) and a draft claim about `removeAdditional` |

### How success was judged
- **Citations hold up:** every spot-checked `file:line` and commit hash was correct, across all examples.
- **The tools found mistakes:** the tools caught 3 errors and 2 gaps in my earlier AI-written docs.
- **The change passes the repo's own checks:** tests, lint, type-check and Prettier all pass, and each new test fails without the fix.
- **I learned more:** pre-test 8/12 → post-test 11/12.
- **Not shown yet:** the Checker hasn't caught a real defect. Its only finding was minor, so its value as a safety net is untested. A harder task, or a Maker change with a planted mistake, would test that.

---

## Examples of the tools in use

| # | Tool | Kind | What it was used for | Where |
|---|---|---|---|---|
| 1 | `codebase-qa` | subagent | How the API knows the challenges and the certification requirements, and why (6 commits) | [skills-and-agents.md, Example 1](skills-and-agents.md#example-1-codebase-qa-how-the-api-knows-challenges-and-certification-requirements-2026-12-01) |
| 2 | `codebase-qa` | subagent | How the API authenticates requests, and why it uses cookies | [Example 2](skills-and-agents.md#example-2-codebase-qa-how-the-api-authenticates-a-request-2026-12-01) |
| 3 | `codebase-qa` | subagent | What decides a challenge's page template; found an error in 3 of my docs | [Example 3](skills-and-agents.md#example-3-codebase-qa-what-decides-which-page-template-a-challenge-renders-with-2026-12-01) |
| 4 | `maker-checker` skill + `maker` and `checker` subagents | skill + subagents | Fixed #71470: planning round, implementation round, independent review | [Example 4](skills-and-agents.md#example-4-maker-checker-issue-71470-2026-12-03), [MakerChecker.md](MakerChecker.md), [MakerCheckerConversation.md](MakerCheckerConversation.md) |
| 5 | `code-to-spec` | skill | Specified the public-profile privacy filtering in `api/src/routes/public` | [Example 5](skills-and-agents.md#example-5-code-to-spec-public-profile-privacy-filtering-2026-12-03), [spec 07](specs/07-api-routes-data-certs.md#public-profile-and-privacy-filtering-added-2026-12-03-by-code-to-spec-apisrcroutespublic) |

The 8 original specs in [specs/](specs/) were written in stages using the method that later became `code-to-spec`, before the skill file existed.

---

## The test and results

- **Test:** [pretest.md](pretest.md): 12 multiple-choice questions, written by Claude from the 8 staged specs, with every spec covered. **Answer key with code evidence:** [pretest-answer-key.md](pretest-answer-key.md).
- **How it was given:** both times through Claude Code's question tool, in 3 rounds of 4 questions, with "not sure" available.
- **Full results:** [pretest-results.md](pretest-results.md).

| Area | Specs | Pre-test (2026-12-01) | Post-test (2026-12-03) |
|---|---|---|---|
| Curriculum content and build | 02, 03 | 3 / 4 | 4 / 4 |
| Client | 04, 05 | 3 / 3 | 3 / 3 |
| API / backend | 06, 07 | 2 / 3 | 2 / 3 |
| Tooling and contribution process | 01, 08 | 0 / 2 | 2 / 2 |
| **Total** | | **8 / 12 (67%)** | **11 / 12 (92%)** |

- **Fixed between the tests:**
  - Q1, Turborepo + pnpm: learned from the root scripts and the Maker's commands.
  - Q5, the API loads the generated curriculum JSON: learned from `codebase-qa` Example 1.
  - Q9, the contribution docs are on an external site: learned from the AI policy research.
- **Missed both times:** Q10, the backend stack. Both answers were Django + SQLite; it is Fastify + Prisma + MongoDB. Working in Fastify route files during #71470 didn't change that answer. My takeaway: editing a framework's code doesn't by itself teach you which framework it is. Example 2 states it directly ("the API is Fastify, and it replaced an older Express server"), but I didn't remember it.
- **Caveat:** the same questions in the same order were reused, so some of the gain may come from remembering the pre-test.

---

## Part 3 write-up: issue #71470

### The issue and why I chose it
- **Issue:** [freeCodeCamp #71470](https://github.com/freeCodeCamp/freeCodeCamp/issues/71470), "Don't show C# exam results on cert page". The public certification page `/certification/<user>/foundational-c-sharp-with-microsoft` and the public profile timeline had a **View** button. It opened the owner's detailed exam results: number of questions, correct answers, percent and time taken. The issue asks that public pages "just say that they passed the exam".
- **Why this issue instead of #71494**, the earlier leading candidate:
  - I wanted to work on this specific task.
  - I could reproduce it locally without finishing a course: `pnpm seed:certified-user`, then open the cert page for `certifieduser`.
  - It touches the client, the API and the tests in one small, well-bounded area, which made it a good starting point in a multi-million-line project.
- **Conflict with the contribution rules (D1 in [MakerChecker.md](MakerChecker.md)):** #71470 says "This issue is not currently open for contribution" and has no "help wanted" or "first timers only" label. freeCodeCamp's process ([ai-contribution-policy.md](ai-contribution-policy.md)) expects contributors to pick from those labels. So this fix stays on my fork as a learning exercise. **No upstream PR will be opened** unless a maintainer opens the issue.

### Decision: AI agent, with human approval gates
I solved it with **AI agents** (the Maker-Checker pair), not AI-assisted pair programming and not by hand, under these rules:
1. **A planning round needing my approval.** Following [NewSession.md](NewSession.md), the Maker's first round only produced a plan with discrepancies and questions. No code was written until I approved it.
2. **An independent review.** The Checker is read-only, works in a separate context, and re-runs every test itself.
3. **A human commits and writes every comment.** No AI writes commit pushes, issue comments or PR text.

**Why**, with sources:
- **freeCodeCamp's published policy** ([FAQ, "Can I use AI tools…"](https://contribute.freecodecamp.org/faq/)) says AI is "**OK in code**: use any tool to help you write, refactor, or debug". It is "**Not OK in comments and responses**", and low-effort PRs may be labeled `deprioritized` or closed. An agent writing code fits within this. The third rule above keeps the human-facing parts human.
- **The maintainers' pinned issue #62666** says the same: low-effort PRs get `deprioritized` and may be closed after 5–7 days, whether or not AI was used. The bar is quality, not the tool used. That is why the Checker requires tests that fail without the fix, plus lint, type-check and Prettier.
- **Literature:**
  - METR's randomized controlled trial with experienced open-source developers found they took **19% longer** with early-2025 AI tools, while believing they were about 20% faster ([METR, 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/); [arXiv 2507.09089](https://arxiv.org/abs/2507.09089)). The lesson I took: don't trust a feeling of speed; verify the result. That is the reason for the Checker's re-runs and my approval gate.
  - Maintainers of large projects report being flooded with low-quality AI submissions. curl's founder said the project was "effectively being DDoSed" by AI-generated bug reports ([The Register, 2025-05-07](https://www.theregister.com/2025/05/07/curl_ai_bug_reports/)). A Linux Foundation survey reports the problem is worst on the biggest projects ([Help Net Security, 2026-10-26](https://www.helpnetsecurity.com/2026/10/26/linux-foundation-open-source-ai-slop); secondary coverage, not the survey itself). freeCodeCamp is one of the largest projects on GitHub. Submitting an agent-written PR to an issue that isn't open would add to exactly that burden, which supports keeping this on my fork.
- **Why not by hand:** the change spans 3 layers (API route + schema, a shared client widget, 2 pages) and 4 test suites (API Vitest, client Vitest, Playwright, lint/type). A newcomer would mostly spend the time finding where things are, which the agents and specs do well. The judgment calls stayed with me: whether to remove the API data, what the row should say, and whether the owner sees results on the timeline.

### The solution
Plan and decisions: [MakerChecker.md](MakerChecker.md). Full exchange log: [MakerCheckerConversation.md](MakerCheckerConversation.md). Before and after copies: [issue-71470-exam-results/](issue-71470-exam-results/).
- **Client:** `SolutionDisplayWidget` shows the existing "Passed" string (`learn.exam.passed`) instead of the View button on the certification page and the timeline. Settings, which only the owner sees, keeps the button and the modal. The now-unused exam-results modal wiring was removed from `show-project-links.tsx` and `time-line.tsx`. `getSolutionDisplayType` also recognizes an exam by `challengeType` 17, because the public data no longer includes `examResults`.
- **API:** `GET /users/get-public-profile` no longer returns `examResults` on completed challenges or the `completedExams` array, and the response schema was updated to match. The rule I set (Q1) was to remove the data only if the cert page and timeline were its only users. The Maker traced every consumer and the Checker confirmed it independently.
- **Size:** 14 files, +272 / −61.

### Validation
| Check | Result |
|---|---|
| New Vitest tests (widget, display type, cert page links, timeline) and the API public-profile test | Fail without the fix (Maker stashed the change and re-ran them) and pass with it |
| Client Vitest, full suite | 151 files, 1193 tests, pass (re-run by the Checker) |
| API Vitest, full suite, serial | 57 files, 1201 tests, pass (re-run by the Checker) |
| `pnpm lint` (api, client, e2e), `pnpm type-check` (api, client), Prettier | pass |
| Playwright `e2e/certification.spec.ts`, `e2e/profile.spec.ts` | Specs written but **not run**: the browsers aren't installed in the container |
| Manual check | API: `curl` with a browser user agent returns no `completedExams`, and the C# entry is `{id, completedDate, files, challengeType: 17}`. Client: the served cert-page bundle contains the new `ExamPassed` branch and no `ExamResultsModal`. |

### Impact of the change
Written by Claude from the diff, the Maker's consumer trace and the Checker's review.
- **Users:** visitors to a public profile or C# certification page now see "Passed" and can't open the results. The owner still sees full results in Settings > Certifications, and the exam page is unchanged.
- **Privacy:** this goes further than the UI fix. Before, anyone could call `/users/get-public-profile` and get scores and times. `completedExams` also included **failed** attempts (`api/src/routes/protected/challenge.ts:811-812`). Both are now private. The route's privacy layers are documented in [spec 07, R8–R16](specs/07-api-routes-data-certs.md#public-profile-and-privacy-filtering-added-2026-12-03-by-code-to-spec-apisrcroutespublic).
- **API contract:** removing fields is a **breaking change** for any client outside this repo that reads them. No in-repo consumer is affected. The route already blocks `curl`, `python` and `google-apps-script` user agents, which suggests outside use was already discouraged, but other callers can't be ruled out.
- **Code health:** the unused modal wiring was removed from 2 components. No new dependencies or translation keys. The session-user endpoint and the Settings code are unchanged.
- **Edge case:** an owner viewing their own cert page or timeline still receives `examResults` (from the session endpoint) but now sees "Passed" there too. That was intended (Q5).
- **Docs:** spec 07 now describes the privacy filtering. The pre-existing open questions there (social links returned regardless of settings, the user-agent block) are outside this change.

### Conventions followed
Checked by the Checker against `.github/copilot-instructions.md`, `.github/instructions/testing.instructions.md` and the contributor docs:
- **Tests:** Vitest tests next to the code (`*.test.ts(x)`); Playwright specs in `e2e/` for the browser behavior.
- **Text:** an existing translation key was reused, so no English strings were added and the translations are untouched.
- **Formatting and types:** oxlint, Prettier and the TypeScript type-check all pass.
- **Process:** work on a branch, not `main`. No commits, pushes or comments by the AI.
- **Commit title:** I'm not using a Conventional Commit title on my fork, because it won't go upstream. If it ever did, the Checker suggests `fix(client): hide exam results on public certification and profile pages`.

### Lessons learned
- **Machine resources:** the dev container can't run Gatsby dev, the API, MongoDB and a parallel full API test run at once on a 15.7 GB WSL VM. It crashed the VS Code connection mid-run. Run heavy test suites serially with the dev servers stopped.
- **Disconnected sessions keep running:** a disconnected Claude Code session can keep working in the background. Check for orphaned sessions before restarting a multi-agent loop, or two coordinators may edit the same files.
- **The approval gate was worth it:** the planning round surfaced the "not open for contribution" problem and the API leak before any code was written.
- **Independent review didn't find bugs this time:** the Checker found nothing serious. It confirmed the work rather than catching mistakes. Its re-run did settle one real question: whether the ~17 parallel-run test failures came from the change. They didn't.

