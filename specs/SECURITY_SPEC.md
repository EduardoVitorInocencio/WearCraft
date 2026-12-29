# Security Controls

ID: WC-SEC-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: FR-AUTH-001–002, FR-PRINT-001, FR-AI-001–003 | ADRs: ADR-012–ADR-015 | Tasks: P11–P18
Change: initial threat and validation plan.

| Threat | Required control and test |
| --- | --- |
| Secret exposure | Server-only provider key; `.env` ignored; scan repository and built frontend for keys. |
| Unauthorized record access | Owner-scoped queries for design, asset, conversation, proposal, export; two-user negative tests. |
| Malicious upload | Content sniffing, MIME allowlist, decoded image validation, size/pixel limits, opaque names, safe storage root; hostile file tests. |
| Path traversal | Resolve storage key beneath configured root and never accept path from client; traversal tests. |
| Session theft/CSRF | Secure cookie flags, expiry/revocation, CSRF defense if cookie auth; login/logout tests. |
| Prompt injection | Treat prompt and generated text as untrusted; schema validation and allowlisted action executor; adversarial corpus. |
| Resource exhaustion | Bound upload size, AI history, generation concurrency/time, request rate as measured; stress/failure tests. |
| Data leakage | Safe error codes, redacted logs, no secrets in JSON/ZIP, limited asset URLs; inspect logs and exports. |

Dependency updates and vulnerability review are CI/release responsibilities. Security-sensitive choices require ADR review. No mock identity is a security boundary.
