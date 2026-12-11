# Stub: technical spec

A booking CRM for appointment-based service businesses, demonstrated with a small UK dental practice.
Incoming messages become bookings, confirmations and reminders go out, and everything is logged
against the customer. AI assists throughout, but a person approves every change.

## 1. Scope

| # | Feature | Purpose |
|---|---|---|
| 1 | Day Ribbon | Today's bookings as ticket stubs on a horizontal time ribbon, one row per staff member; drag or keyboard to reschedule |
| 2 | Customer card | Customer details and one timeline of bookings, messages in and messages out |
| 3 | AI Inbox (incoming) | A WhatsApp or email message is parsed by AI, matched to a customer and turned into a proposed booking; one click confirms |
| 4 | Outgoing messages | AI drafts confirmations and reminders; a person approves; sent by email and logged |
| 5 | Command bar | Natural-language commands ("move Sarah's Tuesday cleaning to Thursday after 3") shown as previewed changes, applied on Enter |

Also in scope: public booking page (`/book`), seed data, and a "Try the demo" sandbox sign-in.

Out of scope: payments, real WhatsApp sending (simulated and labelled), multi-location,
recurring bookings, native mobile app.

## 2. Design: "the front-desk ledger"

A printed appointment book, not a SaaS dashboard: no sidebar, no stat cards, no gradients,
no glassmorphism, no pastel badges.

- Top bar with three text tabs (Today, People, Inbox) and a Ctrl K command bar. The day is the screen.
- Day Ribbon: time runs left to right like a ruler; 15-minute snapping.
- Bookings are ticket stubs: perforated left edge, monospace time, serif customer name; past stubs faded.
- Gaps are labelled with their length ("45 min free"). A vermilion "now" line moves through the day.
- AI suggestions are "pencilled": handwritten font, dashed outline, Accept / Discard.
  Accepting "inks" the stub. Nothing AI-proposed looks confirmed until a person accepts it.

| Token | Value | Use |
|---|---|---|
| paper | #F6F1E7 | Page background |
| card | #FFFDF8 | Stubs, panels |
| ink | #1C1A17 | Text, confirmed items |
| pencil | #8A8478 | AI drafts, secondary text |
| vermilion | #D9442B | Attention, now line, primary action |
| rule | #E2DACB | Ruled lines, dividers |

Fonts: Instrument Serif (display), Inter Tight (UI), JetBrains Mono (times, IDs), Caveat (AI suggestions only).

Signature interactions:
1. Dragging a stub snaps to 15-minute slots and shows the new time while dragging.
2. An AI-proposed booking slides into its gap as a pencilled stub; accepting it inks the stub.
3. The command bar lists the AI's plan as pencilled changes before anything is applied.

Accessibility: full keyboard support; respect `prefers-reduced-motion`.

## 3. AI in the product

Rule: **the AI proposes, a person disposes.** The model never writes to the database. It returns a
typed proposal, the server validates it, and only a human action applies it.

| Feature | Input | Model output (Zod-validated) | Server checks |
|---|---|---|---|
| AI Inbox | Message text + channel | `{ intent, customer: {name, phone?, email?}, service?, preferredWindow?, confidence, missing[] }` | Service exists; customer matched by phone/email first |
| Slot finder | Parsed intent | none (plain code) | Availability computed in code, never by the model |
| Reply drafter | Booking + customer + tone | `{ subject?, body }` | Length limit; no invented links or prices |
| Command bar | A sentence | Tool calls: `moveBooking`, `cancelBooking`, `createBooking`, `findCustomer` | Each re-validated, previewed, applied in one transaction |
| Daily brief (stretch) | Today's bookings | 3-5 notes: gaps, likely no-shows, unanswered messages | Read-only |

- Claude via the Anthropic API, server-side only, tool calling with strict JSON schemas.
- Customer text is wrapped as untrusted data; the inbox model has no write tools.
- Per-workspace daily AI budget; input length cap; cheap model for parsing.
- On timeout or invalid output, the UI falls back to manual booking.
- Every AI call is logged in `ai_events` with its decision (accepted / discarded).

## 4. Architecture

### Stack

| Layer | Choice |
|---|---|
| App | Next.js 15 App Router, TypeScript strict, server actions |
| Styling | Tailwind CSS with the tokens above |
| Database and auth | Supabase Postgres + Auth, Row Level Security |
| Data access | Drizzle ORM, SQL migrations in the repo |
| Validation | Zod everywhere |
| AI | Anthropic API (Claude), tool calling |
| Rate limiting | Upstash Redis |
| Bot protection | Cloudflare Turnstile |
| Email | Resend |
| Drag and drop | dnd-kit |
| Tests | Vitest (unit), Playwright (e2e) |
| Errors | Sentry |
| CI | GitHub Actions: typecheck, lint, test |

### Data model

