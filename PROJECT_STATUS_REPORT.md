# SmartReply AI — Project Status and Audit Report

**Audit date:** 2026-11-17  
**Scope:** Read-only code/configuration review and safe local checks. The only file created for this audit is this report. No application files, environment values, or database records were changed. No live AI calls, Meta API calls, WhatsApp messages, migrations, seeds, or SQLite imports were run.

## 1. Executive Summary

SmartReply AI is a substantial prototype with a Next.js dashboard, an Express/Prisma API, a message-processing pipeline, OpenAI-compatible Groq integration, Meta WhatsApp Cloud API code, and Socket.IO events. Both frontends and backend pass TypeScript checks, and all 23 backend Jest tests pass. The local PostgreSQL database is reachable, has all eight expected application tables, and contains the demo admin and agent accounts. The schema matches that local database.

The deployment target described in the README is **not currently configured**: the actual `DATABASE_URL` and `DIRECT_URL` point to `localhost:5432`, not Neon. The local database has a pending baseline migration even though its tables already exist. Its row counts also differ from the retained SQLite backup, so the SQLite-to-PostgreSQL copy cannot be considered complete or equivalent. The importer deliberately refuses to run against a non-empty target.

Several important features are code-complete only at prototype level. The settings page and its API response do not agree and are likely to crash when status data loads. Role-based authorization is declared but not applied to the routes. Socket.IO accepts unauthenticated clients and broadcasts all events globally. The WhatsApp webhook does not validate Meta's request signature. Order tracking looks up an order globally by order number without verifying that it belongs to the sending customer. Finally, the development simulator runs the same outbound pipeline as production and can send real WhatsApp messages when credentials are configured.

**Estimated overall completion: about 60%.** Core UI and server logic exist; local type/test evidence is good. Neon setup, external integration verification, authorization/security hardening, end-to-end UI/API verification, and deployment work remain.

## 2. Current Architecture

- **Frontend:** Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, Axios, Socket.IO client. Pages cover login, dashboard, inbox, customers, FAQs, knowledge base, orders, escalations, analytics, settings, and a simulator.
- **Backend:** Node.js/Express with TypeScript. `backend/src/app.ts` registers auth, webhook, simulator, conversation, customer, FAQ, knowledge, order, escalation, analytics, and settings routes. `server.ts` creates the HTTP and Socket.IO servers and connects Prisma before listening.
- **Database:** PostgreSQL via Prisma, with eight models: User, Customer, Conversation, Message, FAQ, KnowledgeBase, Order, and Escalation. A local SQLite file is retained as an import source.
- **AI:** `openai` SDK with environment-selectable base URL and model. The checked-in local environment points to Groq-compatible settings and `llama-3.1-8b-instant`. A deterministic rule-based fallback is used when the AI client is absent or errors. Knowledge retrieval is lexical keyword scoring over active FAQ/article rows, not vector search.
- **Messaging:** Meta WhatsApp Cloud API send/read/status code. If access token or phone number ID is absent, the service returns a synthetic message ID instead of contacting Meta.
- **Authentication:** Email/password lookup, bcrypt comparison, JWT issue/verification, and localStorage-backed frontend token.

## 3. Feature Completion Matrix

“Implemented but untested” means code and routes exist, but there is no complete real UI-to-service verification. No external WhatsApp or AI calls were made in this audit.

