---
name: code-to-spec
description: Turn a codebase, or one subsystem of it, into a verified Markdown spec/overview with file:line citations. Use when the user asks for a spec, an overview, an architecture summary, "explain this package", or "write up how X is organized". Works in stages, so it can also feed test or quiz generation.
argument-hint: "[path or subsystem name, or 'all' for a staged whole-repo overview]"
---

# Code to Spec

Produce a Markdown spec that someone new to the code can trust. Every claim must be traceable to the code, and every claim must be checked before the file is saved.

## Inputs

- `$ARGUMENTS`: a path (`api/src/plugins`), a subsystem name ("curriculum build") or `all`.
- If it is empty, ask which part of the repo to cover. Offer the top-level packages as choices.

## Where output goes

- Write to `.github/projectDescription/specs/NN-<kebab-name>.md`. `NN` is the next free two-digit number in that folder.
- For `all`, write one file per subsystem, then an index file `specs/00-overview.md`.
- Never overwrite an existing spec without first reading it and saying what changes.

## Procedure

### 1. Scope (stage 0)

- Read the package manifest(s) for the target (`package.json`, `pnpm-workspace.yaml`, `turbo.json` or their equivalents) and list its directory tree two levels deep.
- For `all`, propose a list of stages, one per subsystem: about 5–10 stages, each small enough to read properly. Confirm the list with the user only if the repo has more than 10 obvious candidates.
- Work through the stages **one at a time**. Do not read the whole repo up front; context is limited and staged reading gives better specs.

### 2. Read for each stage

- Start at the entry points: `index`, `app`, `main` and `server` files, config files, and route registration. Follow imports outward until you can explain what the subsystem does, how it is used, and what it depends on.
- Prefer `Grep` for "who calls this" and "where is this defined" over reading whole directories.
- Count things instead of estimating them when the count matters. Use `git ls-files <dir> | wc -l` and `grep -c` (e.g. the number of models in a schema).

### 3. Write the spec

Use this template exactly:

```markdown
# Spec NN: <Subsystem name>

**Source:** `<the 3-8 most important files/dirs>`

## Purpose
<2-3 sentences: what this subsystem is for and who or what uses it.>

## Requirements
- R1. <one checkable fact, with a citation: `path/to/file.ts:42`>
- R2. ...

## Interfaces
<Inputs and outputs: functions, endpoints, files read or written, events. Cite each one.>

## Dependencies
<What this subsystem depends on, and what depends on it.>

## Open questions
<Things you could not confirm from the code. Leave none out to make the spec look complete.>
```

Rules for requirements:
- One fact per bullet.
- Each must be **checkable**: a reader could open the cited file and confirm it.
- Use exact identifiers (function names, routes, env vars, file names) rather than paraphrasing them.
- Do not describe behavior that you only inferred from names. If you inferred it, put it under Open questions.

### 4. Verify (required)

Before saving, re-open the cited file for **each** requirement and confirm the claim matches what the code does. Do this especially for:
- Routes and endpoints: the client and the server may use different paths (e.g. an `/encoded/` prefix).
- "X decides Y" claims: find the line that actually makes the decision. It is often in a different file than its name suggests.
- Numbers and counts.

Fix or delete anything that fails. Record each correction in a `## Verification log` section at the end of the spec, as `- Claimed …; actually … (file:line)`. These corrections are useful evidence of how reliable the spec process is.

### 5. Report

Tell the user:
- the file(s) written,
- the number of requirements,
- the number of corrections made during verification,
- and any open questions.

Do not paste the whole spec into chat.

If the user keeps a progress log (e.g. `.github/projectDescription/documentation.md`), add a dated entry under "Completed Steps".
