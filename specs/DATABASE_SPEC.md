# Database and Persistence

ID: WC-DB-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: FR-DESIGN-002, FR-AUTH-001–002 | ADRs: ADR-010–ADR-011 | Tasks: P12/P13/P17
Change: initial SQLite schema proposal.

Proposed tables: `users(id,email_unique,password_hash,created_at,updated_at)`, `sessions(id,user_id,expires_at,revoked_at)` if session ADR selects server-side sessions, `designs(id,owner_id,garment_id,schema_version,revision,name,configuration_json,thumbnail_asset_id,created_at,updated_at)`, `assets(id,owner_id,storage_key,mime,size_bytes,source,created_at,deleted_at)`, `design_assets(design_id,asset_id,role)`, `ai_conversations(id,owner_id,design_id,created_at,updated_at)`, `ai_messages(id,conversation_id,role,content,created_at)`, and `ai_proposals(id,conversation_id,design_id,base_revision,status,actions_json,expires_at,created_at)`. Catalog may start as versioned static fixtures. IDs are opaque; foreign keys and indexes cover owner/list queries, association uniqueness, proposal lookup, and expiry cleanup. Exact column types and indexes require migration review.

Alembic migrations are the only schema-change path after initialization. SQLite foreign keys must be enabled; avoid dialect-specific behavior to ease later PostgreSQL migration. Updating a design checks owner and revision in the same transaction. Asset file writes use temporary files and rename after validation; reconcile DB and filesystem failures with cleanup. Delete policy must block removal of referenced assets or explicitly detach them in one use case. Keep large binaries out of SQLite.

Anonymous IndexedDB drafts are not automatically assigned to a signed-in user. Proposed import: user explicitly selects drafts, client submits validated versioned configurations and assets, server creates new owner-bound IDs, client records mapping, and user confirms local cleanup. Duplicate imports are idempotent by import token. This policy needs human approval before P17.