| Feature | Frontend | Backend | Database | Integration | Status | Evidence | Remaining Work |
|---|---|---|---|---|---|---|---|
| Login | Form, error/loading UI, JWT stored | Login and `/auth/me`; bcrypt/JWT | User table and both demo accounts present locally; demo password hashes match | Backend auth tests pass against mocked Prisma; no browser end-to-end run | IMPLEMENTED BUT UNTESTED | `frontend/app/(auth)/login/page.tsx`; `backend/src/controllers/authController.ts`; `backend/tests/auth.test.ts` | Run UI/API flow against the intended database; remove default credentials from production UI and seed procedure. |
| Admin dashboard | Summary cards and recent conversations | Analytics and conversation endpoints | Uses message/conversation/escalation data | API calls exist; no end-to-end runtime check | PARTIALLY IMPLEMENTED | `frontend/app/(dashboard)/page.tsx`; `backend/src/controllers/analyticsController.ts` | Fix fabricated fallback metrics and test loading/error/empty states. |
| Agent dashboard and permissions | Same dashboard shell for every authenticated role | `requireRole` exists but is not used by routes | User role field exists | An AGENT can authenticate, but feature access is not differentiated | PARTIALLY IMPLEMENTED | `backend/src/middleware/authMiddleware.ts`; route modules | Apply explicit role policy to every write/read endpoint and reflect allowed actions in UI. |
| Customer management | Searchable customer directory | List/detail GET endpoints only | Customer relations and counts | Read path wired; no create/edit/block/VIP controls | PARTIALLY IMPLEMENTED | `frontend/app/(dashboard)/customers/page.tsx`; `backend/src/controllers/customerController.ts` | Decide and implement customer edit operations and permission policy. |
| WhatsApp conversation inbox | 3-pane list/thread/customer UI; manual reply and AI/HUMAN toggle | Conversation read, reply, takeover, and enable-AI endpoints | Conversation, message, order, escalation relations | Socket listeners and API calls exist; no real Meta/browser verification | PARTIALLY IMPLEMENTED | `frontend/app/(dashboard)/conversations/page.tsx`; `backend/src/controllers/conversationController.ts` | Verify real message delivery, failure state, mobile layout, and agent assignment workflow. |
| Real-time messaging | Socket connection and inbox listeners | Emits new/updated conversation, message, escalation, and analytics events | Event source is persisted records | No Socket.IO tests; no authentication, rooms, or per-user authorization | PARTIALLY IMPLEMENTED | `frontend/hooks/useSocket.ts`; `backend/src/services/socketService.ts` | Authenticate sockets, scope rooms/events, handle status updates and reconnect/resync. |
| FAQ management | List/create/edit/delete UI | CRUD endpoints; basic required-field checks | FAQ table | UI uses corresponding API routes; not end-to-end verified | IMPLEMENTED BUT UNTESTED | `frontend/app/(dashboard)/faqs/page.tsx`; `backend/src/controllers/faqController.ts` | Add schema validation, useful UI error feedback, and CRUD integration tests. |
| Knowledge base management | List/create/edit/delete UI | CRUD endpoints; basic required-field checks | KnowledgeBase table | API wiring exists; retriever is keyword based | IMPLEMENTED BUT UNTESTED | `frontend/app/(dashboard)/knowledge/page.tsx`; `backend/src/ai/knowledgeRetriever.ts` | Validate data, test retrieval relevance, and ensure answers stay grounded. |
| Order management | List/search and status update UI | List/detail/create/status update endpoints | Order relates to customer | No create form; no ownership check for customer-facing order lookup | PARTIALLY IMPLEMENTED | `frontend/app/(dashboard)/orders/page.tsx`; `backend/src/controllers/orderController.ts`; `backend/src/services/messagePipeline.ts` | Add validation and creation UX; scope customer inquiries to verified ownership. |
| Escalation management | Queue/list and status update UI | List and update status/priority/assignee | Escalation relations | Basic API/UI path exists; full assignment lifecycle not verified | PARTIALLY IMPLEMENTED | `frontend/app/(dashboard)/escalations/page.tsx`; `backend/src/controllers/escalationController.ts` | Add assignment UI, allowed status transitions, and end-to-end escalation tests. |
| Analytics and reports | Cards, language and intent displays | Database-backed counts and intent/language aggregation | Uses stored conversations/messages/escalations | Some values are synthetic; frontend has hardcoded fallback charts | PARTIALLY IMPLEMENTED | `frontend/app/(dashboard)/analytics/page.tsx`; `backend/src/controllers/analyticsController.ts` | Calculate response time and resolution accurately; remove sample fallback values. |
| Settings/integration status | Loads one status object and reads flat `database/groq/whatsapp/socket` fields | Returns those fields under `services` | DB query is live; endpoint also contacts AI and Meta | Response shape mismatch; audit intentionally did not invoke the endpoint because it makes external requests | BROKEN | `frontend/app/(dashboard)/settings/page.tsx`; `backend/src/controllers/settingsController.ts` | Align response contract; separate passive configuration display from explicit external connectivity checks. |
| Development simulator | Form and result display | Dev/test-only route calls the normal message pipeline | Persists simulated customer/conversation/message data | Not exercised end-to-end because actual configured WhatsApp credentials would make pipeline sends live | PARTIALLY IMPLEMENTED | `frontend/components/SimulatorWidget.tsx`; `backend/src/controllers/devController.ts`; `backend/src/services/whatsappService.ts` | Add a hard simulation transport that cannot call Meta; authenticate or otherwise tightly restrict the development endpoint. |
| API integration and error handling | Axios client, bearer token, 401 redirect; several pages only log errors | REST routes, rate limiting, error middleware | Prisma operations across domain models | Unit tests exist; error UX varies and several failures look like empty data | PARTIALLY IMPLEMENTED | `frontend/services/api.ts`; `backend/src/app.ts`; controllers | Standardize API types, validation, errors, loading/empty/error states. |
| Responsive design | Tailwind layouts and responsive grids on some pages | N/A | N/A | Inbox uses fixed-width side panes and has no mobile navigation treatment | PARTIALLY IMPLEMENTED | `frontend/app/(dashboard)/conversations/page.tsx`; `frontend/components/CustomerSidebar.tsx` | Verify at narrow viewport sizes and provide an adaptive inbox layout. |
| Neon PostgreSQL and migration | N/A | Prisma PostgreSQL setup and importer exist | Local PostgreSQL works; all tables exist, schema diff clean; migration pending; counts differ from SQLite | Neon URL is absent in effect: configured URLs point to localhost | BLOCKED | `backend/.env` (values not reproduced); `backend/prisma/schema.prisma`; migration and importer | Set intended Neon URLs, inspect target read-only, reconcile migration baseline and data before any write. |
| Deployment | No deployment workflow or infra found | Start/build scripts only | No production target verified | Not exercised | NOT IMPLEMENTED | Repository inventory and package scripts | Add deployment plan/infra, secret handling, health checks, CI, and production acceptance checks. |

