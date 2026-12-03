# Project 3a: AI for Code Understanding — Progress Log

Running record of completed steps and anything from [projectDescription.md](projectDescription.md) worth referencing later. Updated as work is completed.

---

## Target Repository

- **Repo:** freeCodeCamp (local clone at `c:\Development\project2`)
- **Main branch:** `main`
- **Recent commit activity (at start):** mostly `fix(curriculum): …` changes, e.g. `552803d157 fix(curriculum): clarify object meaning in python lesson (#71839)`

---

## Deliverables Checklist (from projectDescription.md)

### Part 1: Skills & Subagents (at least one of each)
- [x] a. Code to spec overview markdown: `code-to-spec` skill (built; the first run as a skill is still to do)
- [x] b. Question + answering with file/line citations (uses README and git history): `codebase-qa` subagent, tested (Example 1)
- [ ] c. Code structure visualizations (first static visual done: [codebase-map.html](codebase-map.html); a reusable skill is still to do)
- [ ] d. Interactive guided tour
- [ ] e. Path tracing for "how does the code work" questions
- [ ] f. Git history analysis / visualization for sections of code
- [x] g. Other tasks identified: Maker-Checker pair (`maker` + `checker` subagents, `maker-checker` skill) for Part 3. Built; first use comes with the issue fix
- [ ] Document each skill/subagent so others can use it
- [ ] Publish skills on GitHub
- [ ] Describe the design process: attempts, what worked/didn't, how success was judged
- [ ] Show example uses of each skill/subagent

> **Skill vs. subagent:** Skills are instructions the current agent follows within the conversation. Subagents run independently in a separate context window and return a result.

### Part 2: Analyze the Codebase + Pre/Post Test
- [x] Have Claude translate code into spec files (in stages): [specs/](specs/)
- [x] Have Claude write a pre-test from those specs: [pretest.md](pretest.md), [answer key](pretest-answer-key.md)
- [x] Take the pre-test **before** exploring the repo with the tools: **8/12 (67%)**, see [pretest-results.md](pretest-results.md)
- [ ] Explore the repo using the skills/subagents
- [ ] Take the test again (post-test)
- [ ] Publish the test, pre-test results and post-test results

> Note: no code modifications happen in Parts 1–2.

### Part 3: Solve an Issue on a Local Fork
- [ ] Identify an issue (from Claude exploration or the repo's issue tracker)
- [x] Find and cite the project's published AI contribution policy (if any): [ai-contribution-policy.md](ai-contribution-policy.md)
- [ ] Decide: AI-assisted, AI agent, or manual (justify with policy / literature)
- [ ] Solve the issue and validate results
- [ ] Possible extra skills/subagents: change impact evaluation, code convention checking
- [ ] Have Claude document the impact of the change on the project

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

