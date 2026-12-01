# freeCodeCamp AI Contribution Policy and PR Rules

Retrieved 2026-12-01 from contribute.freecodecamp.org. Read for Part 3: deciding how to solve an issue (AI-assisted, AI agent or manual).

## The AI policy

**Source:** https://contribute.freecodecamp.org/faq/, section "Can I use AI tools to help with my contributions?" No other contributor page mentions AI. The repo itself has no `CONTRIBUTING.md` (see [spec 08](specs/08-contribution-and-ai-policy.md)).

Verbatim statements:

> "Yes, but use them productively."

> "We use tools like GitHub Copilot and Claude every day. Before you ask an AI assistant to modify code on your behalf, spend **at least 10 minutes** reading our contributing guidelines."

They recommend "grounding the tool in our conventions" (branch naming, commit style, PR workflow, testing expectations) because it "saves you time on rework and makes your contribution easier to review."

**Where AI is OK, and where it isn't:**
> "**OK in code**: Use any tool to help you write, refactor, or debug."
>
> "**Not OK in comments and responses**: We will not engage with contributors who reply through AI-generated content on issues, pull requests, or discussions."

**How they handle low-effort contributions:**
> "We may apply a `deprioritized` label to pull requests that show low-quality or low-effort work." … "You are expected to address the gaps."
>
> "We may close pull requests that don't meet our standards without further discussion." … "This isn't a punishment—it's how we manage limited volunteer time."

**TL;DR (from the page):** "Use any tool you want, but put in the effort."

### What the policy does not say
- It does **not** require you to disclose AI use.
- It does **not** ban AI-generated code.
- It mentions **no** bans of contributors; the stated consequences are a `deprioritized` label and closing the PR.

## Related PR rules for a first-time contributor

**Sources:** [how-to-open-a-pull-request](https://contribute.freecodecamp.org/how-to-open-a-pull-request/), [faq](https://contribute.freecodecamp.org/faq/), [how-to-work-on-coding-challenges](https://contribute.freecodecamp.org/how-to-work-on-coding-challenges/), [moderator-handbook](https://contribute.freecodecamp.org/moderator-handbook/)

**Choosing an issue**
- "help wanted" issues are "open to anyone—no permission needed."
- "first timers only" issues are "reserved for contributors who have not yet had a pull request merged."
- "We don't assign issues unless you're a long-time contributor." The first PR that "comprehensively fixes the issue" gets priority, then PRs with tests, then PRs that follow the checklist.
- Typos and small wording fixes: open a PR directly. Bigger changes: open an issue first to discuss.
- Curriculum translations are not being accepted, and PRs should change the English curriculum only.

**Doing the work**
- Don't edit through the GitHub web UI; a CI check flags this (see `.github/workflows/github-pr-guidelines.yml`).
- Don't work on `main`; create a branch.
- Test locally. If behavior changes, add Playwright tests.
- To test one challenge: `FCC_CHALLENGE_ID=<id> pnpm run test-curriculum-content` (run `pnpm -F=@freecodecamp/curriculum install-puppeteer` once first).
- Challenge content rules:
  - Each short challenge should be solvable in about 120 seconds.
  - Seed code uses 2-space indentation for HTML, CSS and JS, and 4 spaces for Python.

**Opening the PR**
- PR titles and commits use Conventional Commits, `<type>(<scope>): <description>`. Types: fix, feat, refactor, docs. Scopes: curriculum, a11y, i18n, api, client, tools. Example: `fix(curriculum): tests for the do...while loop challenge`.
- Actually follow the PR template checklist and write a meaningful title. Moderators close PRs with unchecked boxes or generic titles like "Update index.md".
- Put `Closes #123` at the end of the description.
- Don't @mention maintainers or reviewers.

## What this means for Part 3
1. **AI assistance in the code is allowed.** Using Claude Code to help write, refactor or debug the fix follows the policy, provided the contributor first reads the guidelines (at least 10 minutes) and grounds the tool in their conventions.
2. **All human-facing text must be written by the contributor:** issue comments, PR replies and discussion. The policy says they "will not engage" with AI-generated replies. I (Claude) should not draft comments or review replies for the issue or PR.
3. **Effort and quality are the real bar.** Low-effort AI output gets deprioritized or closed. The fix has to be understood, tested locally and checked against their conventions (a job for the planned convention-checker and impact-analysis skills).
4. **Process constraints for the fix:** pick a "help wanted" or "first timers only" issue; work on a branch of a fork; use a Conventional Commit title; fill in the checklist honestly.
