---
name: context-journal
description: >-
  Maintain a structured `context/` folder inside the project repository to record
  working notes, refined plans, asset provenance, and AI reasoning/decision logs
  throughout development. Use whenever starting, planning, implementing, or
  verifying work in this repository.
---

# Context Journal Workflow

Every meaningful step in this repository should leave a clear, concise trace inside `context/` so both the user and future AI agents understand *what* was done and *why*.

## Folder Structure

Keep all notes and reasoning logs inside `<repo-root>/context/`:

- `context/README.md` — Index of all journal files and conventions.
- `context/00-initial-analysis.md` — Original requirements, user constraints, and early reasoning.
- `context/01-refined-plan.md` — Refined architecture, asset strategy, UX principles, and task breakdown.
- `context/02-assets-log.md` — Downloaded external assets, exact filenames, dimensions, file sizes, source URLs, and licenses.
- `context/03-implementation-log.md` — Build decisions, code structure, trade-offs, and AI reasoning during coding.
- `context/04-verification-log.md` — Checks performed, visual/runtime observations, bugs fixed, and final handoff notes.

Add numbered files (`05-...md`, etc.) chronologically for later iterations or tasks.

## Logging Rules

1. **Log reasoning, not just diffs**: Record *why* a choice was made (e.g., why downloaded photography + CSS motion was used instead of procedural Canvas 2D), alternatives rejected, and open risks.
2. **Timestamp entries**: Use `YYYY-MM-DD HH:mm` (local time) headings for new entries or append-only updates.
3. **Track external assets strictly**: Whenever downloading images, audio, or other materials from the internet, record the filename, source URL, creator/license if available, resolution, and byte size. Never use watermarked or unverified assets.
4. **No secrets or sensitive user data**: Keep entries focused on project engineering, design rationale, and public asset metadata.
5. **Update before finishing**: Every agent working on a task must update its corresponding log file in `context/` before reporting completion.
