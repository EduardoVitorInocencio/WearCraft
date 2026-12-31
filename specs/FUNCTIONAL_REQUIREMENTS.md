# Functional Requirements

ID: WC-FR-001 | Version: 0.1.1 | Status: IN_REVIEW | Updated: 2026-12-29
Related ADRs: ADR-002, ADR-003, ADR-007, ADR-012, ADR-015 | Tasks: P01–P18
Change: initial testable MVP requirement set; delivery-phase references aligned to the approved P02–P09 roadmap. Priority for every entry below: **MVP / Must**.

Each entry states the actor objective, precondition, input, normal behavior/output, alternate or error behavior, acceptance check, dependency, and delivery phase. Values and wire formats are refined by the linked specialist specification and OpenAPI contract. A missing asset, unsupported operation, or unauthorized request must produce an explicit state and preserve the last committed design.

| ID and title | Objective; precondition; input | Expected behavior and output | Alternate/error and acceptance criterion | Dependency; phase |
| --- | --- | --- | --- | --- |
| FR-STUDIO-001 Open studio | Creator; supported browser; enter editor | Load predefined T-shirt into a visible viewport | Loading, unsupported WebGL, missing asset, and render failure states are distinguishable; no blank unexplained canvas | Licensed GLB; P06 |
| FR-STUDIO-002 Inspect garment | T-shirt loaded; rotate/zoom/reset/front/back/light input | View changes immediately without mutating saved design | Unsupported view/preset is disabled; each control works by pointer and keyboard alternative | FR-STUDIO-001; P06 |
| FR-GARMENT-001 Select region | Model loaded; choose body, collar, or sleeves | Resolve stable region ID to mapped mesh/slot; show selected region | Absent region is disabled with explanation; no other region changes | Model registry; P06/P07 |
| FR-COLOR-001 Edit color | Region supported; swatch or HEX/RGB input | Apply valid color immediately, retain quick palette, permit reset | Reject invalid format without changing design; undo restores previous color | FR-GARMENT-001; P07 |
| FR-MATERIAL-001 Choose fabric | Supported region; select cotton, ribbed knit, or piqué | Apply predefined physical material while retaining independent color/print/pattern | Missing texture reports failure and preserves committed configuration | Catalog and UVs; P07 |
| FR-MATERIAL-002 Edit PBR values | Material selected; roughness/metalness/normal scale/opacity/repeat input | Clamp or reject by documented schema, update preview | Unsupported property is hidden or disabled; values outside range cannot persist | FR-MATERIAL-001; P07 |
| FR-PRINT-001 Upload and place print | Supported image and front/back anchor; upload/scale/rotate/show/remove | Persist asset and transform; localized decal appears at chosen side | Invalid MIME, oversize, failed upload, or absent anchor leaves design intact; remove releases reference | Assets and rendering; P07 |
| FR-PATTERN-001 Apply surface pattern | UV-ready garment; select/upload pattern and transform | Repeat/scale/rotate full-surface image independently of fabric and prints | Missing UV or image reports limitation; other layers remain unchanged | FR-MATERIAL-001; P07 |
| FR-AI-001 Request change | Current design and text prompt; submit | Conversation uses bounded history and design context; returns message and validated action proposal | Unsupported or malformed action produces explanation and no design mutation | Action schema; P08 mock, P14 real |
| FR-AI-002 Approve proposal | Pending proposal at current design revision; accept/reject | Preview shows affected regions; only acceptance applies validated actions | Reject changes nothing; stale revision requires refresh/reinterpretation; no automatic commit | FR-AI-001; P08/P15 |
| FR-AI-003 Generate imagery | Valid generation request; print or pattern prompt | Produce preview asset for correct workflow and attach to pending proposal | Failure, timeout, or unusable image gives recoverable error; no partial design commit | Assets and provider; P08 mock, P16 real |
| FR-DESIGN-001 Edit history | An edit exists; undo/redo input | Traverse committed manual and approved AI edits; show availability | New edit after undo clears redo branch; failed edit creates no history step | Action executor; P05/P07/P08 |
| FR-DESIGN-002 Manage designs | Local draft or authenticated owner; create/save/rename/update/duplicate/delete/reopen | Persist configuration and thumbnail; reopen reproduces values | Duplicate gets new ID; delete requires confirmation; unauthorized or missing ID reveals no foreign design | IndexedDB then backend; P08/P13 |
| FR-AUTH-001 Account lifecycle | Backend available; register/login/logout/me input | Create identity, establish/revoke session, report current user | Duplicate/invalid credentials produce safe errors; mock UI is never presented as real security | Auth ADR; P11 |
| FR-AUTH-002 Enforce ownership | Authenticated request for design/asset ID | Owner can access or modify; other users cannot | Foreign ID yields non-disclosing response; test with two users | FR-AUTH-001; P11/P13 |
| FR-EXPORT-001 Export PNG | Rendered design and selected supported view; export | Download image reflecting visible garment and chosen background | Capture failure is reported; design is unchanged | FR-STUDIO-001; P08 |
| FR-EXPORT-002 Export JSON | Valid design; export | Download versioned configuration with metadata and asset references | Unsupported schema version fails explicitly; no secrets or renderer objects | Design schema; P08 |
| FR-EXPORT-003 Export ZIP | Valid design and permitted assets; export | Download manifest, configuration, required assets, optional thumbnail; importer can reconstruct | Missing/forbidden asset blocks complete export with clear error | FR-EXPORT-002; P08 |
| FR-PREF-001 Preferences | App loaded; theme/locale input | Apply light/dark mode and `pt-BR`/`en`; persist preference | Missing translation falls back to English and is logged; garment color never changes with theme | Figma tokens; P02/P03 |
| FR-UX-001 Responsive accessible editor | Desktop/tablet/mobile viewport; pointer/keyboard/touch | Essential controls remain reachable, focus is visible, dialogs labeled, gesture alternatives work | Overlays can be dismissed and do not trap user behind inaccessible controls | Figma audit; P09 |

## Shared acceptance policy

Each FR is testable at its phase gate. MSW implements the same contract as the eventual backend. Manual and AI edits call one validated action executor. No task is complete on prose alone: `TESTING_SPEC.md` supplies test types and `TRACEABILITY_MATRIX.md` records phase coverage.
