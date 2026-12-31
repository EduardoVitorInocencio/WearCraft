# P00 — Project Foundation & Specifications

Status: DONE | Owner: Codex and human developer | Milestone: P00 complete; human-approved foundation; P01 gated on P00 acceptance

## Phase contract

- Objective: establish reviewable specifications, reference evidence, architecture decisions and a consistent repository scaffold.
- Scope: existing P00 documentation, approved ADRs, task standards and agent guidance.
- Out of scope: frontend/backend feature implementation and remote code publication.
- Related specifications: `../../../SPEC.md`, `../../../specs/PRODUCT_REQUIREMENTS.md`, `../../../specs/FRONTEND_SPEC.md`, `../../../specs/BACKEND_SPEC.md`.
- Related requirements: project foundation and architecture prerequisites; no MVP feature is claimed implemented.
- Prerequisites: official repository and briefing. Dependencies: human review of unresolved choices.
- Technical deliverables: verified documentation package, resolved or explicitly blocked decisions, validated scaffold.
- Required libraries: none.
- Learning objective: practice evidence-based specification and decision governance.
- Risk: unverified GLB/license, unresolved Figma details, Tailwind version and draft-import policy.
- Sequence: T001 and T004 are DONE; T002 is resolved with human approval; T003 remains IN_REVIEW awaiting its own validation.
- Testing: document inventory, link/ID review and instruction mirror check.
- Phase acceptance and Definition of Done: evidence and human approval recorded; P01 remains gated until then.

## Task summary

| Task | Title | Status | Dependencies | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P00-T001](P00-T001.md) | Review master and detailed specifications | DONE | None | Codex | [#1](https://github.com/EduardoVitorInocencio/WearCraft/issues/1) |
| [P00-T002](P00-T002.md) | Resolve reference and architecture decisions | DONE | P00-T001; human review of assets and ADRs | Codex and human developer | [#2](https://github.com/EduardoVitorInocencio/WearCraft/issues/2) |
| [P00-T003](P00-T003.md) | Validate scaffold and scoped agent instructions | IN_REVIEW | [P00-T001](P00-T001.md) | Codex | [#3](https://github.com/EduardoVitorInocencio/WearCraft/issues/3) |
| [P00-T004](P00-T004.md) | Reconcile frontend planning and AI capability traceability | DONE | P00-T003 review evidence | Codex | [#95](https://github.com/EduardoVitorInocencio/WearCraft/issues/95) |