## 4. Verified Working Features and Safe Check Results

These results are limited to the local checkout and the evidence described; they do not verify a deployed system.

| Exact check | Result | Notes |
|---|---|---|
| `npx tsc --noEmit --pretty false` (from `backend`) | PASS | Backend TypeScript check, no emitted build artifacts. |
| `npx tsc --noEmit --incremental false --pretty false` (from `frontend`) | PASS | Frontend TypeScript check, no emitted build artifacts. |
| `npm test -- --runInBand` (from `backend`) | PASS | 5 suites, 23 tests passed. DB access, AI, and Meta calls are mocked or avoided by these tests; this is not a live integration suite. |
| `npx prisma validate` (from `backend`) | PASS | Prisma schema is valid. |
| `npx prisma migrate status` (from `backend`) | FAIL / pending state | Connected to local PostgreSQL; reports `20261115212100_init` unapplied. Exit code 1 is due to pending migration. |
| `npx prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --exit-code` | PASS | “No difference detected” against configured local PostgreSQL. This does not compare or validate Neon. |
| Read-only PostgreSQL inventory through Prisma | PASS, local only | Connected; all eight expected tables exist. Admin and agent rows exist and each demo password matches its stored bcrypt hash. No passwords/hashes were printed. |
| Read-only SQLite inventory | PASS | Source backup contains User 2, Customer 3, Conversation 2, Message 5, FAQ 4, KnowledgeBase 3, Order 3, Escalation 1. |
| Compare PostgreSQL and SQLite row counts | NOT MATCHING | Local PostgreSQL contains User 2, Customer 8, Conversation 7, Message 59, FAQ 4, KnowledgeBase 3, Order 3, Escalation 1. This is not a straight full-copy state; no claim is made about which extra records are legitimate. |
| `npm run lint` (from `frontend`) | BLOCKED / NOT CONFIGURED | `next lint` opened Next.js’s interactive ESLint setup prompt. No choice was made and no lint configuration was created. |
| Frontend production build / backend emitting build | NOT RUN | Would write generated output (`frontend/.next` / `backend/dist`); kept audit to non-emitting checks. |
| Backend lint | NOT RUN | No backend lint script is defined. |
| Live AI, Meta, webhook, and WhatsApp verification | NOT RUN | No paid/external request or real message was sent. |

