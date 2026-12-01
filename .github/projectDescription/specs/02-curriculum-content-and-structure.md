# Spec 02: Curriculum Content Format and Structure

**Source:** `curriculum/challenges/english/blocks/`, `curriculum/structure/`, `packages/shared/src/config/challenge-types.ts`

## Hierarchy
Superblock (a course or certification) → Block (a module) → Challenge (a single lesson).

## Requirements
- R1. Each challenge is **one Markdown file** at `curriculum/challenges/english/blocks/<block-dashed-name>/<id>.md`. There are about 17,200 of them across about 1,130 blocks.
- R2. **Frontmatter fields:**
  - `id`: 24-hex ObjectId-style string.
  - `title`
  - `challengeType`: an integer.
  - `dashedName`: the URL slug.
  - `forumTopicId`: optional.
- R3. The body is split by section markers: `# --description--`, `# --instructions--`, `# --hints--`, `# --seed--` (with `## --seed-contents--`) and `# --solutions--`. Each **hint** is a prose sentence followed by a fenced JS block holding an assertion, e.g. `assert.deepEqual(myArray, [1,3,5,7,9])`.
- R4. **Ordering is kept apart from content:**
  - `curriculum/structure/curriculum.json` lists the superblocks.
  - `structure/superblocks/<name>.json` lists that superblock's `blocks` (101 files).
  - `structure/blocks/<name>.json` holds `challengeOrder: [{id, title}]`, `helpCategory` and `isUpcomingChange` (1,131 files).
- R5. `challengeType` is an enum in `packages/shared/src/config/challenge-types.ts`. Examples: `html=0`, `js=1`, `backend=2`, `quiz=8`, `python=20`, `fillInTheBlank=22`, `lab=25`, `review=31`. There are 34 values (0–33).
- R6. `viewTypes` in the same file maps each challengeType to a **view** (`classic`, `modern`, `quiz`, `generic`, `exam`, `fillInTheBlank`, ...). The view decides which client template renders the challenge.
- R7. **Translations** live in `curriculum/i18n-curriculum`, a git submodule synced through Crowdin. CI rejects i18n changes made directly in PRs.
- R8. Blocks marked `isUpcomingChange` are included only when the `SHOW_UPCOMING_CHANGES` env flag is set.
