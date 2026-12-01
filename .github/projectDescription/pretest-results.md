# Test Results

Test: [pretest.md](pretest.md) · Key: [pretest-answer-key.md](pretest-answer-key.md)

## Pre-test (2026-12-01)

Taken before exploring the codebase with the skills and subagents. The answers were collected interactively through Claude Code's question tool.

| # | Spec | Topic | Answer given | Correct answer | Result |
|---|---|---|---|---|---|
| 1 | 01 | Monorepo task runner | npm workspaces + Lerna | Turborepo + pnpm | ✗ |
| 2 | 02 | Challenge storage | Markdown + frontmatter | Markdown + frontmatter | ✓ |
| 3 | 02 | Challenge ordering | Separate structure JSON | Separate structure JSON | ✓ |
| 4 | 03 | Challenge parser library | unified / remark | unified / remark | ✓ |
| 5 | 03 | How the API knows the challenges | Queries a challenges table | Loads generated curriculum JSON | ✗ |
| 6 | 04 | Frontend framework | Gatsby | Gatsby | ✓ |
| 7 | 04 | Template selection | challengeType number | challengeType number | ✓ |
| 8 | 05 | Where learner code runs | Browser sandbox | Browser sandbox | ✓ |
| 9 | 08 | Contribution guidelines location | CONTRIBUTING.md in root | contribute.freecodecamp.org | ✗ |
| 10 | 06 | Backend stack | Django + SQLite | Fastify + Prisma + MongoDB | ✗ |
| 11 | 06 | API authentication | httpOnly cookie with JWT | httpOnly cookie with JWT | ✓ |
| 12 | 07 | Certification check | All required IDs completed | All required IDs completed | ✓ |

**Score: 8 / 12 (67%)**

### By area
| Area | Specs | Score |
|---|---|---|
| Curriculum content and build | 02, 03 | 3 / 4 |
| Client | 04, 05 | 3 / 3 |
| API / backend | 06, 07 | 2 / 3 |
| Tooling and contribution process | 01, 08 | 0 / 2 |

### Gaps to target during exploration
- **Tooling:** the monorepo setup (Turborepo + pnpm), and that contribution docs live on an external site rather than in the repo.
- **Backend architecture:** the stack (Fastify / Prisma / MongoDB). The API does not store challenges in the database; it loads the generated `curriculum.json` into memory at startup.
- **Caveat:** "not sure" was never chosen, so some correct answers may have been informed guesses. The post-test will show which knowledge holds up.

## Post-test

_Not taken yet. To be taken after exploring with the skills and subagents._
