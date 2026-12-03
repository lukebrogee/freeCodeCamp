# Spec 07: API Routes, Data Model, and Certification

**Source:** `api/src/routes/`, `api/prisma/schema.prisma`, `api/src/utils/get-challenges.ts`

## Requirements
- R1. **Challenge routes** (`routes/protected/challenge.ts`): `/project-completed`, `/backend-challenge-completed`, `/modern-challenge-completed`, `/encoded/modern-challenge-completed`, `/daily-coding-challenge-completed`, `/save-challenge`, `/encoded/save-challenge`, `/ms-trophy-challenge-completed`, `/exam-challenge-completed`, `/submit-quiz-attempt` and `/coderoad-challenge-completed`.
- R2. Completing a challenge validates the id against the in-memory curriculum, then adds or updates an entry in `user.completedChallenges` (with `id`, `completedDate`, optional `files`, `solution` and `challengeType`).
- R3. **Data:** Prisma over **MongoDB**. The main schema has 13 models: `user`, `AccessToken`, `AuthToken`, `Donation`, `DonationClaim`, `SocratesUsage`, `UserToken`, `sessions`, `MsUsername`, `Exam`, `Survey`, `DailyCodingChallenges` and `DripCampaign`. Exam environment and exam creator have separate schemas.
- R4. `user` holds `completedChallenges`, `savedChallenges`, profile and privacy settings, and **one boolean flag per certification** (e.g. `isJavascriptCertV9`, `isInfosecCertV7`).
- R5. **Certification:** `PUT /certificate/verify`. The requirements are YAML files in `curriculum/challenges/english/certifications/*.yml` (`id`, `challengeType: 7` and `tests: [{id}]`). The build places them under a `certifications` pseudo-superblock. At route registration, `createCertLookup(challenges)` maps each `Certification` to its challenge through `certToIdMap` (`packages/shared/src/config/certification-settings.ts`), and the server fails at startup if a certification is missing. The route then:
  1. Looks up `certLookup[certSlug].tests`, the required challenge IDs.
  2. `hasCompletedTests()` checks that every one is in `user.completedChallenges`.
  3. If so, it sets the cert flag. For the Full-Stack certificate it also sends a congratulations email.
- R6. **Socrates** (`routes/protected/socrates.ts`) is an AI hint feature. Usage is tracked with the `SocratesUsage` model.
- R7. Public routes serve profiles, certificate pages, donations (Stripe, PayPal) and `/status`.

---

## Public profile and privacy filtering (added 2026-12-03 by `/code-to-spec api/src/routes/public`)

**Source:** `api/src/routes/public/user.ts`, `api/src/schemas/users/get-public-profile.ts`, `api/src/routes/public/index.ts`, `api/src/app.ts`, `api/src/utils/normalize.ts`, `client/src/utils/ajax.ts`

### Purpose
`GET /users/get-public-profile` is the endpoint behind every public profile (`/<username>`) and public certification page (`/certification/<username>/<cert>`) that a visitor who isn't the owner sees. It decides which parts of a user record anyone on the internet may see. It filters in three layers: a fixed omit list, the user's `profileUI` privacy toggles, and the response schema.

