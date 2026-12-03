# Maker-Checker instructions: issue #71470 "Don't show C# exam results on cert page"

**Branch:** `C#ExamResultsBug`
**Round:** 0 (planning only)
**Session rules followed:** `.github/projectDescription/NewSession.md`, **updated version of 2026-12-03** (Required New-Session Workflow + Approval Rule only).

> **Status: CHECKER APPROVED 2026-12-03 (round 1, Exchange 2). Ready for the user's review and commit.**
> User answers: Q3–Q7 as recommended. Q1/Q2: remove exam data from the public API only if the public cert page and the timeline were its only consumers. They were (see section 12), so the API part was done.

---

## 1. Task restatement and approach

**Issue #71470** (refs a comment on #71400): the public certification page
`/certification/<username>/foundational-c-sharp-with-microsoft` shows a **View** button in the exam row. Clicking it opens a modal with the exam's number of questions, correct answers, percent correct and time taken. The same button and modal appear on the user's **public profile timeline**. Expected: no detailed results in public places; the cert page should "just say that they passed the exam".

**Current understanding.** One shared widget decides what each row shows. `getSolutionDisplayType` returns `'showExamResults'` for any completed challenge that has `examResults`, and `SolutionDisplayWidget` maps that to the same **View** button in all three contexts (`certification`, `timeline`, `settings`). The cert page and the timeline then open `ExamResultsModal`. The data reaches the browser through the public API `GET /users/get-public-profile`, which returns `examResults` on each completed challenge and also the full `completedExams` array (every attempt, including failed ones).