**Database environment observations (sanitized):** `DATABASE_URL` and `DIRECT_URL` are non-empty PostgreSQL URLs but point to localhost, not a `neon.tech` host. `JWT_SECRET`, AI key/model/base URL, and WhatsApp token/phone/account/verify-token fields are present. The AI base URL is Groq-compatible and the model is `llama-3.1-8b-instant`. `META_APP_SECRET` is empty. Secret values and full URLs are intentionally omitted.

## 5. Broken, Partial, and Missing Areas

### Broken

- **Settings status rendering:** Backend returns `{ services: { database, groq, whatsapp, socket }, ... }`; frontend stores the top-level object but reads `status.database.status`, `status.groq.status`, etc. Once a response is set, these reads dereference missing fields and can throw during render.
- **Migration bookkeeping:** Current database already has application tables and data, while Prisma reports the only baseline migration pending. Do not blindly apply the migration or run the importer against this non-empty target.
- **Analytics truthfulness:** Average response time is hardcoded to `2.4`; dashboard and analytics show fabricated fallback intent counts when data is absent. Resolution rate subtracts the total number of escalations from conversation count, which is not a sound resolved-conversation calculation.

### High-priority partial implementation and risks

- **Order privacy:** Incoming order lookup uses globally unique `orderNumber` only. It does not check `customerId` against the WhatsApp sender. A guessed order number can cause another customer's status, items, delivery estimate, and shipping address to be provided to the requester.
- **Webhook authenticity:** GET challenge verification uses the verify token, but POST webhook requests do not validate `X-Hub-Signature-256` with `META_APP_SECRET`; the secret is currently absent. Forged POSTs can reach the processing pipeline.
- **Socket privacy:** Socket.IO allows any origin and accepts clients without JWT validation or room authorization; `emitEvent` broadcasts all message/customer-related events globally. This can disclose support data to unauthorized clients.
- **Simulator can send live WhatsApp:** The dev simulator passes into the same pipeline and `sendTextMessage`. With the currently populated WhatsApp credentials, using it can contact real customers. The simulator route is also unauthenticated (although only registered outside production).
- **Role access is not enforced:** Routes use JWT authentication but do not use the existing `requireRole` middleware. Admin and agent tokens have effectively the same API permissions, including settings and management mutations.
- **False delivery status on send failure:** Both agent and AI outbound persistence use `DELIVERED` when WhatsApp send returns no message ID. A failed or unconfigured send is therefore recorded as delivered.
- **Customer/account demo credentials:** The login form pre-populates a documented demo admin login, and the seed creates fixed demo admin/agent passwords when the accounts do not exist. This must not be carried into production unchanged.

### Missing or incomplete

- No Meta webhook signature validation; no socket authentication/room authorization.
- No demonstrated Neon connectivity, production deployment, CI pipeline, or end-to-end browser suite.
- No true AI response grounding validator. The system prompt requests grounded replies, but generated text is not checked against source facts. Rule fallback includes a generic “1–3 Business Days” estimate if order data has no estimate, which is not verified data.
- Knowledge retrieval is substring keyword scoring, not vector/semantic retrieval; English tokenization makes Sinhala/Tamil FAQ matching weak despite language detection.
- Several backend writes use manual required checks rather than the available Zod middleware. Order status/value enums and formats are not consistently validated.
- Frontend error handling frequently logs to console instead of presenting actionable feedback; some pages can silently show empty-looking results after API failures.
- Inbox has fixed-width sidebars and lacks a mobile-specific layout.

## 6. Neon Database Status

