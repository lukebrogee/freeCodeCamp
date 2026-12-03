# Spec 04: Client Page Generation and Templates

**Source:** `client/gatsby-node.ts`, `client/utils/gatsby/challenge-page-creator.js`, `tools/client-plugins/gatsby-source-challenges/`, `client/src/templates/Challenges/`

## Requirements
- R1. The client is a **Gatsby** static site (React, TypeScript, Tailwind).
- R2. `gatsby-source-challenges` calls the curriculum build and creates one GraphQL node per challenge (`create-challenge-nodes.js`). In development it watches the files with **chokidar** for hot reload.
- R3. `client/gatsby-node.ts#createPages` queries `allSuperBlockStructure` and creates the superblock intro pages. Challenge pages are created by the `gatsby-source-challenges` plugin's own `gatsby-node.js` (`createPagesStatefully` → `createChallengePages` from `challenge-page-creator.js`), not by `client/gatsby-node.ts`.
- R3a. `challengeType: 7` (certification) becomes a `CertificateNode`, not a `ChallengeNode`, so it never gets a challenge page.
- R4. **Template selection:** `getTemplateComponent(challengeType)` returns `views[viewTypes[challengeType]]`. Template folders: `classic` (Monaco multi-file editor), `quiz`, `fill-in-the-blank`, `projects` (frontend/backend URL submission), `exam`, `exam-download`, `ms-trophy`, `codeally`, `freecodecamp-os` and `generic`.
- R5. Pages that need the logged-in user (settings, profile, certification view, daily challenge) are **client-only routes** in `client/src/client-only-routes/`.
- R6. `gatsby-node.ts` warns in development, and fails in production, if the Algolia search or Stripe keys are missing.
- R7. Monaco is bundled with `monaco-editor-webpack-plugin` and kept out of SSR stages (`build-html`, `develop-html`) because it needs browser-only globals.
