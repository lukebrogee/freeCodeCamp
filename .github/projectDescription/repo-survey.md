# Step 1: Repository Survey: freeCodeCamp

Survey date: 2026-12-01. Snapshot at commit `552803d157` on `main`.

## At a glance

| Fact | Value |
|---|---|
| Repo | `freeCodeCamp/freeCodeCamp` (BSD-3-Clause) |
| History | ~43,500 commits since 2013-11-13, ~6,900 contributors |
| Tracked files | ~20,100, of which ~18,550 (92%) are in `curriculum/` |
| Language | TypeScript / JavaScript (Node ≥ 26), Markdown for curriculum content |
| Package manager | pnpm workspaces (`pnpm-workspace.yaml`) |
| Task runner | Turborepo (`turbo.json`): `pnpm develop`, `pnpm build`, `pnpm test`, `pnpm lint` |
| Lint / format | oxlint, Prettier, Stylelint, husky + lint-staged pre-commit hooks |
| Tests | Vitest (api, client, curriculum, tools); Playwright (`e2e/`) |

## Workspace packages

| Path | Package | Role | Files |
|---|---|---|---|
| `curriculum/` | `@freecodecamp/curriculum` | All lesson content plus the build that turns it into data | 18,553 |
| `client/` | `@freecodecamp/client` | Gatsby + React + Redux learner web app | 831 |
| `api/` | `@freecodecamp/api` | Fastify REST API, Prisma ORM over MongoDB | 214 |
| `tools/` | various | Challenge parser, Gatsby source plugin, browser test-runner scripts, seed scripts, helper CLIs | 283 |
| `packages/` | `shared`, `challenge-builder`, `challenge-linter`, `oxlint-config` | Code shared across workspaces | 65 |
| `e2e/` | `e2e` | Playwright end-to-end specs (~100 `*.spec.ts`) | 109 |

## Subsystems

### 1. Curriculum (content)
- **Challenges** are Markdown files with YAML frontmatter: `curriculum/challenges/english/blocks/<block>/<id>.md` (~17,200 files in ~1,130 blocks).
  - Frontmatter has `id`, `title`, `challengeType`, `dashedName` and `forumTopicId`.
  - The body is split into sections: `# --description--`, `# --instructions--`, `# --hints--` (each hint is text plus a JS assertion), `# --seed--` and `# --solutions--`.
- **Structure** is kept apart from content:
  - `curriculum/structure/curriculum.json` lists the superblocks (certifications or courses such as `responsive-web-design`).
  - `structure/superblocks/*.json` (101 files) defines the blocks in each superblock.
  - `structure/blocks/*.json` (1,131 files) gives each block's `challengeOrder`.
- **Build** (`curriculum/src/`):
  - `build-curriculum.ts` and `build-superblock.ts` read the structure.
  - `tools/challenge-parser` parses each Markdown file with a remark/unified plugin chain (`add-frontmatter`, `add-seed`, `add-tests`, `add-quizzes`, ...).
  - The result is a curriculum data object written to `curriculum/generated/curriculum.json`.
- **i18n:** `curriculum/i18n-curriculum` is a git submodule of translations synced through Crowdin workflows.

### 2. Client (web app)
- Gatsby static site. The local plugin `tools/client-plugins/gatsby-source-challenges` calls the curriculum build and creates a GraphQL node per challenge. The same plugin's `gatsby-node.js` creates the challenge pages (via `client/utils/gatsby/challenge-page-creator.js`); `client/gatsby-node.ts` creates the superblock intro pages.
- Page templates: `client/src/templates/Challenges/` has one folder per challenge kind: `classic` (Monaco code editor), `quiz`, `fill-in-the-blank`, `projects`, `exam`, `ms-trophy`, `codeally` and `generic`.
- State: Redux with redux-saga and redux-observable epics.
  - App-level code is in `client/src/redux/`.
  - Challenge-level code is in `client/src/templates/Challenges/redux/`.
- Running learner code:
  - `execute-challenge-saga.js` builds the code with `utils/build.ts` and runs it in a sandboxed iframe (`utils/frame.ts`).
  - Python and TypeScript challenges run in web workers instead, using scripts from `tools/client-plugins/browser-scripts`.
  - The hint assertions are evaluated against the result.
- Completion: `completion-epic.js` POSTs to the API, e.g. `/encoded/modern-challenge-completed`.

### 3. API (backend)
- `api/src/app.ts` builds a Fastify instance and registers its plugins in this order: security, CORS, cookies, CSRF, GrowthBook (feature flags), mailer, Swagger (dev only), auth, Prisma and bouncer.
- Route groups (`api/src/routes/`):
  - `protected/`: needs a session. Includes `challenge.ts` (completion endpoints like `/project-completed`, `/modern-challenge-completed`, `/submit-quiz-attempt` and `/save-challenge`), plus `certificate`, `donate`, `settings`, `user` and `socrates` (AI hints).
  - `public/`: auth, sign-out, public certificate and profile lookups, donations (Stripe/PayPal), status, and deprecated endpoints.
  - `apps/classroom`: service-authenticated routes.
  - `exam-environment/` and `daily-coding-challenge/`: separate feature areas.
- Curriculum access: `api/src/utils/get-challenges.ts` reads `curriculum/generated/curriculum.json` into memory at startup, so the API needs the curriculum built first.
- Data: Prisma schema `api/prisma/schema.prisma` (13 models: `user`, `Donation`, `Exam`, `Survey`, `DailyCodingChallenges`, `UserToken`, ...) plus separate schemas for exam-creator and exam-environment. The database is MongoDB.

### 4. Tooling and CI
- `.github/workflows/`: Node tests, Playwright e2e, Crowdin i18n sync and validation, Docker image builds, API and client deploys, plus PR hygiene (labeler, spam, autoclose, PR-guideline checks).
- `.github/copilot-instructions.md` and `.github/instructions/testing.instructions.md`: the maintainers' AI code-review rules. These are worth citing in Part 3.
- Helper CLIs: `pnpm create-new-project`, `create-new-quiz`, `rename-challenges`, `audit-challenges`, and a challenge-editor submodule.

## Key data flows

1. **Build time (content to pages):** challenge `.md` → `challenge-parser` → `curriculum/src/build-curriculum.ts` → `curriculum.json` → `gatsby-source-challenges` → Gatsby GraphQL → static challenge pages.
2. **Run time (learner solves a challenge):**
   1. The learner edits code in Monaco.
   2. `executeChallengeSaga` builds the code and runs it in an iframe or worker, and the hint assertions run.
   3. On a pass, `completionEpic` POSTs to the API, e.g. `/encoded/modern-challenge-completed`.
   4. The API validates and updates `user.completedChallenges` through Prisma, in MongoDB.
3. **Certification:** the client calls `/certificate/verify`. `api/src/routes/protected/certificate.ts` looks up the certification challenge in the curriculum data the API loaded at startup: `api/src/utils/get-challenges.ts` reads `curriculum/generated/curriculum.json`. Its `tests` list the required challenge IDs, and `hasCompletedTests()` checks them against `user.completedChallenges`. The client renders the result at `/certification/...`.

## Candidate spec stages (for Step 2: spec files and pre-test)

1. Repo layout and tooling (monorepo, scripts, CI)
2. Curriculum content format and structure JSON
3. Curriculum build pipeline (parser plugins, build-curriculum)
4. Client: Gatsby page generation and templates
5. Client: Redux state, challenge execution and test running
6. API: app bootstrap, plugins, auth
7. API: routes, data model and certification logic
8. Contribution process and AI policy

Visual companion: [codebase-map.html](codebase-map.html)