| Check | Result |
|---|---|
| `DATABASE_URL` and `DIRECT_URL` present | Yes, non-empty |
| Intended Neon host | No; sanitized host classification says localhost, not Neon |
| PostgreSQL protocol | Yes |
| Configured PostgreSQL reachable | Yes, local PostgreSQL only |
| Expected tables present | Yes, all eight |
| Schema drift against current Prisma schema | None detected on local PostgreSQL |
| Migration history | One baseline migration found, reported unapplied |
| Demo admin/agent rows | Present; bcrypt comparison against documented demo passwords succeeds |
| SQLite import completeness | Unverified and counts differ; importer will refuse a non-empty target |
| Neon reachability/tables/accounts | UNVERIFIED; no Neon URL is configured |

The SQLite importer opens its source read-only and wraps target insertion in a transaction, but it only proceeds when **all** target application tables are empty. Current local PostgreSQL is non-empty. First identify which database is authoritative. Do not run `prisma migrate deploy`, `prisma db push`, seed, or importer until the target and baseline state have been reviewed.

## 7. Authentication Status and Login Diagnosis

The application code path is coherent: the login UI posts email/password to `/api/auth/login`; backend normalizes email, looks up the user, compares bcrypt hash, signs a seven-day JWT; frontend stores it in `localStorage`; Axios adds `Authorization: Bearer ...`; dashboard layout calls `/auth/me` at startup and redirects when invalid. Logout clears the stored token. Auth tests cover invalid input, bad credentials, successful JWT and `/me`, agent login, DB error, and missing token.

The current local database has both documented accounts, and their stored hashes match the README demo passwords. Therefore the earlier login issue is **not explained by absent local account rows or a password/hash mismatch in this checkout**. The most likely causes depend on the environment that failed: frontend pointing at the wrong backend (`NEXT_PUBLIC_BACKEND_URL` defaults to `http://localhost:5000`), backend failing startup due to wrong/missing DB/JWT environment, or a different database lacking the accounts. Actual browser login was not attempted, so this is a code/config diagnosis, not a reproduced runtime diagnosis.

Role claims are included in JWTs, but endpoint permission checks are not applied. Tokens are stored in JavaScript-readable localStorage; production security review should consider an HttpOnly cookie design and XSS controls.

## 8. AI Integration Status

Provider code uses the OpenAI SDK and supports an OpenAI-compatible base URL. Local configuration identifies Groq and `llama-3.1-8b-instant`; the API key is present but was not exercised. No live provider connection, rate, quota, latency, or model response was tested.

The message flow combines rule-based intent/language detection, order lookup, lexical FAQ/article retrieval, up to eight stored messages for context, and an AI call capped at 400 tokens with a grounding-oriented system prompt. Deterministic replies cover greetings, orders, human handoff, and knowledge fallback. Sinhala/Tamil Unicode detection exists; transliterated intent vocabulary is heuristic. AI output is accepted without factual validation, and the rule fallback has an unverified delivery estimate. Treat AI as **partially implemented and externally unverified**, not production-verified.

## 9. WhatsApp Integration Status

Webhook challenge verification and payload parsing, status extraction, deduplication, mark-as-read, and outbound text send code exist. Local token/phone/account/verify settings are present, but this audit did not contact Meta or send a message. The public webhook URL and Meta dashboard configuration were not checked. Signature validation is missing, and `META_APP_SECRET` is empty. Thus the integration is **partially connected in configuration, but not verified with actual WhatsApp messages**. It should not be called ready for live traffic yet.

## 10. Real-Time Communication Status

The backend creates Socket.IO on the HTTP server; the frontend opens a connection and inbox listeners consume `message:new`, `conversation:updated`, and `conversation:new`. Server reconnection is left to Socket.IO defaults. No explicit authentication, conversation rooms, access checks, or socket event tests exist. Message status update events are emitted by the webhook but are not visibly handled in the inbox component. Real-time functionality is present but security- and runtime-unverified.

## 11. Security Findings

