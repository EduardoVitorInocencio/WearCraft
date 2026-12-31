# Backlog Dependencies

Status: APPROVED | Updated: 2026-12-31

P00 approval gates P01. P01 contracts precede frontend work. P02–P09 complete and receive human acceptance before P10 backend implementation. P14–P16 depend on real backend capabilities; P17 integrates both sides, and P18 validates the release candidate. Within each phase, task N depends on task N−1 unless its file states an additional dependency. No cycle exists in this ordering.

Mandatory dependency order for P01–P09:

UI Foundation → 3D Rendering → Manual Customization → Validated Design Actions → Mock AI Assistant → Frontend Validation.

Concretely:
- P01 (API Contracts) → P02 (Frontend Setup) → P03 (Design System & Component Playground) → P04 (Reusable UI & Domain Components) → P05 (Application Shell & Screen Composition) → P06 (3D Rendering Engine) → P07 (Garment Customization Engine & Design Actions) → P08 (Mock AI Assistant, Design Persistence & Export) → P09 (Frontend Integration & Quality).

P07 internal milestone order: P07-A (Colors and Garment Regions) → P07-B (Materials and PBR Properties) → P07-C (Textures) → P07-D (Image Upload and Decals) → P07-E (Surface Patterns) → P07-F (Design Action Executor and Capability Contracts) → P07-G (Undo, Redo, and Validation).

AI capability availability rule: no AI capability is available until its manual operation is implemented, action contract defined, validation rules implemented, rendering behavior working, tests pass, and human approval received.

```mermaid
flowchart LR
  P00 --> P01 --> P02 --> P03 --> P04 --> P05 --> P06 --> P07 --> P08 --> P09
  P09 -->|human approval| P10 --> P11 --> P12 --> P13 --> P14 --> P15 --> P16 --> P17 --> P18
```

Current completion and active blockers: **P00** (`P00-T001`–`P00-T004`), **P01** (`P01-T001`–`P01-T004`), **P02** (`P02-T001`–`P02-T004`, with `npm` and Tailwind CSS v4 pinned), and **P03** (`P03-T001`–`P03-T004`) are **DONE** after human validation. Active phase: **P04 — Reusable UI & Domain Components** (`P04-T001` is `IN_REVIEW` awaiting human validation; `P04-T002` awaits `P04-T001` approval). Remaining active blockers: `P06-T001` must validate the selected user-created GLB's runtime regions, UVs, anchors, and mobile performance; `P11-T001` requires authentication contract/threat review under ADR-012; `P17-T004` requires human approval of the anonymous-draft import policy before P17. Other TODO tasks remain gated by earlier phase acceptance. Independent review is possible for documentation, contracts and fixtures, but implementation remains one active task at a time. Proposed milestones P00–P18 are not asserted to exist on GitHub.
