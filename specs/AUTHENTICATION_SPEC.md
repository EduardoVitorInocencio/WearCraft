# Authentication and Authorization

ID: WC-AUTH-001 | Version: 0.1.0 | Status: PROPOSED | Updated: 2026-12-29
Related requirements: FR-AUTH-001–002 | ADRs: ADR-012 | Tasks: P11/P13/P17
Change: initial auth option; ADR-012 approved the session approach while HTTP details remain for contract review.

Backend MVP supports registration, login, logout, current user, session expiry, and protected design/asset/AI resources. ADR-012 approves an opaque server-side session in a Secure, HttpOnly, SameSite cookie for same-site deployment; use CSRF protection on mutations and a constrained CORS policy. Short-lived access tokens remain the recorded alternative. Passwords are salted and hashed with a current password hashing algorithm; never returned or logged. Normalize/validate email, rate-limit login/register as justified, and use non-enumerating failures.

Every protected use case obtains authenticated user ID from verified session and scopes queries to that owner. Do not trust a client-supplied `ownerId`. Foreign IDs return a non-disclosing 404 or 403 policy consistently. Logout revokes server session. Expired/revoked sessions return 401 and the frontend clears remote user state without deleting local anonymous drafts. Mock auth in MSW is simulation only and cannot be enabled in production.
