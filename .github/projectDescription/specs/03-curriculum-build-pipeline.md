# Spec 03: Curriculum Build Pipeline

**Source:** `tools/challenge-parser/parser/index.js`, `curriculum/src/build-curriculum.ts`, `build-superblock.ts`, `build-certification.ts`

## Requirements
- R1. `tools/challenge-parser` parses one challenge file with a **unified/remark** processor. The chain, in order:
  1. remark-parse
  2. table/strikethrough
  3. remark-directive
  4. remark-frontmatter
  5. `addFrontmatter`
  6. `validateSections`
  7. `replaceImports`
  8. `addSeed`
  9. `addSolution`
  10. `addInteractiveElements`
  11. `restoreDirectives`
  12. `addFillInTheBlank`
  13. `addVideoQuestion`
  14. `addAssignment`
  15. `addScene`
  16. `addQuizzes`
  17. `addHooks`
  18. `addTests`
  19. `addText`
- R2. **Plugin naming convention:** a plugin that writes to `file.data` is named `add<Name>`.
- R3. `::import{component=... from=...}` / `::use{component=...}` directives let one challenge reuse Markdown subtrees from another file.
- R4. `buildCurriculum(lang, filters)` builds the data:
  1. It reads the structure (`parseCurriculumStructure`), from curriculum.json to superblocks to blocks.
  2. It validates that each block has a structure file.
  3. It parses every challenge in `challengeOrder`.
  4. It merges translations for non-English languages (`getTranslationEntry`).
- R5. The output is written to `curriculum/generated/curriculum.json`. This file is generated and **not committed**.
- R6. **Two consumers:**
  - The client gets the data through the Gatsby plugin `tools/client-plugins/gatsby-source-challenges`.
  - The API reads it with `fs` at startup (`api/src/utils/get-challenges.ts`). That file explains it uses fs because the JSON is too large for the VS Code language server.
- R7. `curriculum/src/challenge-auditor` and `packages/challenge-linter` check content quality, e.g. missing translations and linting of the Markdown.