| Severity | Finding | Impact / evidence |
|---|---|---|
| HIGH | Order-number lookup not scoped to sender | Potential disclosure of another customer's order and shipping details. |
| HIGH | No Meta POST signature verification | Forged webhook events may enter the normal pipeline. |
| HIGH | Unauthenticated global Socket.IO broadcast | Any connecting client can potentially receive customer message events. |
| HIGH | Development simulator reaches live send service | A “simulation” can send real messages with configured credentials; route lacks JWT auth in development/test. |
| HIGH | No route-level role enforcement | Any authenticated agent can call admin-like mutations/settings; `requireRole` is unused. |
| MEDIUM | Default demo credentials are visible in UI/docs and seeded | Predictable access if demo account is deployed or left unchanged. |
| MEDIUM | JWT stored in localStorage | JavaScript-accessible token increases impact of XSS. |
| MEDIUM | Wildcard CORS and Socket.IO origin | Broad cross-origin exposure; Socket.IO is especially risky because it has no auth. |
| MEDIUM | Send failures recorded as `DELIVERED` | Operators see incorrect delivery evidence. |
| LOW | Backend stack traces included in development error responses | Acceptable for local development, but verify production environment is set correctly. |

## 12. Build and Test Results

- **Backend typecheck:** PASS.
- **Frontend typecheck:** PASS.
- **Backend Jest:** PASS, 5 suites / 23 tests.
- **Prisma validation:** PASS.
- **Prisma schema diff against configured DB:** PASS, no schema difference.
- **Prisma migration status:** Pending baseline migration (command exits non-zero for unapplied migration).
- **Frontend lint:** BLOCKED by missing ESLint configuration; command prompts for interactive setup.
- **Backend lint:** No script configured.
- **Production builds:** NOT RUN to avoid generated artifacts under the audit’s read-only constraint.
- **Live integration checks:** NOT RUN, as they would contact external providers and/or risk sending a message.

## 13. Estimated Completion Percentages

Engineering estimates reflect both implementation and verification. A feature that is only represented by source files or mocked tests is discounted. The overall number is a rough weighted judgment, not a count of pages or lines.

| Area | Estimate | Reason |
|---|---:|---|
| Frontend | 72% | Most pages and API wiring exist; settings contract is broken, metrics have fabricated fallbacks, responsive/error handling incomplete. |
| Backend | 78% | Routes, controllers, pipeline, auth, and middleware exist and typecheck; validation, authorization, and delivery semantics need work. |
| Database | 48% | Schema/local PostgreSQL are sound, but no Neon configuration, migration is pending, and SQLite counts differ. |
| Authentication | 68% | Login/JWT path and unit coverage exist; browser flow not verified and role permissions are absent. |
| AI chatbot | 58% | Provider-compatible path, heuristics, retrieval, and fallback exist; provider not tested and grounding is not enforced. |
| WhatsApp integration | 45% | Meta code and credentials exist; no live verification or signature validation, simulator can send live. |
| Real-time messaging | 48% | Socket events are wired, but no authorization/rooms, event verification, or status handling in UI. |
| Testing | 58% | 23 backend tests pass; no frontend tests, lint config, E2E, or external contract suite. |
| Deployment readiness | 15% | No Neon target, infra/pipeline, or production integration evidence. |
| **Overall project** | **~60%** | Core prototype is present and locally type/test sound; production data, security, integration verification, and deployment remain. |

## 14. Prioritized Bug List

1. **P0 — Confirm database target and migration state.** Current config points to local PostgreSQL. Neon is not configured. Do not write to the current non-empty DB until authority and baseline history are established.
2. **P0 — Restrict order lookup to the WhatsApp customer.** Verify ownership before returning order data, and avoid revealing shipping address unless necessary.
3. **P0 — Validate Meta webhook signatures.** Use raw request bytes and `META_APP_SECRET`; reject unsigned/invalid POSTs.
4. **P0 — Secure Socket.IO.** Authenticate handshake, authorize conversation subscriptions, use rooms, and stop global message broadcasts.
5. **P0 — Make simulator incapable of live delivery.** Inject a fake transport or reject simulation when real WhatsApp credentials are active; protect endpoint.
6. **P1 — Fix settings response contract.** Align `services.*` response with frontend shape or update frontend to match.
7. **P1 — Enforce roles and remove default production credentials.** Use allowlists per route; remove prefilled credentials and prevent production seed defaults.
8. **P1 — Correct send state and retry semantics.** Record failed/unknown send accurately; avoid marking duplicate ID in memory before successful processing, or provide retry-safe state.
9. **P1 — Add input schemas and consistent frontend error states.** Cover order status/amount, IDs, FAQ/knowledge data, escalation transitions, and agent replies.
10. **P2 — Replace synthetic analytics and improve mobile inbox.** Calculate measured response/resolution values and implement responsive navigation/panes.

