# API Contract Rules

ID: WC-API-001 | Version: 0.1.0 | Status: PROPOSED | Updated: 2026-12-29
Related requirements: FR-AUTH-001–FR-EXPORT-003 | ADRs: ADR-003, ADR-012 | Tasks: P01/P13/P17
Change: initial versioned contract proposal.

`../contracts/openapi.yaml` is the machine-readable source. Routes use `/api/v1`, JSON camelCase fields, opaque IDs, UTC ISO-8601 timestamps, and explicit schema versions for design/export documents. Errors use `{error:{code,message,details?,requestId?}}`; do not expose stack traces. Authentication is required for owned resources; catalog/health may be public. List endpoints use bounded `limit` and cursor or page token after implementation review. Standard statuses: 200/201/204 success, 400 malformed, 401 unauthenticated, 403 forbidden, 404 missing/non-disclosing foreign ID, 409 revision conflict, 422 semantic validation, 429 throttled, 5xx service failure. Each operation in OpenAPI must include purpose, auth, schemas, errors, examples, linked FR/use case, and MSW scenario before P01 approval.

Client-only camera, undo/redo, local PNG capture, and anonymous local save do not need server endpoints. Server export is only justified for packaging protected server assets. Both TypeScript validation and Pydantic schemas must be checked against the same contract through contract tests; mock handlers must pass the same examples.