**Approach under consideration (client part).** Change only the `certification` and `timeline` contexts of `SolutionDisplayWidget`. For `'showExamResults'` they render a plain "Passed" label instead of the View button. Then remove the now-unused exam-results modal wiring from the cert page and the timeline. The `settings` context (the owner's private Settings > Certifications list) keeps its View button and modal. This reuses the existing widget, the existing text-only pattern (`NoSolutionToDisplay`) and an existing translation string. No new component or i18n key is needed.

**Open design point (API part).** A UI-only fix still exposes the results to anyone who calls the public API. Whether to also strip `examResults` / `completedExams` from the public profile response is a separate decision for the user (Q1).

## 2. Acceptance criteria (proposed, refined from the draft)

- **AC1. Certification page.** On `/certification/<user>/foundational-c-sharp-with-microsoft`, the exam row shows a "Passed" label. It shows no View button, and nothing on the page reveals the number of questions, correct answers, percent or time.
- **AC2. Timeline.** On the profile timeline (`/<user>`), the C# exam row shows the same "Passed" label instead of a View button, and no exam-results modal can be opened from it.
- **AC3. Owner's private view unchanged.** Settings > Certifications (`displayContext='settings'`) still shows the View button and the results modal. The exam page itself (`templates/Challenges/exam/components/exam-results.tsx`) is untouched.
- **AC4. Public API (depends on Q1).** If approved, `GET /users/get-public-profile` no longer returns `examResults` on completed challenges and no longer returns `completedExams`. `GET /user/get-session-user` (owner only) still does.
- **AC5. Other rows unchanged.** Project rows (code, links, previews), MS trophy rows and `examDownload` rows render exactly as before in all contexts.
- **AC6. Tests.** Each behavior change has a test that fails before the fix and passes after it: Vitest next to the code and Playwright in `e2e/`. Existing tests, lint and Prettier pass.

## 3. Relevant code path (file:line, verified 2026-12-03)

**Display decision (client)**
1. `client/src/utils/solution-display-type.ts:21-23`: `examDownload` returns `'noSolutionToDisplay'`; otherwise any challenge with `examResults` returns `'showExamResults'`.
2. `client/src/components/solution-display-widget/index.tsx:16`: `displayContext: 'timeline' | 'settings' | 'certification'`.
3. `client/src/components/solution-display-widget/index.tsx:184-191`: the `ShowExamResults` View button, with the sr-only text `settings.labels.results-for`.
4. `client/src/components/solution-display-widget/index.tsx:197-199`: `NoSolutionToDisplay`, an existing text-only (no button) display. This is the pattern to copy.
5. `client/src/components/solution-display-widget/index.tsx:214-235`: the context maps. Both `certification` (`:221`) and timeline/settings (`:230`) map `showExamResults` to the button.

**Certification page (public)**
6. `client/src/client-only-routes/show-certification.tsx:582` renders `<ShowProjectLinks ... user={user} />`. `user` comes from `fetchProfileForUser`, so it is the public-profile payload.
7. `client/src/client-only-routes/show-project-links.tsx:88-95` (`showExamResults` sets state and calls `openModal('examResults')`), `:104` (passes it to the widget), `:162` (`examResults` from state), `:216` (`<ExamResultsModal>`).

**Timeline (public profile)**
8. `client/src/components/profile/profile.tsx:175-178` renders `<Timeline>` for every viewer (the owner too; `isPrivate` only hides it from others).
9. `client/src/components/profile/components/time-line.tsx:89-95` (`viewExamResults`), `:126` (passes it to the widget), `:246-249` (`<ExamResultsModal>`).

**Owner-only view (keep)**
10. `client/src/components/settings/certification.tsx:214-224` and `:356`: the settings list uses `showExamResults` and `ExamResultsModal`.
11. `client/src/components/SolutionViewer/exam-results-modal.tsx:43-80`: the modal that renders the four detail rows.

**Data source (API)**
12. `client/src/utils/ajax.ts:186`: the client calls `/users/get-public-profile?username=...`. `client/src/redux/fetch-user-saga.js:45-53` (`fetchOtherUser`) calls it.
13. `api/src/routes/public/user.ts:148-162`: `publicUser = omit(rest, [...])`. The omit list does **not** include `completedExams`, so it is returned in full (`:199`).
14. `api/src/routes/public/user.ts:78-84` (`replacePrivateData`): `completedChallenges` are returned as-is when `showTimeLine` is on. `:189` runs `normalizeChallenges`, which keeps `examResults` (`api/src/utils/normalize.ts:172` type, `:181-203` logic).
15. `api/src/schemas/users/get-public-profile.ts:39` (`examResults: Type.Optional(examResults)` on completed challenges) and `:42-49` (`completedExams` with required `examResults`).
16. `api/src/routes/protected/challenge.ts:811-812`: "Always push to completedExams[] to keep a record of all exams taken", so failed attempts are in `completedExams` too. `:822` only passed results go into `completedChallenges`.
17. `api/src/routes/public/user.test.ts:186-196`: the existing test expects `examResults` and `completedExams` in the public profile.

**Seed / repro data:** `tools/scripts/seed/user-data.js:11094-11106` (also at `:76873`) (challenge `647e22d18acb466c97ccbef8`, `challengeType: 17`, 70/80, 87.5%, 2195 s).

## 4. Why it is this way (history, via the `codebase-qa` method)

| Commit | Date | Subject | Relevance |
|---|---|---|---|
| `97f33a9d9c` | 2023-08-14 | fix(client): exam solution widget (#51195) | Added `ExamResultsModal`, the `showExamResults` display type and the wiring in `show-project-links.tsx`, `time-line.tsx` and `settings/certification.tsx` in one commit (11 files). All three contexts got the same button; there was no sign of a public/private distinction. (`git log -L` on `solution-display-type.ts:21-23`, `time-line.tsx:89-95`, `show-project-links.tsx:88-95`) |
| `ac09cc2df9` | 2023-12-20 | refactor(client): replace Bootstrap button in modals and solution widget (#52378) | Only restyled the button. |
| `a8f7e15dc2` | 2024-06-10 | feat(api): api/users/get-public-profile (#54729) | New API added `completedExams` to the public schema. |
| `4547b8d1f9` | 2024-07-11 | fix(api): return examResults in user's challenges (#55451) | Added `examResults` to both the public-profile and session-user schemas, for parity with the old API that the client relied on. |
| `b08675537e` | 2026-06-23 | test: move exam results modal coverage to client (#68140) | Current modal unit tests (`exam-results-modal.test.tsx`). |

Conclusion: the public display was not a deliberate privacy choice. The widget was built once and reused for all contexts. The API kept the field so the existing client UI would keep working.

## 5. Proposed plan (numbered steps for round 1)

1. **Widget** (`client/src/components/solution-display-widget/index.tsx`): add an `ExamPassed` element next to `NoSolutionToDisplay`, rendering `t('learn.exam.passed')` ("Passed", an existing key at `client/i18n/locales/english/translations.json:757`). In the `certification` map (`:221`), map `showExamResults` to `ExamPassed`. In the non-certification map, use `ExamPassed` when `displayContext === 'timeline'` and keep `ShowExamResults` for `'settings'`. Keep the change as small as possible: no rename, and `solution-display-type.ts` unchanged.
2. **Cert page** (`client/src/client-only-routes/show-project-links.tsx`): remove the now-dead `showExamResults` handler (`:88-95`), the prop (`:104`), the `examResults` const (`:162`), `<ExamResultsModal>` (`:216`) and its import (`:18`). Keep `openModal`, which `showProjectPreview` still uses. *(Depends on Q3.)*
3. **Timeline** (`client/src/components/profile/components/time-line.tsx`): remove `viewExamResults` (`:89-95`), the prop (`:126`), `<ExamResultsModal>` (`:246-249`) and its import (`:20`). *(Depends on Q3.)*
4. **API (only if Q1 = yes):** in `api/src/routes/public/user.ts`, add `'completedExams'` to the `omit` list (`:148-162`) and strip `examResults` from each public completed challenge (e.g. map in `replacePrivateData` or right after `normalizeChallenges` at `:189`). Update `api/src/schemas/users/get-public-profile.ts` to remove `examResults` (`:39`) and `completedExams` (`:42-49`). Leave `get-session-user.ts` alone. If `examResults` is removed, check that the client's `getSolutionDisplayType` still has some way to tell the exam row apart. It does: `challengeType` 17 is still present, but with no `examResults` the row would fall to `'none'` and show nothing in the cert context. So step 1 must then key on `challengeType === challengeTypes.exam` as well (see Q2).
5. **Tests** (section 7), then lint, Prettier and the type check.
6. Do not commit. Report with `git diff --stat` for the Checker.

## 6. Files to edit / add

| File | Change | Condition |
|---|---|---|
| `client/src/components/solution-display-widget/index.tsx` | `ExamPassed` display for `certification` and `timeline` | always |
| `client/src/components/solution-display-widget/solution-display-widget.test.tsx` | new cases | always |
| `client/src/client-only-routes/show-project-links.tsx` | remove modal wiring | Q3 = remove |
| `client/src/client-only-routes/show-project-links.test.tsx` | C# row shows "Passed", no View button | always |
| `client/src/components/profile/components/time-line.tsx` | remove modal wiring | Q3 = remove |
| `client/src/components/profile/components/time-line.test.tsx` | exam row shows "Passed" | always |
| `client/src/utils/solution-display-type.ts` (+ `.test.ts`, `__fixtures__/completed-challenges.ts`) | recognise an exam by `challengeType` when `examResults` is absent | only if Q1 = yes |
| `e2e/certification.spec.ts` | C# cert page: "Passed" visible, no View/results | always |
| `e2e/profile.spec.ts` | timeline exam row: "Passed", no results dialog | always |
| `api/src/routes/public/user.ts`, `api/src/schemas/users/get-public-profile.ts`, `api/src/routes/public/user.test.ts` | strip `examResults` / `completedExams` from public profile | only if Q1 = yes |

Not touched: translations (an existing key is reused), `curriculum/`, lockfiles, `settings/certification.tsx`, `exam-results-modal.tsx`, the exam page.

## 7. Tests to add and commands to run

**Vitest (should fail before the fix, pass after):**
- `solution-display-widget.test.tsx`: given a completed challenge with `examResults`, (a) `displayContext='certification'` renders "Passed" and no button; (b) `'timeline'` renders "Passed" and no button; (c) `'settings'` still renders the View button and calls `showExamResults` on click.
- `show-project-links.test.tsx`: for `Certification.FoundationalCSharp` with the exam challenge `647e22d18acb466c97ccbef8` in `completedChallenges`, the row shows "Passed" and no button named "View Results for …".
- `time-line.test.tsx`: an exam completion row shows "Passed" (with the test's i18n mock, the key text `learn.exam.passed`).
- If Q1 = yes: `api/src/routes/public/user.test.ts` asserts that the response has no `completedExams` and that no completed challenge has `examResults`. `solution-display-type.test.ts` gets an exam-without-results case.

**Playwright:**
- `e2e/certification.spec.ts` (certified preset): on the C# cert page, "Passed" is visible inside `[data-testid="project-links"]`, there is no `button` named /Results for/, and the texts "Correct answers"/"Percent correct" are absent.
- `e2e/profile.spec.ts`: the same check on the timeline row.

**Commands:**
```
pnpm -F=@freecodecamp/client test -- src/components/solution-display-widget src/client-only-routes/show-project-links.test.tsx src/components/profile/components/time-line.test.tsx src/utils/solution-display-type.test.ts
pnpm -F=@freecodecamp/client lint
pnpm -F=@freecodecamp/api test -- src/routes/public/user.test.ts      # only if Q1 = yes (needs MongoDB)
pnpm -F=@freecodecamp/api lint                                          # only if Q1 = yes
npx playwright test e2e/certification.spec.ts e2e/profile.spec.ts       # needs seeded DB + running client/API
npx prettier --check <changed files>
```
Manual check: `pnpm seed:certified-user`, then open http://localhost:8000/certification/certifieduser/foundational-c-sharp-with-microsoft and http://localhost:8000/certifieduser. If Q1 = yes, also check the API response in DevTools.

## 8. Discrepancies (request vs `.github/` guidance)

- **D1. Issue is not open for contribution.** Issue #71470 has the banner "This issue is not currently open for contribution" and no labels. `.github/projectDescription/ai-contribution-policy.md` ("Process constraints for the fix") says to pick a "help wanted" or "first timers only" issue. This is fine for a local class-project branch, but a PR upstream would likely be closed. Do not open one unless a maintainer opens the issue.
- **D2. No agreed design.** The issue's "It should just say that they passed the exam" is the only spec. Supravisor's proposed format image got no maintainer response, so the exact wording and layout are our choice (Q4).
- **D3. The issue's scope vs the API leak.** The issue asks for a UI change ("not to show results on certification or timeline"). The data stays public through `/users/get-public-profile`, including **failed** attempts in `completedExams`. Fixing the API is outside the literal issue but is arguably the real privacy fix (Q1). Under the updated NewSession.md this is a design decision, not a permissions conflict.
- **D4. NewSession.md step 6** refers to "the agent's permitted editing area", which the updated file no longer defines. I take it to mean the files the user approves in section 6.
- **D5. `maker-checker` skill vs this session.** The skill (`.claude/skills/maker-checker/SKILL.md`, "Decide" table) caps the loop at **3 rounds**. This session's log sets a limit of **15 exchanges**. I assume the session limit (15 exchanges ≈ 7 Maker/Checker round pairs) overrides the skill default. The user should confirm (Q6). The skill also says to log runs in `.github/projectDescription/documentation.md`; this round may only write the two Maker-Checker files, so that log entry is deferred.

## 9. Questions and decisions for the user

1. **Also strip exam results from the public API?** (`/users/get-public-profile`: `examResults` on completed challenges + the whole `completedExams` array.)
   *Recommendation:* **Yes, but as a separate follow-up step after the client fix is approved by the Checker**. Without it, results (including failed attempts) stay public. It is a larger change, though: API schema, API tests (need MongoDB), and the client must then detect exams by `challengeType`. If you'd rather keep this round small, do the client-only fix now and record the API leak as a known limitation.
2. **How should the client identify the exam row if `examResults` is removed?** *Recommendation:* add a `challengeType === challengeTypes.exam` (17) check in `getSolutionDisplayType`, returning `'showExamResults'` in both cases. Only needed if Q1 = yes.
3. **Remove the now-unused `ExamResultsModal` wiring from `show-project-links.tsx` and `time-line.tsx`?** *Recommendation:* **Yes.** It becomes dead code. The oxlint rules may flag unused handlers/imports, and the Checker will likely ask for it. `exam-results-modal.tsx` itself stays because Settings uses it.
4. **What exactly should the row say?** *Recommendation:* reuse the existing "Passed" string (`learn.exam.passed`), shown as plain text in the right-hand column where the View button was. This needs no new translation key. Alternative: a new key such as "Exam passed", which adds an i18n string.
5. **Should the owner viewing their own timeline still see results?** *Recommendation:* **No.** Show "Passed" on the timeline for every viewer (it is the public layout), and keep the detailed results only in Settings > Certifications, which is private. This keeps the timeline code simple.
6. **Loop limit.** Confirm that this session uses up to 15 logged exchanges instead of the skill's default 3 rounds, and that the human (you) still makes every commit. *Recommendation:* yes, keep the 15-exchange cap, but escalate to you if the same finding is disputed twice (the skill's rule).
7. **Playwright.** e2e needs a seeded DB and running servers. If they can't run in this environment, is it acceptable to add the specs and report "could not run" with the error? *Recommendation:* yes, with the Vitest tests as the required proof.

## 10. Skills/agents used

- **`code-to-spec` skill (used through its outputs):** read `specs/04-client-pages-and-templates.md` R5 (certification view and profile are client-only routes in `client/src/client-only-routes/`, confirmed at `show-certification.tsx:582`) and `specs/07-api-routes-data-certs.md` R7 (public routes serve profiles) and R4 (`user` holds `completedChallenges`). Neither spec covers exam results or the public-profile privacy filter (`replacePrivateData`). That gap should be added to spec 07 later; I did not edit the specs this round.
- **`codebase-qa` agent (method applied by hand; subagents can't spawn subagents):** grep → read → history → verify. I ran `git log -L` on `solution-display-type.ts:21-23`, `solution-display-widget/index.tsx:184-191`, `time-line.tsx:89-95`, `show-project-links.tsx:88-95`, `get-public-profile.ts:39` and `:42-49`, and `git show --stat` on `97f33a9d9c` and `4547b8d1f9` (section 4). I re-opened every cited line before writing it here, and checked both sides of the client/API boundary (`ajax.ts:186` ↔ `routes/public/user.ts:110`).
- **`maker-checker` skill:** this is round 0 of that loop. Acceptance criteria were written (skill step 0) and the branch is not `main` (`C#ExamResultsBug`). The Maker rules from `.claude/agents/maker.md` (minimal change, co-located tests, no commits/comments) shaped the plan. The Checker has not run yet.
- **Not used:** `checker` (it only runs after an implementation round).

## 11. Status

**CHECKER APPROVED 2026-12-03.** Implementation round 1 (Exchange 1) was approved by the Checker in Exchange 2, with one minor finding about the commit-message scope. Ready for the user's review and commit.
Round 0 created only `.github/projectDescription/MakerChecker.md` and `.github/projectDescription/MakerCheckerConversation.md`. The round 1 report is Exchange 1 in [MakerCheckerConversation.md](MakerCheckerConversation.md).

## 12. Round 1 decision on Q1/Q2 (public API)

User's rule: remove the backend data only if the cert page (and the timeline) are its only users; otherwise keep it.

Consumers traced:
- `/users/get-public-profile` is called only by `getUserProfile` (`client/src/utils/ajax.ts:182-186`) and that is called only by `fetchOtherUser` (`client/src/redux/fetch-user-saga.js:45-53`), which stores it as `state.user.otherUser` (`client/src/redux/index.js:221-229`).
- `otherUser` is only read through `createUserByNameSelector` (`client/src/redux/selectors.js:116-123`), and that is only used by `show-certification.tsx:96` (cert page, renders `ShowProjectLinks`) and `show-profile-or-four-oh-four.tsx:33-36` (profile page, renders `Timeline`).
- Within those pages, `examResults` was only read by `show-project-links.tsx` and `time-line.tsx` (both changed in this round). `completedExams` has no client consumer at all (`grep -rn completedExams client/src` finds nothing).
- Settings (`client/src/components/settings/certification.tsx:189,214-217`) and the exam page use the **session** user from `/user/get-session-user` (`api/src/schemas/user/get-session-user.ts:42,50`), which is unchanged. The owner's own cert/profile page also uses the session user (`selectors.js:121`).
- No other public API route returns exam data: `api/src/routes/public/certificate.ts` only reads `completedDate` from `completedChallenges`.

Decision: **removed** `examResults` and `completedExams` from the public profile response and schema. The client now recognises the exam row by `challengeType === challengeTypes.exam` (17).
