# Testing and Validation

ID: WC-TEST-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: all FRs and NFRs | ADRs: ADR-003, ADR-005, ADR-007 | Tasks: P01–P18
Change: initial quality strategy; commands deferred until tools are configured.

Frontend: unit-test action validation, state/history, export schema; component-test dialogs and controls; MSW contract-test each success/error scenario; IndexedDB tests cover save/reopen/quota; accessibility tests combine automated rules with keyboard/screen reader review; Playwright covers core journeys and responsive viewports. Browser WebGL smoke tests must load actual licensed GLB, change material and decals, capture PNG, and verify resource disposal. jsdom alone cannot validate WebGL.

Backend: domain/value-object and use-case unit tests; repository, SQLite migration and file storage integration tests; FastAPI contract/status tests; two-user ownership and session lifecycle tests; transaction rollback and asset cleanup tests. AI: stub provider responses, validate structured outputs and action allowlist, graph transitions/retries/approval/stale proposal, and run evaluation corpus. No paid provider calls in routine CI.

Critical journeys map to the FR table and `TRACEABILITY_MATRIX.md`: load and inspect garment, edit color/material/print/pattern, undo/redo, AI proposal accept/reject, save/reopen, all exports, registration/login, and foreign-design denial. Required commands will be recorded after frontend/backend package manifests exist; no command is claimed to have passed now. P09 gate requires the complete mocked frontend and browser checks; P18 requires real API and end-to-end checks.
