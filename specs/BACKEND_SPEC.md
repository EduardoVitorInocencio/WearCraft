# Backend Architecture and Use Cases

ID: WC-BE-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: FR-AUTH-001–002, FR-DESIGN-002, FR-AI-001–003 | ADRs: ADR-008–ADR-012 | Tasks: P10–P16
Change: initial modular monolith and use-case contract.

Stack: Python, uv, FastAPI, Pydantic/Settings, SQLAlchemy, Alembic, SQLite, Ruff, Mypy, Pytest. Proposed organization is vertical modules (`identity`, `catalog`, `designs`, `assets`, `ai`, `export`) each with domain, application, infrastructure, and presentation as needed. Shared code holds only true cross-cutting concerns. Domain imports no FastAPI/ORM/AI packages; application invokes domain and ports; infrastructure implements ports; presentation validates HTTP and maps errors. Cross-module calls use application interfaces rather than tables or HTTP calls inside the monolith. This balances understandable boundaries with project size; ADR-009 records the tradeoff.

| Use case (actor) | Input → output / main flow | Rules, alternatives, transaction, authorization, tests |
| --- | --- | --- |
| Register/Login/Logout (visitor/user) | Credentials → user/session; validate, hash/verify, issue/revoke | Unique email, safe failures, session expiry; identity write transaction; auth spec tests |
| List/Get designs (owner) | page/ID → summaries/configuration | Filter by owner at query boundary; missing/foreign ID non-disclosing; ownership tests |
| Create/Update/Delete design (owner) | versioned configuration/ID → saved resource or deletion | Validate regions and asset ownership, optimistic revision on update; transaction covers record/links; conflict/rollback tests |
| List catalog (visitor) | filters → available garments/materials | Only supported T-shirt active; stable IDs; pagination if needed; schema tests |
| Upload/Get/Delete asset (owner) | binary/ID → metadata/content | MIME/content/size checks, opaque path, reference and ownership checks; coordinated filesystem/DB cleanup; negative tests |
| Interpret AI request (owner) | session, prompt, revision → proposal | Bounded context, allowlisted actions, no commit; provider errors recoverable; mock provider tests |
| Confirm/Reject proposal (owner) | proposal ID + revision → design or rejection | Confirm only once at matching revision; transaction updates design/history/proposal; stale/replay tests |
| Generate print/pattern (owner) | prompt/options → asset status/result | Separate image intent and validation; cancellation/retry policy; mocked generation tests |
| Export package (owner) | design ID/format → file/metadata | Include permitted owned assets only; stable schema; reconstruction tests |

Each use case returns typed success/error results. Define exception mapping centrally. Database transactions begin at application boundary and end before response serialization. No network provider call is held inside an open SQL transaction. Unit tests cover domain/application; integration tests cover repository, migrations, and HTTP.
