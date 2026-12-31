# P18 — E2E Quality, Docker & Deployment

Status: TODO | Owner: Human developer with Codex and Antigravity | Milestone: P18 proposed; GitHub milestone not verified

## Phase contract

- Objective: e2e quality, docker & deployment delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: prepare local full-stack containers and volumes; establish ci quality gates; complete security, performance and ai evaluation; write release runbook and obtain final acceptance.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/DEPLOYMENT_SPEC.md`, `../../../specs/TESTING_SPEC.md`, `../../../specs/SECURITY_SPEC.md`; `../../../SPEC.md`.
- Related requirements: All MVP FRs and NFRs.
- Prerequisites and phase dependency: P17 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Human developer with Codex and Antigravity.
- Required libraries: Docker, Docker Compose, GitHub Actions when phase authorized. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for e2e quality, docker & deployment, including domain/application/infrastructure separation or AI workflow evaluation where relevant.
- Technical risk: operations and security gaps.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Clean machine startup and restart preserve owned data. CI fails on intentional lint/test/schema regression. Evidence report records baselines, failures and accepted limits. Human completes critical journeys and approves final phase.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P18-T001](P18-T001.md) | Prepare local full-stack containers and volumes | TODO | [P17-T004](../P17_FRONTEND_AND_BACKEND_INTEGRATION/P17-T004.md) | Human developer with Codex and Antigravity | [#72](https://github.com/EduardoVitorInocencio/WearCraft/issues/72) |
| [P18-T002](P18-T002.md) | Establish CI quality gates | TODO | [P18-T001](P18-T001.md) | Human developer with Codex and Antigravity | [#73](https://github.com/EduardoVitorInocencio/WearCraft/issues/73) |
| [P18-T003](P18-T003.md) | Complete security, performance and AI evaluation | TODO | [P18-T002](P18-T002.md) | Human developer with Codex and Antigravity | [#74](https://github.com/EduardoVitorInocencio/WearCraft/issues/74) |
| [P18-T004](P18-T004.md) | Write release runbook and obtain final acceptance | TODO | [P18-T003](P18-T003.md) | Human developer with Codex and Antigravity | [#75](https://github.com/EduardoVitorInocencio/WearCraft/issues/75) |