## 15. Detailed Development Roadmap

### Phase 1 — Environment and backend startup

- **Tasks:** Choose local vs hosted environment; document backend/frontend env variables; keep secrets out of the browser; verify startup health endpoints.
- **Likely files:** `backend/.env` (local only), `.env.example`, `backend/src/config/env.ts`, `backend/src/server.ts`, `frontend/.env.example`, `frontend/services/api.ts`.
- **Dependencies/order:** First. Do not copy secrets into source control.
- **Acceptance:** Backend starts with explicit target DB and JWT secret; `/health` reports online; `/health/db` points at intended database; frontend reaches expected API.
- **Tests:** Environment validation tests; startup smoke test with a non-production local database.
- **Priority:** P0.

### Phase 2 — Neon PostgreSQL integration and migrations

- **Tasks:** Set pooled and direct Neon URLs; verify selected branch/db; compare existing schema; decide whether to baseline existing tables or migrate a clean database; reconcile SQLite rows deliberately.
- **Likely files:** `backend/prisma/schema.prisma`, `backend/prisma/migrations/*`, `backend/prisma/import-sqlite.ts`, `backend/prisma/seed.ts`, README instructions.
- **Dependencies/order:** Phase 1. Confirm database authority before any write. Current migration is pending while tables already exist; importer refuses non-empty targets.
- **Acceptance:** Neon host confirmed; read-only inventory documented; migration state matches schema; expected user/data counts reconciled; health check connects.
- **Tests:** `prisma validate`, `prisma migrate status`, schema diff, then approved migration/import on a backup or known empty target, followed by count/relationship verification.
- **Priority:** P0.

### Phase 3 — Authentication and dashboard login

- **Tasks:** Run actual frontend login against intended DB; fix any URL/startup mismatch; remove demo defaults; enforce ADMIN/AGENT roles on API routes; choose production token storage policy.
- **Likely files:** auth controller/routes/middleware, frontend login/AuthContext/layout/API service, seed script.
- **Dependencies/order:** Phase 2 so account source is stable.
- **Acceptance:** Admin and agent see only allowed functions; invalid/expired tokens redirect cleanly; logout invalidates local state; production has no documented default credentials.
- **Tests:** API role matrix, browser login/logout flow, expired token and unreachable API cases.
- **Priority:** P0.

### Phase 4 — Frontend and backend integration

- **Tasks:** Fix settings response mismatch; verify each page's request/response shape; present errors and empty states; make inbox responsive.
- **Likely files:** All `frontend/app/(dashboard)/*` pages, `frontend/services/api.ts`, controllers under `backend/src/controllers`.
- **Dependencies/order:** Phases 1–3.
- **Acceptance:** No runtime console errors; each page displays loading/success/empty/error state correctly; CRUD operations update persisted data.
- **Tests:** Frontend lint configuration, component/API contract tests, browser smoke test at desktop and mobile widths.
- **Priority:** P1.

### Phase 5 — AI chatbot functionality

- **Tasks:** Verify selected provider/model using a deliberate approved request; add grounding/source validation and ownership-scoped order facts; improve multilingual retrieval and fallback wording; prevent unsupported delivery estimates.
- **Likely files:** `backend/src/ai/*`, `backend/src/services/messagePipeline.ts`, `backend/src/config/env.ts`, AI tests.
- **Dependencies/order:** Stable database and customer identity from Phase 2; order privacy fix from P0 before live testing.
- **Acceptance:** Known queries use verified source data; unknown facts are refused/escalated; generated output is logged with source metadata and cannot disclose another customer's record.
- **Tests:** Mocked provider contract tests, grounding/adversarial tests, Sinhala/Tamil FAQ cases, approved live smoke test only after safe sandbox setup.
- **Priority:** P1.

