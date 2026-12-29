# WearCraft AI or Rendering Pull Request

Use this template for tasks touching Three.js rendering, design actions, AI proposals, image generation or assets. Follow the root PR template's task and approval rules.

## Task and contract

- Task ID: PXX-TXXX
- GitHub Issue: #NUMBER
- Related requirements, specifications and ADRs:
- Source branch: `feature/pXX-phase-name` (one branch for the phase)
- Target branch: `dev`
- Local task file: `tasks/phases/PXX_PHASE_NAME/PXX-TXXX.md`

## Behavior and boundaries

Describe the design state before and after the change, including effects on unrelated color, material, pattern and print layers. State which work is deterministic domain logic and which depends on the renderer or AI provider.

## Validation

- [ ] Manual and AI changes use the validated action executor where applicable.
- [ ] Unsupported regions, stale proposals and rejection preserve committed design.
- [ ] Model/asset license and ownership requirements are met.
- [ ] Rendering was checked in a real browser when WebGL behavior changed.
- [ ] Resource disposal or image cleanup was checked when assets changed.
- [ ] Provider calls are mocked in normal tests; no secrets are present.
- [ ] Task acceptance checks, traceability and human review are complete.
- [ ] At least five small, meaningful Conventional Commits reference this task and Issue; no empty commits were used to reach the count.

Record test commands, manual browser scenarios, failures and limitations.

Refs: PXX-TXXX
Refs: #NUMBER
