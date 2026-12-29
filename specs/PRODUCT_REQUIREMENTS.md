# Product Requirements

ID: WC-PRD-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: all MVP FRs | ADRs: ADR-001, ADR-002 | Tasks: P00–P18
Change: initial product specification.

## Problem and audience

People without 3D or apparel design skills need a clear way to explore a garment design, understand edits before committing them, and keep a reusable result. Primary persona: a casual creator using a browser on a phone or laptop. Secondary persona: a learner inspecting the architecture and extending the application. Authentication is needed for owned designs after backend integration; anonymous local design must work during frontend-first development.

## Value and outcomes

The product joins immediate manual feedback with controlled AI suggestions. A successful MVP lets a first-time user load the T-shirt, edit each available region, add a print or pattern, preview AI changes, save/reopen, and export a reconstructable package. The learning outcome is an explainable React/Three.js/FastAPI/AI system with tested contracts and explicit architectural decisions.

## Journeys and scope

1. Open studio, load T-shirt, inspect front/back and camera controls, edit color/material, and undo/redo.
2. Upload an image, place and transform a localized print; choose or generate a repeating pattern independently.
3. Describe a change to AI, review the proposal, accept or reject it without losing unrelated properties.
4. Save locally, reopen, rename/duplicate/delete, and export PNG/JSON/ZIP.
5. After integration, register/login and access only designs owned by the account.

The MVP and exclusions are defined in `../SPEC.md` Section 3. Future opportunities include other garments, storage providers, and commerce; none is committed. Assumptions requiring validation: a licensed GLB supports separate body/collar/sleeves, UV mapping supports patterns, browser storage is adequate for local drafts, and approved Figma frames cover all critical states. Success is demonstrated by passing the critical journeys in `TESTING_SPEC.md`, accepted P09 and P18 gates, WCAG review, and human validation; commercial adoption metrics are not an MVP requirement.
