# Spec 08: Contribution Process and AI Guidance (in-repo)

**Source:** `README.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/copilot-instructions.md`, `.github/instructions/testing.instructions.md`, `.github/workflows/github-pr-guidelines.yml`

## Requirements
- R1. Contribution guidelines are **not in the repo**. README and the PR template link to https://contribute.freecodecamp.org. The repo has no `CONTRIBUTING.md` and no `docs/` folder.
- R2. **PR template checklist:**
  - The contributor read the guidelines and the how-to-open-a-PR guide.
  - The PR targets `main`.
  - The changes were tested locally or in Codespaces.
  - The body includes `Closes #XXXXX`.
- R3. A CI workflow flags PRs whose commits were made in the GitHub web UI, unless the author is on an allow-list.
- R4. `.github/copilot-instructions.md` sets the rules for **AI code review** on PRs:
  - Be extremely minimal.
  - Comment only on real problems, in 1–3 sentences each.
  - Write no summaries or tables.
  - Focus on test coverage and PR-guideline compliance.
- R5. `testing.instructions.md` sets where tests go: `api/` and `client/` use Vitest `*.test.ts(x)`; `e2e/` uses Playwright `*.spec.ts`.
- R6. The *published* AI contribution policy is on https://contribute.freecodecamp.org/faq/: AI is OK in code but not in comments or responses, and low-effort PRs may be deprioritized or closed. Full text and what it means for Part 3: [ai-contribution-policy.md](../ai-contribution-policy.md).
