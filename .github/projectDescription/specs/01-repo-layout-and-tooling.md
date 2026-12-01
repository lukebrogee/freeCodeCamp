# Spec 01: Repository Layout and Tooling

**Source:** `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `.github/workflows/`, `.husky/`

## Purpose
freeCodeCamp is a single monorepo. It holds the learning content, the learner web app, the REST API, and the tools that connect them.

## Requirements
- R1. The repo is a **pnpm workspace**. Packages: `api`, `client`, `curriculum`, `e2e`, `tools/*` (parser, client plugins, crowdin, daily-challenges, seed scripts) and `packages/*` (`shared`, `challenge-builder`, `challenge-linter`, `oxlint-config`).
- R2. **Turborepo** runs tasks across the packages: `pnpm develop`, `pnpm build`, `pnpm test` and `pnpm lint` (type-check, then oxlint, then root lints).
- R3. Requires Node ≥ 26 and pnpm ≥ 12. The license is BSD-3-Clause.
- R4. **Linting and formatting:** oxlint for JS/TS, Prettier, and Stylelint for CSS. husky + lint-staged run these on commit.
- R5. **Testing:** Vitest in `api`, `client`, `curriculum` and `tools`; Playwright in `e2e/` (`*.spec.ts`).
- R6. **CI (GitHub Actions):**
  - Node tests and Playwright e2e.
  - Crowdin upload and download (i18n).
  - Docker image builds; API and client deploys.
  - PR hygiene: labeler, spam detection, auto-close, lock closed PRs, no i18n changes via PRs, and a PR-guidelines check that flags commits made in the GitHub web UI.
- R7. **Size:** about 20,100 tracked files, about 92% of them in `curriculum/`. History goes back to Nov 2013, with about 43,500 commits and about 6,900 contributors.
- R8. Helper CLIs for content authors: `pnpm create-new-project`, `create-new-quiz`, `create-new-language-block`, `rename-challenges` and `audit-challenges`.
