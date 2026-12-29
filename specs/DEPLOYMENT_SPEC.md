# Environments and Deployment

ID: WC-DEPLOY-001 | Version: 0.1.0 | Status: PROPOSED | Updated: 2026-12-29
Related requirements: NFR-SEC-001, NFR-RELIABILITY-001 | ADRs: ADR-001, ADR-010–ADR-011 | Tasks: P10/P18
Change: initial environment plan; no infrastructure deployed.

Modes: frontend development with explicit MSW and IndexedDB; frontend development with real backend; isolated automated test mode; production with mocks disabled. Backend development uses local SQLite and asset root. At P18, Docker Compose proposes frontend, backend, persistent SQLite volume and asset volume. Secrets arrive through environment configuration, never Git or browser bundles. Startup validates required production configuration and refuses mock API/auth mode.

GitHub Actions plan: frontend lint, typecheck, unit/integration, build; backend Ruff, Mypy, Pytest and migrations; contract tests; selective Playwright/WebGL and critical E2E. Cloud provider, domains, TLS termination, backups, retention, and monitoring need a later deployment decision. No Kubernetes or microservices.
