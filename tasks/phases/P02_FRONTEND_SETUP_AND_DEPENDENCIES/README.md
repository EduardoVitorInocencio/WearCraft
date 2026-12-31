# P02 — Frontend Setup & Dependencies

Status: IN_PROGRESS | Owner: Antigravity | Milestone: P02 proposed; GitHub milestone not verified

## Phase contract

- Objective: frontend setup & dependencies delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: initialize Vite, React, TypeScript, and dependencies; configure Tailwind CSS, Radix UI, and i18n foundation; configure lint, typecheck, test, and build tooling; validate scaffold and scoped agent instructions.
- Out of scope: later phases, other garments, product features, design tokens, components, rendering, and AI.
- Related specifications: `../../../specs/FRONTEND_SPEC.md`, `../../../specs/DESIGN_SYSTEM_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-PREF-001, FR-UX-001.
- Prerequisites and phase dependency: P01 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Antigravity.
- Required libraries: Vite, React, React DOM, TypeScript, Tailwind CSS, Radix UI primitives, i18next; Vitest, ESLint, Prettier after review. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for frontend setup & dependencies.
- Technical risk: toolchain incompatibility; Tailwind CSS v4 (`@tailwindcss/vite`) and `npm` are pinned by human approval before P02-T002 token mapping.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Fresh install, lint, typecheck, test and build complete with no product feature. Both locales render. Component examples match token variants.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P02-T001](P02-T001.md) | Initialize Vite, React, TypeScript, and dependencies | IN_PROGRESS | [P01-T004](../P01_API_CONTRACTS_AND_MOCK_ARCHITECTURE/P01-T004.md) | Antigravity | [#8](https://github.com/EduardoVitorInocencio/WearCraft/issues/8) |
| [P02-T002](P02-T002.md) | Configure Tailwind CSS, Radix UI, and i18n foundation | TODO | [P02-T001](P02-T001.md) | Antigravity | [#76](https://github.com/EduardoVitorInocencio/WearCraft/issues/76) |
| [P02-T003](P02-T003.md) | Configure lint, typecheck, test, and build tooling | TODO | [P02-T001](P02-T001.md) | Antigravity | [#77](https://github.com/EduardoVitorInocencio/WearCraft/issues/77) |
| [P02-T004](P02-T004.md) | Validate scaffold and scoped agent instructions | TODO | [P02-T003](P02-T003.md) | Antigravity | [#78](https://github.com/EduardoVitorInocencio/WearCraft/issues/78) |
