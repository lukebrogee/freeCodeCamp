# freeCodeCamp Codebase Test (Pre-test / Post-test)

Written by Claude from the staged spec files in [specs/](specs/): 12 multiple-choice questions, with each spec covered at least once. The same test is used for the pre-test and the post-test. The answer key is in [pretest-answer-key.md](pretest-answer-key.md).

| # | Spec | Question | A | B | C | D |
|---|---|---|---|---|---|---|
| 1 | 01 | Which tool runs tasks (build, test, lint) across the monorepo's packages? | npm workspaces + Lerna | Turborepo + pnpm workspaces | Nx + Yarn | A root Makefile |
| 2 | 02 | How is a single lesson (challenge) stored? | Rows in MongoDB | One big JSON file | Markdown file with frontmatter | MDX React component |
| 3 | 02 | Where is the order of challenges within a block defined? | `order` field in frontmatter | Numeric filename prefix | In the database | Separate structure JSON file |
| 4 | 03 | Which library is used to parse the challenge files? | unified / remark | markdown-it | marked | gray-matter only |
| 5 | 03 | How does the API know which challenges exist? | Queries a challenges collection | Asks the client | Loads a generated curriculum JSON at startup | Calls the GitHub API |
| 6 | 04 | Which framework builds the learner-facing website? | Next.js | Gatsby | Create React App | Angular |
| 7 | 04 | What decides which page template a challenge renders with? | Its block name | Its file extension | Its superblock | Its `challengeType` number |
| 8 | 05 | Where does learner code run when they click "Check your code"? | In the browser (sandboxed iframe / web worker) | On the API server in Docker | A third-party judge service | GitHub Actions |
| 9 | 08 | Where are the contribution guidelines published? | `CONTRIBUTING.md` in repo root | External site contribute.freecodecamp.org | A `docs/` folder | The GitHub wiki |
| 10 | 06 | What is the backend stack? | Express + PostgreSQL | Fastify + Prisma + MongoDB | NestJS + MySQL | Django + SQLite |
| 11 | 06 | How is a user authenticated on protected API requests? | Bearer token from localStorage | HTTP Basic auth | API key in query string | httpOnly cookie holding a signed JWT |
| 12 | 07 | How does the API decide a user has earned a certification? | Every required challenge ID is in the user's completed challenges | Total challenge count passes a threshold | Staff approve it manually | A final exam score |
