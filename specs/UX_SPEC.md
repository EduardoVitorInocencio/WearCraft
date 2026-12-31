# UX and User Journeys

ID: WC-UX-001 | Version: 0.1.1 | Status: APPROVED | Updated: 2026-12-29
Related requirements: FR-STUDIO-001–002, FR-DESIGN-002, FR-AI-001–002, FR-UX-001 | ADRs: ADR-017 | Tasks: P02–P09
Change: initial read-only Figma inventory and interaction contract.

## Inspected Figma inventory

The official file has pages `Page 1`, `00 — References`, `01 — UX Flows`, `02 — Low-Fidelity Wireframes`, `03 — Design Guide & Components`, `04 — Medium-Fidelity | Desktop & Mobile`, `08 — Prototype Archive (previous version)`, and `09 — Developer Handoff`. Page 1 has four 1280-pixel frames for studio, My Designs, export, and preferences. UX Flows includes new design, contextual customization, AI, export, preferences, mobile studio, edit/save, cancel/exit, and gallery management. Wireframes cover editor, materials, colors, upload, prints/patterns, advanced material, camera/lighting, AI, designs, export, and preferences at 1280 and 390 pixels. Medium-fidelity sections include studio at 1440 and 390, tablet/desktop responsiveness, gallery interactive states, export for three form factors, preferences, camera controls, unsaved changes dialogs, and empty/return gallery states. The current studio sections contain named loading, upload error, AI preview/rejection/error, save error, front/back/side/perspective, zoom, and mobile partial/expanded-panel frames. Gallery sections also show tank-top and long-sleeve designs; those options are future references and cannot be functional MVP garment choices. A `Caimento` control appears in studio frames; its intended behavior must be clarified because physical fabric simulation is excluded. The page explicitly labeled `Prototype Archive (previous version)` is historical; it is not the approval source for current interactions. The file contains canonical components and supplied HTML sections, but their individual variants and all prototype edges have not yet been audited.

P00 follow-up inspection identified [desktop Caimento](https://www.figma.com/design/sVORBVqngWbcoMSmAMQgQO/WearCraft?node-id=15-2752) and [mobile Caimento](https://www.figma.com/design/sVORBVqngWbcoMSmAMQgQO/WearCraft?node-id=15-3000) frames with `Oversized` and `Slim` prototype actions. The current product contract has no fit-changing operation, garment geometry variant or physical simulation, so those actions remain a product decision and cannot be treated as MVP capabilities. [Mobile partial](https://www.figma.com/design/sVORBVqngWbcoMSmAMQgQO/WearCraft?node-id=18-9399) and [expanded](https://www.figma.com/design/sVORBVqngWbcoMSmAMQgQO/WearCraft?node-id=18-9400) panel frames are 390×844; their contextual inspector layers are 358×462 and 358×568 respectively. P03-T001 must verify final component measurements and variants before implementation.

## Interaction contract

| Surface | Entry and transition | Success / loading / empty / error | Close or cancel |
| --- | --- | --- | --- |
| Studio | New/open design enters viewport; tool dock selects one contextual inspector | Garment renders; loading and WebGL/asset errors are explicit | Back arrow exits; dirty state opens unsaved-changes dialog |
| Color/material | Dock opens panel; region and value selection updates preview | Selected value and affected region remain clear; unavailable region disabled | Dismiss panel without discarding committed edits |
| Print/pattern | Dock opens upload or pattern editor; upload/transform/removal updates preview | Preview and progress; empty asset state; validation and generation errors | Cancel pending upload/generation without attaching asset |
| Camera/light | Dedicated controls alter viewport only | Reset and front/back work without changing design data; unavailable action disabled | Contextual controls dismiss without resetting view |
| AI assistant | Lower action button opens conversation; send creates pending proposal | Interpretation/generation progress, preview, confirm/reject, recoverable failure | Dismiss panel keeps committed design; reject discards proposal |
| Save/My Designs | Save creates/updates; gallery opens cards and edit actions | Saved feedback; empty gallery guidance; storage errors | Delete requires confirmation; cancel leaves project intact |
| Export | Select PNG/JSON/ZIP and initiate download | Progress and success; missing asset/error shown per format | Cancel returns without changing design |
| Preferences/auth | Open preferences or login surface | Theme/locale update; mock session clearly identified in frontend phase | Close restores previous navigation state |

Mobile contextual panels use overlays or bottom sheets over the viewport, consistent heights within the same menu class, safe-area spacing, and reachable camera/undo/redo/save controls. Exact panel heights and animation must be verified against the latest individual frames before implementation. The quick palette stays available where relevant. No large permanent sidebar or top-header AI prompt. Further visual audit must compare actual component bounds, state variants, and interaction links; this document does not claim those have been verified.