| Table | Key columns | Notes |
|---|---|---|
| workspaces | id, name, timezone, opening_hours | One per business |
| members | workspace_id, user_id, role | Owner or staff |
| staff | workspace_id, name, colour, working_hours | People who take bookings |
| services | workspace_id, name, duration_min, buffer_min, price_pence | Integer pence |
| customers | workspace_id, name, phone, email, notes | Unique per workspace on phone and email |
| bookings | workspace_id, customer_id, staff_id, service_id, starts_at, ends_at, status | Exclusion constraint prevents double-booking |
| messages | workspace_id, customer_id, direction, channel, body, status | Feeds the timeline |
| ai_events | workspace_id, feature, input, output, model, tokens, decision | AI audit trail |
| security_events | workspace_id, type, ip_hash, user_id, detail, created_at | Blocked sign-ins, rate-limit hits, bad signatures |
| idempotency_keys | key, workspace_id, result, expires_at | Prevents duplicate bookings |

Every table has `workspace_id` and an RLS policy limiting access to members of that workspace.
IPs are stored hashed.

### AI Inbox flow

1. A message arrives: pasted in the UI or posted to `POST /api/inbound/[channel]` (signed).
2. It is stored in `messages` before any AI runs.
3. Claude parses it as untrusted data with one read-only tool schema.
4. Zod validates the result; plain code finds 3 free slots.
5. The UI shows a pencilled stub; accepting it creates the booking in one transaction and logs the decision.

### Folder structure

```
src/
  app/                    routes only
  features/
    <feature>/
      data/               repository, zod schemas, types
      api/                server actions (auth + validation -> use case)
      use-cases/          one file per business operation
      components/
      hooks/
      index.ts            public entry point
  shared/
    components/  hooks/  lib/{ai,db,security,validation}  types/
tests/e2e/
```

Features: bookings, availability, customers, inbox, messages, command-bar, demo.

### Code rules

- Max 150 lines per file; one job per function.
- Features import each other only through `index.ts`; shared code lives in `shared/`.
- Backend: UseCase per business operation, Repository for data access, thin server actions.
- Frontend: container/presentational split, custom hooks for stateful logic.
- Every use case and hook has a Vitest test (happy path + an edge or error case).

## 5. Security

Limiting by IP alone fails because attackers rotate IPs, so limits also key on the target:
the account, the phone number, the workspace or the slot.

| Threat | Defence |
|---|---|
| Password guessing from one IP | 5 failed sign-ins per IP per 15 min |
| Password guessing across many IPs | 10 failures per account per hour, then cooldown and owner alert; generic error message |
| Bots on the public booking page | Turnstile, honeypot, 3 bookings per phone/email per day, `pending` until email-confirmed (15 min) |
| Slot squatting | Max 2 pending bookings per phone/email |
| Distributed floods | Global per-route limits, Vercel Firewall, 16 KB body limit |
| AI cost abuse | Per-workspace daily budget, per-user limits, input cap |
| Forged or replayed webhooks | HMAC signature + 5-minute timestamp window + single-use nonce |
| Duplicate submissions | Idempotency keys + Postgres exclusion constraint |
| Stolen session | Short-lived tokens with refresh rotation; sign out everywhere (stretch) |
| Prompt injection | Customer text as data; no write tools; human approval; CI test |
| Cross-tenant access | RLS + `requireMember()` + UUIDs; e2e test as a second workspace |
| XSS, clickjacking | No raw HTML rendering; CSP, `X-Frame-Options: DENY`, HSTS, `Referrer-Policy` |
| CSRF | Origin checks on server actions; signed webhooks only |

Each defence is listed in `SECURITY.md` with the test that proves it.

## 6. Delivery

All work goes through a branch and a pull request into a protected `main`, with small,
conventional commits that each pass typecheck, lint and tests.

| # | Branch | Contents |
|---|---|---|
| 1 | chore/project-setup | Next.js, TypeScript strict, lint, Prettier, folder skeleton |
| 2 | chore/ci-and-hooks | GitHub Actions, editor hooks |
| 3 | feat/design-tokens | Tailwind tokens, fonts, base layout |
| 4 | feat/db-schema | Drizzle schema and migrations |
| 5 | feat/rls-policies | RLS + tenant isolation test |
| 6 | feat/seed-data | Dental practice seed + demo reset |
| 7 | feat/availability-engine | Pure availability and clash logic, tests first |
| 8 | feat/booking-actions | Create, move, cancel + exclusion constraint test |
| 9 | feat/stub-component | The ticket stub |
| 10 | feat/day-ribbon | Ribbon, now line, drag and keyboard reschedule |
| 11 | feat/customer-timeline | Customer card and timeline |
| 12 | feat/ai-client | Anthropic client, ai_events, injection guard |
| 13 | feat/ai-inbox | Inbound route, parsing, pencilled proposals |
| 14 | feat/outgoing-messages | Reply drafter, Resend, message log |
| 15 | feat/command-bar | Previewed AI commands |
| 16 | feat/demo-sandbox | Try-the-demo sign-in, nightly reset |
| 17 | test/e2e-flows | Playwright for the main flows |
| 18 | docs/readme | README, screenshots, architecture notes |
