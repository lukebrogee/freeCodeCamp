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
