# Backlog Dependencies

Status: IN_REVIEW | Updated: 2026-12-29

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

Critical blockers: P00-T002 needs reference/license and ADR decisions; P01-T001 requires P00 approval; P06-T001 needs a licensed T-shirt GLB with suitable UV/region mapping; P11-T001 needs an approved auth ADR; P17-T004 needs an approved anonymous-draft import policy. Other TODO tasks remain gated by earlier phase acceptance. P00-T001 and P00-T003 are already IN_REVIEW and must not be reset or duplicated. Independent review is possible for documentation, contracts and fixtures, but implementation remains one active task at a time. Proposed milestones P00–P18 are not asserted to exist on GitHub.
