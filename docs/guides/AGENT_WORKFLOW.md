# Agent Task Workflow

Status: IN_REVIEW | Updated: 2026-12-29

1. Read root `AGENTS.md` or its `GEMINI.md` mirror, `SPEC.md`, relevant detailed specs, the applicable scoped instruction file, roadmap, `tasks/phases/PXX_PHASE_NAME/README.md`, the active `PXX-TXXX.md` file, its related Issue, and relevant ADRs. Check branch and dependencies. Read other task files only when a dependency requires them.
2. Confirm task scope and acceptance evidence. Record missing design/assets/decisions as BLOCKED rather than guessing. P00 permits scaffolding and documentation only.
3. Implement one task in its authorized phase. Keep contracts, architecture boundaries, tests and traceability aligned. Proposed ADRs require human approval before relying on them for irreversible structure.
4. Run configured checks relevant to touched files, review the task acceptance criteria, update task and documentation, and report changed files, evidence and limitations.
5. Human validation is required before DONE or starting another task. No automatic remote issue creation, push, PR, publication, or issue closure.

Codex owns architecture/specification and backend assistance; Antigravity owns frontend implementation when authorized; OpenCode/Gemini follow the same scope; the human developer approves decisions and task completion. See `DEVELOPMENT_WORKFLOW.md` for branch conventions.
