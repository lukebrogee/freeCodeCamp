# Test Answer Key

| # | Answer | Evidence |
|---|---|---|
| 1 | B: Turborepo + pnpm workspaces | `turbo.json`, `pnpm-workspace.yaml`, root `package.json` scripts (`turbo build`, ...) |
| 2 | C: Markdown file with frontmatter | `curriculum/challenges/english/blocks/<block>/<id>.md` |
| 3 | D: Separate structure JSON file | `curriculum/structure/blocks/<block>.json` → `challengeOrder` |
| 4 | A: unified / remark | `tools/challenge-parser/parser/index.js` |
| 5 | C: Loads generated curriculum JSON at startup | `api/src/utils/get-challenges.ts` reads `curriculum/generated/curriculum.json` |
| 6 | B: Gatsby | `client/gatsby-config.ts`, `client/gatsby-node.ts` |
| 7 | D: `challengeType` number | `client/utils/gatsby/challenge-page-creator.js` → `views[viewTypes[challengeType]]` |
| 8 | A: In the browser (sandboxed iframe / web worker) | `templates/Challenges/redux/execute-challenge-saga.js`, `utils/frame.ts`, `tools/client-plugins/browser-scripts/` |
| 9 | B: contribute.freecodecamp.org | `README.md`, `.github/PULL_REQUEST_TEMPLATE.md` (no CONTRIBUTING.md in repo) |
| 10 | B: Fastify + Prisma + MongoDB | `api/src/app.ts`, `api/prisma/schema.prisma` |
| 11 | D: httpOnly cookie holding a signed JWT | `api/src/plugins/auth.ts` (`jwt_access_token` cookie) |
| 12 | A: Every required challenge ID is in completedChallenges | `api/src/routes/protected/certificate.ts` → `hasCompletedTests()` |
