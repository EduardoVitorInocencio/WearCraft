# Backend Agent Instructions

Read root `AGENTS.md` (or exact `GEMINI.md` mirror), `SPEC.md`, relevant backend/domain/database/API/auth/security/AI specs, this file, the phase task, Issue if present, and ADRs. This file extends root rules and cannot override product requirements. Backend implementation begins only after the human approves P09.

## Stack and boundaries

Use Python, uv, FastAPI, Pydantic/Settings, SQLAlchemy, Alembic, SQLite, Pytest, Ruff, and Mypy. OpenAI SDK, LangChain, LangGraph, and Pillow are phase-specific dependencies introduced only when their use case starts. Prepare ports for possible PostgreSQL/cloud storage evolution; do not implement those services in P00 or the MVP without a decision.

Build a modular monolith with pragmatic DDD, Clean Architecture, SOLID, and dependency injection. Domain holds entities, value objects, rules, exceptions and justified services/events; application holds use cases, commands/queries, DTOs, ports and orchestration; infrastructure holds ORM, repositories, database, storage, AI adapters, image processing and config; presentation holds FastAPI routes, schemas, dependencies, handlers and HTTP mapping. Domain imports no FastAPI, SQLAlchemy, LangChain/LangGraph, or provider SDKs. Application depends on domain/ports. Infrastructure implements ports. Routes call use cases, not domain logic or raw ORM models; database models are not API responses.

ADR-009 approves vertical modules. The scaffold uses `src/wearcraft/modules/` for candidate `identity`, `catalog`, `designs`, `assets`, `ai`, and `export` modules, with internal layers created only when implementation warrants them. The module-first organization is binding; concrete module boundaries can be refined with domain evidence. Do not create a competing global-layer tree. Garments/materials may share a catalog module unless domain evidence justifies separation.

Use Repository, Strategy, Adapter, Factory, Command, Specification, Unit of Work, DI, or Facade only for a concrete problem described in `specs/DESIGN_PATTERNS_SPEC.md`. Avoid generic repository frameworks, artificial inheritance and premature events.

## AI, data and security

Separate prompt templates, provider ports/OpenAI adapters, structured outputs, validated design actions, LangChain orchestration, LangGraph state/nodes, image generation, conversation history and evaluations. Validate all proposals and require explicit human confirmation at the current design revision. The model cannot run arbitrary code or manipulate Three.js. Scope every design, asset, conversation and proposal by authenticated owner. Keep provider keys server-side, validate image uploads and filesystem paths, and use Alembic for schema changes.

## Python standards and validation

Use type annotations, descriptive names, useful public API docstrings, explicit uv dependency declarations, focused exceptions and configuration via Pydantic Settings. Use English in code, comments and documentation. Run configured Ruff format/lint, Mypy and relevant Pytest suites before review. Cover domain/value objects, use cases, repositories/SQLAlchemy, migrations, FastAPI contract, auth/ownership, storage, fake provider and LangGraph transitions. Standard tests do not call paid AI services. Report checks and limitations; wait for human validation before DONE or another task.
