# Security

Adnexium Dental CRM holds UK patient records, which count as special category data under UK GDPR.
For each threat below: the defence in place, and the test that proves it works.
Tests marked *(db)* run with `pnpm test:db` against a real Postgres database. Every other
test runs with `pnpm test`.

## Reporting a problem

Please email the maintainer rather than opening a public issue. We will reply within
two working days.

## Threats, defences and proofs

### Accounts and access

| Threat | Defence | Proof |
|---|---|---|
| Someone joining a practice they weren't invited to, or taking over a team | Only the owner invites (RLS). An invite link holds 256 random bits, is stored only as a hash, works once and for 7 days, and only for the invited email; inviting the same address again revokes the old link. Nobody can be invited as an owner: owners are made by promotion, never by a link that could be forwarded. Roles are changed only by the owner, never your own, and the last owner can't be demoted or removed. Making an account from an invite is limited per IP. | `settings/data/invites-repo.db.test.ts`: staff and outsiders can't see or create invites, no owner invites; `auth/use-cases/accept-invite.test.ts`: wrong email and second practice refused; `auth/data/invite-repo.db.test.ts`: a link works once; `settings/use-cases/manage-team.test.ts`: last owner kept |
| Password guessing from one machine | At most 5 failed sign-ins per IP in 15 minutes. Every failure gets the same message: "wrong email or password". | `auth/use-cases/sign-in.test.ts`: locks an IP after 5 failures, even across different accounts |
| Password guessing from rotating IPs | At most 10 failed sign-ins per account in an hour, whatever the IP. When the lock starts, the account holder gets one email, and the lock is logged as `account_locked`. | `sign-in.test.ts`: locks an account after 10 failures from rotating IPs; alerts the account holder once, as the account locks |
| Using the lock email to probe or spam addresses | The email goes only to an address that has an account, and is sent after the response, so response timing reveals nothing. | `auth/data/account-repo.db.test.ts` *(db)* |
| Sign-up bots and spam | Bot check (Turnstile), a hidden honeypot field, at most 5 sign-ups per IP per hour and 3 per email per day. If the email is already registered, the answer is the same as for a new one. | `auth/use-cases/sign-up.test.ts` |
| A new account reaching patient data before approval | An account with no practice is sent to `/pending`. A practice exists only after a platform admin approves the request. Applicants can read their own request and nothing else. | `require-member.test.ts`; `access-request-repo.db.test.ts` *(db)*; `decide-request.test.ts` |
| Approving a request twice, or approving one already turned down | The request row is locked while the decision is made, and only a pending request can be decided. | `decide-request.test.ts`; `admin/data/requests-repo.db.test.ts` *(db)* |
| Abuse of the shared demo | "Try the demo" signs in with credentials kept on the server, at most 20 times per IP per hour (logged when blocked). The sandbox holds made-up patients only and `pnpm db:reset-demo` restores it every night. | `demo/use-cases/enter-demo.test.ts` |
| Ordinary users finding the admin area | `/admin` answers 404 unless the user is listed in `platform_admins`. Users cannot add themselves to that list. | `access-request-repo.db.test.ts` *(db)*: cannot insert into `platform_admins` |

### Practice and patient data

| Threat | Defence | Proof |
|---|---|---|
| One practice reading another's data | Every table has row level security, and every request runs as the signed-in user. Every server action calls `requireMember()`. | `shared/lib/db/rls.db.test.ts` *(db)* |
| Medical records read or changed without a trace | Every view and change is written to `record_access_log`, which is append-only. A patient with medical records cannot be hard-deleted; a patient who leaves is archived, and a trigger logs who archived them. | `patients/data/medical-repo.db.test.ts` *(db)*; `archive-repo.db.test.ts` *(db)* |
| Reception staff reading clinical records | Roles: owner, clinician, nurse, receptionist. Medical history, tooth chart and treatment notes are for the clinical team only, enforced by RLS (`has_clinical_access`) as well as in the app. Reception sees allergy alerts but cannot change them. | `permissions.test.ts`; `patients/data/clinical-access.db.test.ts` *(db)* |
| Double booking | A Postgres exclusion constraint on (clinician, time range), plus an idempotency key on each booking request. | `shared/lib/db/bookings.db.test.ts` *(db)*; `create-booking.test.ts` |

