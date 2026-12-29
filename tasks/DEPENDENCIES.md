# Backlog Dependencies

Status: IN_REVIEW | Updated: 2026-12-29

P00 approval gates P01. P01 contracts precede frontend work. P02–P09 complete and receive human acceptance before P10 backend implementation. P14–P16 depend on real backend capabilities; P17 integrates both sides, and P18 validates the release candidate. Within each phase, task N depends on task N−1 unless its file states an additional dependency. No cycle exists in this ordering.

```mermaid
flowchart LR
  P00 --> P01 --> P02 --> P03 --> P04 --> P05 --> P06 --> P07 --> P08 --> P09
  P09 -->|human approval| P10 --> P11 --> P12 --> P13 --> P14 --> P15 --> P16 --> P17 --> P18
```

Critical blockers: P00-T002 needs reference/license and ADR decisions; P01-T001 requires P00 approval; P04-T001 needs a licensed T-shirt GLB with suitable UV/region mapping; P11-T001 needs an approved auth ADR; P17-T004 needs an approved anonymous-draft import policy. Other TODO tasks remain gated by earlier phase acceptance. P00-T001 and P00-T003 are already IN_REVIEW and must not be reset or duplicated. Independent review is possible for documentation, contracts and fixtures, but implementation remains one active task at a time. Proposed milestones P00–P18 are not asserted to exist on GitHub.