### Requirements
- R8. `userPublicGetRoutes` registers `GET /users/get-public-profile` and `GET /users/exists` (`api/src/routes/public/user.ts:104-110,232-233`). It is registered without auth or CSRF (`api/src/app.ts:254`; comment at `user.ts:96-98`).
- R9. Requests whose `User-Agent` contains `python`, `google-apps-script` or `curl` get a 400 with "This endpoint is no longer available outside of the freeCodeCamp ecosystem" (`user.ts:95,113-124`; test `api/src/routes/public/user.test.ts:327`).
- R10. The user is looked up with `prisma.user.findFirst({ where: { username } })`. All fields are loaded and the private ones are removed afterwards; a TODO says to select only the desired fields (`user.ts:134-138`). An unknown user returns 404 `{}` (`:140-144`).
- R11. **Layer 1, the omit list:** `splitUser` separates the nullable flag fields (`api/src/routes/helpers/user-utils.ts:57-61`). `omit` then drops `currentChallengeId`, `email`, `emailVerified`, `sendQuincyEmail`, `theme`, `acceptedPrivacyTerms`, `progressTimestamps`, `unsubscribeId`, `donationEmails`, `externalId`, `isBanned` and, since #71470, `completedExams` (`user.ts:148-164`).
- R12. **Locked profiles:** if `normalizeProfileUI(user.profileUI).isLocked`, only `{ isLocked: true, profileUI, username, usernameDisplay }` is returned (`user.ts:169-184`). A missing `profileUI` counts as locked (`api/src/utils/normalize.ts:125-131`; test `user.test.ts:381`).
- R13. **Layer 2, `replacePrivateData`** (`user.ts:61-93`) blanks each field whose `profileUI` toggle is off: `about`/`joinDate` (`showAbout`), `calendar` (`showHeatMap`), `isDonating` (`showDonation`), `location`, `name`, `points`, `portfolio` and `experience`. `completedChallenges` is `[]` unless `showTimeLine` is on. If `showCerts` is off, entries with `challengeType === challengeTypes.step` (7, certifications) are removed (`:78-84`; test `user.test.ts:570`).
- R14. **Exam results are private (#71470):** before `replacePrivateData`, each normalized completed challenge has `examResults` removed: `normalizeChallenges(...).map(challenge => omit(challenge, 'examResults'))` (`user.ts:191-195`). The public profile still shows that the exam (`challengeType` 17) was completed, but not the score.
- R15. **Layer 3, the response schema:** `getPublicProfile` is a `Type.Union` of the locked shape and the full shape (`api/src/schemas/users/get-public-profile.ts:13-19`). The full shape's `completedChallenges` items have `id`, `completedDate`, `solution`, `githubLink`, `challengeType`, `files` and `isManuallyApproved`, with no `examResults` (`:22-40`). The schema has no `completedExams` field.
- R16. **The owner's own data is a different endpoint:** the session-user schema still includes `examResults` on completed challenges and the full `completedExams` array (`api/src/schemas/user/get-session-user.ts:42,45-50`). Settings and the exam page read these.

### Interfaces
- **In:** `GET /users/get-public-profile?username=<name>` (`getPublicProfile.querystring`, `minLength: 1`, `get-public-profile.ts:5-7`).
- **Out:** `{ entities: { user: { [username]: User } }, result: username }` (`user.ts:218-227`), or 400/404 (`get-public-profile.ts:110-116`).
- **Caller:** `getUserProfile` in `client/src/utils/ajax.ts:182-186`. It is reached through `fetchOtherUser` and read through `createUserByNameSelector` (`client/src/redux/selectors.js:116-121`), which picks the session user when the viewer is the owner (`:121`).

### Dependencies
- **Uses:** Prisma `user` model; `normalize.ts` (`normalizeChallenges`, `normalizeProfileUI`, `normalizeFlags`, `removeNulls`); `progress.ts` (`getCalendar`, `getPoints`); `challengeTypes` from `@freecodecamp/shared`.
- **Used by:** the client's public cert page and profile page, and `e2e/profile.spec.ts`. No other route in `api/src/routes/public/` returns exam data: `certificate.ts` (`/certificate/showCert/:username/:certSlug`, `:30-31`) uses only `completedDate` from `completedChallenges` (`:233-256`).

### Open questions
- Does Fastify's response serializer already drop properties that aren't in the response schema, which would make the schema change in R15 enough on its own? The `ajv` option `removeAdditional: 'all'` at `api/src/app.ts:68` configures *validation*, not response serialization. I didn't confirm how `fast-json-stringify` handles unknown keys here, so the explicit `omit`s in R11 and R14 are what the spec relies on.
- `twitter`, `bluesky`, `website`, `githubProfile` and `linkedin` are returned whatever the privacy settings are; the code itself questions this (TODO at `user.ts:210-212`).
- The user-agent block (R9) is easy to get around with any browser-like UA, so it shouldn't be treated as access control.

### Verification log
- Naming trap, caught before writing: the `showCerts` filter compares against `challengeTypes.step`, which reads as "lesson steps". The value is 7, the certification type, and the test is named "omits certifications" (`packages/shared/src/config/challenge-types.ts:9`, `user.test.ts:570`). R13 states it with the number.
- Draft claim: "the `ajv` option `removeAdditional: 'all'` strips extra response fields." Actually it is the validator config (`app.ts:64-74`), not the serializer's, so the claim was moved to Open questions.
- Re-opened all 9 requirements (R8–R16) at their cited lines after the #71470 change. Line numbers match the current working tree.