### Phase 6 — WhatsApp Cloud API integration

- **Tasks:** Add HMAC signature validation; confirm public HTTPS callback and Meta subscription; separate simulation transport; validate send failures/statuses and credentials without exposing them.
- **Likely files:** `backend/src/app.ts`, webhook controller/routes, `whatsappService.ts`, env config, simulator controller/widget.
- **Dependencies/order:** Phase 1 and P0 security fixes. Use a test business number before production.
- **Acceptance:** Invalid signature rejected; verification handshake succeeds; test-number inbound and outbound messages produce correct DB/status events; simulator sends no external message.
- **Tests:** Signature fixtures, Meta payload fixtures, mocked API failures, explicitly approved real test-number exchange.
- **Priority:** P0/P1.

### Phase 7 — Real-time chat and human-agent escalation

- **Tasks:** Authenticate sockets; add authorized rooms; implement agent assignment and escalation lifecycle; process status update events in the UI; handle reconnect/reload safely.
- **Likely files:** `backend/src/services/socketService.ts`, `backend/src/server.ts`, conversation/escalation routes/controllers, `frontend/hooks/useSocket.ts`, inbox and escalation pages.
- **Dependencies/order:** Phase 3 authorization and Phase 6 webhook validation.
- **Acceptance:** Only authorized agents see assigned/conversation events; takeover pauses AI, replies go through the right transport, reassignment/resolution states are consistent.
- **Tests:** Socket handshake authorization, room isolation, event contract, reconnect, takeover flow.
- **Priority:** P1.

### Phase 8 — Testing, security, and bug fixing

- **Tasks:** Add frontend lint config and tests, API input schemas, security headers/CORS policy, rate-limit review, analytics correctness, structured logs that redact PII/secrets.
- **Likely files:** middleware, controllers, package scripts, frontend pages, tests.
- **Dependencies/order:** Run throughout; finish after integration features stabilize.
- **Acceptance:** CI checks pass; no high findings remain; tests cover UI/API/database and message lifecycle; no false delivery statuses or sample analytics.
- **Tests:** lint, typecheck, backend unit/integration, frontend tests, end-to-end, dependency/security scan.
- **Priority:** P1.

### Phase 9 — Deployment and final verification

- **Tasks:** Add deployment infrastructure/CI, configure production secrets and domain/TLS, set exact CORS/webhook URLs, add monitoring/backups and rollback plan.
- **Likely files:** New deployment workflow/infrastructure plus README/runbook and production configuration.
- **Dependencies/order:** All prior phases.
- **Acceptance:** Reproducible deployment, health/DB checks pass, Meta callback verified, monitored test conversation succeeds, backup/restore and rollback are documented.
- **Tests:** Staging deployment, migration rehearsal on clone, smoke and failure recovery tests, production signoff.
- **Priority:** P2 after P0/P1 issues.

## 16. Immediate Next Actions

1. Confirm whether the intended source of truth is Neon or the current local PostgreSQL instance. The checked-in `.env` is local despite Neon-focused docs.
2. Back up and inventory the intended database. Do not run the pending migration or SQLite importer on the non-empty local database until its history and purpose are confirmed.
3. Fix the P0 security issues: order ownership, Meta webhook signature, Socket.IO authorization, and simulator isolation.
4. Fix the settings API contract and remove demo login defaults before any shared deployment.
5. Then run a real browser login and page-by-page smoke test against a safe staging database and WhatsApp test number.

## Audit Scope Notes

- The working tree already contained uncommitted changes before this report was created. Those changes were preserved; no application files were edited for this audit.
- The interactive frontend lint prompt was left unanswered. No ESLint configuration or other generated app output was created.
- The audit deliberately did not run the settings integration endpoint, because its controller attempts AI and Meta network calls. It did not start the backend, invoke the simulator, seed/import data, or contact any external provider.
