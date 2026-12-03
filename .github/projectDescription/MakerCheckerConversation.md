# Maker-Checker conversation log: issue #71470

**Purpose:** a log of every Maker and Checker report for freeCodeCamp issue #71470 ("Don't show C# exam results on cert page").
**Branch:** `C#ExamResultsBug`
**Limit:** 15 exchanges. If the same finding is disputed twice, escalate to the user.
**Approval:** the user must approve the round-0 plan before any implementation. A report is not approval. Only the human commits; no AI-written issue or PR comments.
**Instruction file:** [MakerChecker.md](MakerChecker.md)

---

## Exchange 0: Maker planning report (2026-12-03)

**Role:** Maker. **Round:** 0, planning only. **Rules:** updated `NewSession.md` (2026-12-03).

**Task:** the public certification page (`/certification/<user>/foundational-c-sharp-with-microsoft`) and the public profile timeline show a View button that opens the full C# exam results (questions, correct answers, percent, time). They should only say the exam was passed.

**Root cause:** `getSolutionDisplayType` (`client/src/utils/solution-display-type.ts:23`) returns `'showExamResults'` whenever `examResults` exists. `SolutionDisplayWidget` (`client/src/components/solution-display-widget/index.tsx:221,230`) maps that to the same View button in every context. It was added for all contexts at once in `97f33a9d9c` (#51195, 2023). The data also comes from the public API: `/users/get-public-profile` returns `examResults` (`api/src/schemas/users/get-public-profile.ts:39`) and the whole `completedExams` array, including failed attempts (`api/src/routes/public/user.ts:148-162` doesn't omit it; `api/src/routes/protected/challenge.ts:811-812`).

**Proposed plan:**
1. In the widget, show the existing "Passed" string (`learn.exam.passed`) instead of the View button for the `certification` and `timeline` contexts. `settings` (owner-only) is unchanged.
2. Remove the dead `ExamResultsModal` wiring from `show-project-links.tsx` and `time-line.tsx`.
3. Optional (Q1): strip `examResults` and `completedExams` from the public-profile API, and detect exams by `challengeType` 17 on the client.
4. Tests: Vitest for the widget, show-project-links and the timeline (fail before, pass after); Playwright in `e2e/certification.spec.ts` and `e2e/profile.spec.ts`; plus lint and Prettier.

**Discrepancies:**
- D1: the issue is "not currently open for contribution" and has no labels; `ai-contribution-policy.md` says to pick "help wanted"/"first timers only" issues.
- D2: no maintainer-agreed design.
- D3: the API leak is outside the literal issue.
- D4: NewSession step 6 refers to a "permitted editing area" that is no longer defined.
- D5: the skill's 3-round cap vs this log's 15 exchanges; the `documentation.md` log entry is deferred.

**Questions for the user** (my recommendations in brackets):
1. Also fix the public API? [Yes, as a follow-up step after the client fix passes review.]
2. If yes, detect exams by `challengeType` 17? [Yes.]
3. Remove the dead modal wiring? [Yes.]
4. What should the row say? [Reuse "Passed".]
5. Should the owner's own timeline show results too? [No; Settings keeps them.]
6. 15-exchange cap instead of 3 rounds? [Yes; escalate if a finding is disputed twice.]
7. Accept "could not run" for Playwright if no DB or servers are available? [Yes, with Vitest as the required proof.]

**Skills/agents:** used the `code-to-spec` outputs (specs 04 and 07), the `codebase-qa` method by hand (`git log -L`, `git show`, citations re-verified) and the `maker-checker` skill (this round 0). The Checker has not run yet.

**Status:** AWAITING USER APPROVAL. No implementation code has been written.

---

## Exchange 1: Maker implementation report (round 1)

**Date:** 2026-12-03. **Role:** Maker. **Approval:** the user approved the plan on 2026-12-03. Q3–Q7 as recommended. Q1/Q2 conditional: remove the API data only if the public cert page and the timeline were its only consumers.

**Task:** stop showing detailed C# exam results on the public certification page and the public profile timeline (issue #71470). **Branch:** `C#ExamResultsBug`.

### Changes
- `client/src/components/solution-display-widget/index.tsx:201-204,225,234-235`: new `ExamPassed` text (`t('learn.exam.passed')`, "Passed"). The `certification` context always uses it for `showExamResults`; the other map uses `ShowExamResults` only when `displayContext === 'settings'`, otherwise `ExamPassed`.
- `client/src/utils/solution-display-type.ts:23-26`: `'showExamResults'` is also returned when `challengeType === challengeTypes.exam`, because the public API no longer sends `examResults`.
- `client/src/client-only-routes/show-project-links.tsx`: removed `ExamResultsModal` import, `showExamResults` handler, prop, `examResults` const and the modal element.
- `client/src/components/profile/components/time-line.tsx`: removed `ExamResultsModal` import, `viewExamResults`, the prop and the modal element.
- `api/src/routes/public/user.ts:161-163`: `'completedExams'` added to the `omit` list. `:191-195` removes `examResults` from each public completed challenge (`omit(challenge, 'examResults')`).
- `api/src/schemas/users/get-public-profile.ts`: removed `examResults` from completed challenges and the `completedExams` array, plus the unused import.

### Decision on Q1/Q2 (API): removed
The only path from `/users/get-public-profile` into the app is `ajax.ts:182-186` → `fetch-user-saga.js:45-53` → `state.user.otherUser` (`redux/index.js:221-229`). That state is read only via `createUserByNameSelector` (`selectors.js:116-123`) by the cert page (`show-certification.tsx:96`) and the profile page (`show-profile-or-four-oh-four.tsx:33-36`). Within those pages, only `show-project-links.tsx` and `time-line.tsx` read `examResults`, and both were changed. `completedExams` has no client consumer. Settings and the exam page use `/user/get-session-user` (unchanged). Full trace is in MakerChecker.md section 12.

### Tests added/changed
- `client/src/components/solution-display-widget/solution-display-widget.test.tsx`:
  - `certification`/`timeline` contexts show `learn.exam.passed` and no button, with or without `examResults`.
  - `settings` still shows the "View Results for" button and calls `showExamResults`.
- `client/src/utils/solution-display-type.test.ts` (+ `__fixtures__/completed-challenges.ts`): an exam with and without results returns `'showExamResults'`.
- `client/src/client-only-routes/show-project-links.test.tsx`: the C# cert row shows "Passed", has no button and no "Correct answers", with and without `examResults`. Removed the now-unneeded `exam-results-modal` mock.
- `client/src/components/profile/components/time-line.test.tsx`: an exam row shows "Passed" and no results button.
- `api/src/routes/public/user.test.ts`: the test user now has a `completedExams` entry; the expected public profile has no `completedExams` and no `examResults` (`toStrictEqual`).
- `e2e/certification.spec.ts`: the C# cert page shows "Passed" and no buttons in `project-links`, signed in (own page) and logged out (another certified user).
- `e2e/profile.spec.ts`: the logged-out public profile response contains the exam id but no `examResults` or `completedExams`.

### Verification
| Command | Result |
|---|---|
| `pnpm exec vitest run` (client, targeted 4 files + SolutionViewer + settings) | pass, 11 files / 50 tests |
| Same 4 client test files with the 4 implementation files stashed | fail, 10 tests (all new ones; the 2 old show-project-links tests also fail because the old code imports the modal, which the test no longer mocks) |
| `pnpm exec vitest run` (client, full suite) | pass, 151 files / 1193 tests |
| `pnpm exec vitest run src/routes/public/user.test.ts src/routes/protected/user.test.ts src/utils/normalize.test.ts` (api, local MongoDB) | pass, 3 files / 140 tests + 1 todo |
| `src/routes/public/user.test.ts` with the API implementation stashed | fail: "returns 200 status code with public user object" |
| `pnpm exec vitest run` (api, full suite, in parallel) | fail in about 17 files (server, db/extensions, protected/*, public/auth, public/certificate, exam-environment, ...). These look environmental (parallel files sharing the local DB while the dev servers were running): the same files pass when run alone. Re-runs: `get-challenges`, `public/certificate`, `server` → 3 files / 30 tests pass; with `--no-file-parallelism`, `protected/certificate`, `protected/challenge`, `protected/settings`, `public/auth`, `db/extensions`, `apps/classroom`, `helpers/challenge-helpers` → 7 files / 257 tests pass. I did not re-run the full suite on unchanged code to confirm the failures are pre-existing. |
| `pnpm lint` in api, client, e2e | pass (exit 0) |
| `pnpm type-check` in api and client | pass (exit 0) |
| `pnpm exec prettier --check` on all 14 changed files | pass |
| `pnpm exec playwright test certification.spec.ts profile.spec.ts --project=chromium` | could not run: `browserType.launch: Executable doesn't exist at /home/node/.cache/ms-playwright/chromium_headless_shell-1255/...` (browsers not installed; I did not install them) |
| Manual `curl` of the running dev API | inconclusive: the user's already-running `tsx watch` API still returned `examResults`, so it had not reloaded the change. I did not restart the user's servers. |

### Suggested commit title
`fix(client,api): hide exam results on public certification and profile pages`. The scope list allows one scope; `fix(api): ...` or `fix(client): ...` would also match the repo's convention. The user decides.

### Skills/agents used
- `maker-checker` skill: round 1 of the loop. Followed `.claude/agents/maker.md`: minimal change, co-located Vitest tests, tests shown to fail before the fix, Playwright specs, no commits or comments.
- `codebase-qa` method by hand: traced every consumer of the public-profile data with file:line citations before deciding Q1/Q2.
- `code-to-spec` outputs: spec 04 R5 (client-only routes) and spec 07 R7 (public profile routes) guided where to look. Spec 07 does not mention the public profile's privacy filtering; it should be updated after review.

### Known limitations / open questions
- Other freeCodeCamp clients outside this repo might read `examResults` from the public profile (the route blocks curl/python user agents but is otherwise open). No in-repo consumer exists.
- The owner's own cert page and timeline still receive `examResults` from the session API, but the UI no longer shows them there. Only Settings shows the details.
- The timeline e2e check for the "Passed" row was not added because the certified seed user's exam is many timeline pages deep (15 rows per page). The API-level e2e check and the Vitest timeline test cover it.
- `.github/projectDescription/documentation.md` was not updated (outside the files allowed this round).

**Status:** implementation round 1 complete; reviewed in Exchange 2. Nothing committed.

---

## Exchange 2: Checker review (round 1)

**Date:** 2026-12-03. **Role:** Checker. **Verdict:** APPROVE. Findings: 0 blockers, 0 majors, 1 minor.

**Context:** the VS Code window disconnected during the first Checker attempt, because the VM ran out of memory and CPU. The orphaned session was stopped with the user's approval, and this review was a fresh run. The dev servers were stopped first.

### Findings
| ID | Severity | Location | Problem | Suggested direction |
|---|---|---|---|---|
| C1 | minor | Maker report, suggested commit title | The suggested `fix(api): ...` scope doesn't match the change: the user-visible fix is client-side (`solution-display-widget/index.tsx:201-235`, `show-project-links.tsx`, `time-line.tsx`). | Use `fix(client): hide exam results on public certification and profile pages`, or name both areas in the commit body. |

### Verification re-run by the Checker
| Command | Result |
|---|---|
| `git status` / `git diff --stat` | 14 modified files, matching the Maker's list |
| client Vitest, 4 changed test files + `src/components/settings` | pass: 9 files, 41 tests |
| client Vitest, full suite | pass: 151 files, 1193 tests |
| api `vitest run --no-file-parallelism`, full suite (local MongoDB) | pass: 57 files, 1201 tests, 5 todo. The ~17 parallel-run failures in Exchange 1 were caused by the environment, not by the change. |
| `pnpm lint` in api, client, e2e | exit 0 |
| `pnpm type-check` in api, client | exit 0 |
| `prettier --check` on changed files | pass |
| Playwright `certification.spec.ts`, `profile.spec.ts` | could not run (browsers not installed). Specs checked by reading: the `certified` seed contains the exam data they assert on (`tools/scripts/seed/user-data.js:11095`, `:76871`). |
| Fail-before-fix | checked by reading the old code in the diff, not by stashing (read-only). Each new test would fail on the old code. |

**Q1/Q2 consumer trace:** re-checked independently. `/users/get-public-profile` → `otherUser` → `createUserByNameSelector` is used only by the cert page and the profile page. Nothing in `client/src` reads `completedExams`. Removing the data from the API is justified.

**Requirement coverage:** AC1–AC6 all met. AC6 is met apart from Playwright, which could not run.

**Status:** APPROVED in 1 round (2 exchanges of the 15 allowed). C1 is about the commit message only, so no Maker round 2 is needed. Nothing committed: the user reviews the diff and makes the commit.
