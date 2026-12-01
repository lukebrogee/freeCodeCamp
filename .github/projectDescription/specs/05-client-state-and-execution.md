# Spec 05: Client State, Challenge Execution, and Completion

**Source:** `client/src/redux/`, `client/src/templates/Challenges/redux/`, `templates/Challenges/utils/`, `tools/client-plugins/browser-scripts/`

## Requirements
- R1. Global state uses **Redux**, with side effects split between **redux-saga** (e.g. `execute-challenge-saga.js`, `fetch-user-saga.js`) and **redux-observable epics** (e.g. `completion-epic.js`, `code-storage-epic.js`, `failed-updates-epic.js`).
- R2. **Running tests.** When the learner checks their code, `execute-challenge-saga.js`:
  1. Builds the code with `utils/build.ts`.
  2. Runs it in a sandbox: an iframe (`utils/frame.ts`) for HTML/JS, or a **web worker** for Python (Pyodide, `python-worker.ts`), TypeScript or SASS (from `browser-scripts`).
  3. Evaluates each hint's assertion and reports pass or fail per hint.
- R3. On success the client plays a tone, fires confetti, sends analytics and opens the completion modal.
- R4. **Saving code:**
  - Locally: `code-storage-epic.js` saves the editor contents in browser storage, keyed by challenge id.
  - Server: signed-in users' code can be saved through `/encoded/save-challenge`.
- R5. **Submission:** `completion-epic.js` picks the endpoint from the challenge type:
  - Modern challenges POST to `/encoded/modern-challenge-completed`. When `saveSubmissionToDB` is set, the files are included (encoded).
  - Projects POST to `/project-completed`.
  - Backend challenges POST to `/backend-challenge-completed`.
  - Exams POST to `/exam-challenge-completed`.
  - MS Trophy POSTs to `/ms-trophy-challenge-completed`.
  - Daily challenges POST to `/daily-coding-challenge-completed`.
- R6. Failed submissions (e.g. offline) are queued and retried by `failed-updates-epic.js`.