### Public pages and requests

| Threat | Defence | Proof |
|---|---|---|
| Public booking abuse | Bot check and honeypot. At most 3 requests per day per phone and per email. At most 2 unconfirmed bookings per patient, each held for 15 minutes until confirmed from the email link. | `public-booking/use-cases/request-booking.test.ts`; `confirm-pending.db.test.ts` *(db)* |
| Inbox flooding or impersonation from the website form | Bot check and honeypot. At most 3 messages per day per email and 10 per IP. Messages are labelled "Website form" because the sender is unverified; replies go to the email already on the patient's record, never to the address typed, and Molly can only suggest. | `public-booking/use-cases/send-practice-message.test.ts`; `inbox/data/reply-repo.db.test.ts` *(db)* |
| Malicious or oversized photo uploads | Owner only, by role check and by RLS. The browser re-encodes the photo (dropping metadata such as location); the server trusts neither the file name nor its claimed type and reads the first bytes: JPEG, PNG or WebP only, never SVG. 300 KB limit on that one route, 16 KB everywhere else; the database repeats both checks. Photos are served with `nosniff`. | `practice/use-cases/set-clinician-photo.test.ts`; `shared/lib/images/image-type.test.ts`; `request-guards.test.ts`; `practice/data/photo-repo.db.test.ts` *(db)* |
| Floods and oversized requests | Per-route limits in `src/proxy.ts`. Bodies are capped at 16 KB. Writes are accepted only from our own origin. | `route-limits.test.ts`; `request-guards.test.ts` |
| Script injection and clickjacking | A CSP with a fresh nonce on every request, `X-Frame-Options: DENY`, HSTS, `nosniff` and a referrer policy. User and AI text is never rendered as HTML. | `csp.test.ts` |
| Open redirects after sign-in | The `next` parameter must be a path on this site. | `request-identity.test.ts`: keeps a same-site path |

### AI

| Threat | Defence | Proof |
|---|---|---|
| Prompt injection through patient messages | Message text is wrapped and labelled as data. The model gets read-only tools and returns a proposal, which is checked with Zod. Nothing is written until a person clicks Accept. | `inbox/use-cases/propose-from-message.test.ts`: keeps an injection attempt inside the data wrapper and books nothing |
| AI cost abuse | A daily budget per practice and a limit per person, a cap on input length and a small output cap. | `shared/lib/ai/ai-budget.test.ts`; `propose-from-message.test.ts` |
| Patient data sent to the AI, or Molly used to read or change records | Molly only works out what is being asked: the model gets the question and the list of treatment and clinician names, never patient records or results. Its answer must be one of a fixed set of read-only lookups (checked with Zod), which code runs as the signed-in person under RLS. Medical history still needs a clinical role, and opening a patient through Molly is logged like opening the record. The AI log stores the question's length, never its text or a patient's name. Suggestions need no AI call at all. | `assistant/use-cases/read-question.test.ts`: rejects a "delete" lookup, keeps an injection inside the wrapper, logs no name; `answer-question.test.ts`: reception gets no medical history |
| Patient data leaking into error reports | Sentry stays off until a DSN is set (EU region). Bodies, cookies, query strings, database values, local variables and user details are never collected; each event is scrubbed again before it is sent. No session replay. | `monitoring/scrub.test.ts`; `sentry-options.test.ts`; `csp.test.ts`: Sentry is reachable only when switched on |

## Not built yet (known gaps)

- **Webhooks.** WhatsApp is simulated, so there are no inbound webhooks yet. The first one
  will need an HMAC signature, a timestamp no older than 5 minutes and a single-use nonce,
  with a replay test.
- **Two-factor sign-in, and "sign out everywhere".** Both are planned.

## Logging

Blocked sign-ins, locked accounts, rate-limit hits and failed bot checks are written to
`security_events`. IP addresses and emails are stored only as salted hashes. Members
cannot read or change this log. Passwords, tokens and message bodies are never logged.
