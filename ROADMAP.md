# GutterMade product roadmap

Updated December 17, 2026 · Source reviewed at [6b32dfe](https://github.com/B8N4S8N/gutter-made-app-gpt/tree/6b32dfe815225f6cbef2af4c7464aad20efe7243)

**Next build** — Take one $199 test cleaning from verified payment through one contractor claim, evidence, homeowner approval and a reconciled test transfer. Repeat at $249 and with a dispute. Target a working sandbox in several days. External approvals and production readiness have separate timelines.

[Referral rules](#referrals) · [Ryan’s setup](#owner) · [Build sequence](#build) · [Memberships](#plans) · [Feature backlog](#backlog)

## Current state

Checked means code exists in the reviewed revision. Deployment, database state, credentials and live transactions remain unverified. Close future items with a PR, test evidence and environment. Record changed decisions at the bottom.

- [x] [Authentication](src/app/auth/actions.ts) and [migrations](supabase/migrations) for Supabase profiles, owner invitation, contractor companies and access policies.
- [x] [Dashboard](src/app/dashboard/page.tsx) for homeowner requests, address and map pin, contractor radius, availability, story eligibility, owner review and coverage checks.
- [x] [Company CRM](src/app/company/page.tsx) with contacts, lead stages, next actions, estimates, printable invoices and offline receipts.
- [x] [Checkout](src/app/dashboard/pay.ts) and [Stripe callback](src/app/api/stripe/route.ts) foundation. Covered requests can start card checkout. Signed completion checks the session, amount and currency before marking payment. This is only the collection side.
- [x] [Contractor page](src/app/contractors/page.tsx) with [five calculators and eight walkthroughs](src/app/contractors/calculator.tsx). Simulated examples, not recordings or proof of active paid features.
- [ ] Verify signup through payment in an isolated preview. Replace the fixed production checkout return URL with a trusted environment setting. Check the email callback uses the matching environment.
- [ ] Build dispatch, private job communication, media, approval, payout, subscription enforcement and rewards below. [Advisor issue #1](https://github.com/B8N4S8N/gutter-made-app-gpt/issues/1) tracks the upgrade flow.

<a id="referrals"></a>
## Referrals

**Proposed pilot, awaiting owner approval.** One personal link and QR code per eligible account, e.g. /r/ryan. The visitor chooses Book a cleaning or Join as a contractor. Show the terms before signup. Keep referring available to both audiences, independent of paid tier.

| Event | Referred person | Referrer | When earned |
| --- | --- | --- | --- |
| First qualifying cleaning | $5 credit toward their next cleaning | $5 GutterMade credit | After completion, settled payment and review window with no open dispute |
| First paid contractor subscription | Normal plan and benefits | 10% of qualifying subscription fees for the first six billing months | As each monthly payment clears, after refunds and credits |
| Click, free signup, cancellation or unpaid invoice | No reward | No reward | Track conversion only |

Homeowner credits apply to cleanings. Contractor credits apply to membership dues. No cash withdrawal in the pilot. For a referrer with no bill, display the unused balance and measure whether a future cash option is worthwhile. Contractor referrals earn nothing from job volume, payouts, processing fees, taxes or other referrals. A $99 subscription produces $9.90 per full paid month, up to $59.40 over six at that price. A downgrade to $19 produces $1.90 that month. Skipped months pay zero and do not extend the window.

**Margin check.** On a $224 example with a 90% contractor share, $201.60 goes to the contractor. Assuming 2.9% + $0.30 domestic card processing, $15.60 remains. Reserve both $5 credits at face value and $5.60 remains before Connect, support, acquisition, refunds and infrastructure. The $99 monthly fee adds $4.95 per job at 20 jobs, $0.99 at 100. Count it once per account. Do not treat it as guaranteed funding for every referred job. Compare against actual [card](https://stripe.com/pricing) and [Connect](https://stripe.com/connect/pricing) fees. Limit pilot exposure by market and budget. Pause new offers if contribution turns negative, honor earned credits and track repeat bookings versus a comparison cohort.

- [ ] Attribute the first valid link for 30 days, allow manual code entry before signup and lock one sponsor per new account. Carry attribution through email verification, app installation and checkout. Do not expose personal data in URLs.
- [ ] Issue one first-conversion offer per new customer or company. Prevent self-referrals, circular referrals, duplicate companies, artificial split orders and promo stacking. Flag shared payment or address matches for human review.
- [ ] Store immutable referral, offer version, source invoice/job, beneficiary, amount in cents and unique event key. Move pending → available → redeemed or reversed. Retry duplicate webhooks without double awards. Freeze disputed entries and reconcile partial refunds proportionally. Handle already-spent reversals through review.
- [ ] Apply one cleaning credit per eligible booking. Calculate contractor share on the original service price. Show customer credits separately. Never deduct incentives from technician pay. Set redemption and expiry terms before enrolling users.
- [ ] Dashboard shows link, QR, signups, qualifying conversions, pending balance, released credits and reason for holds. Owner sees campaign costs, abuse flags, approval history, repeat rate and net contribution by market.
- [ ] Test two competing links, expired link, repeated signup, reactivation, failed renewal, cancellation, refund after credit use, duplicate delivery and a referred contractor upgrading via payout. A subscription funded from payout counts once when settled.

<a id="owner"></a>
## Ryan’s setup checklist

Reuse existing accounts first. Put secrets in the appropriate Vercel environment or a private local environment file. Never paste credentials in issues, commits or chat. Mark configured by environment and date, without recording values.

| When | Owner action | Engineering can proceed when |
| --- | --- | --- |
| Today | Confirm GitHub main, Vercel preview and production projects, domain control, support mailbox and pilot ZIP codes | Preview URL and approved redirect origins known |
| Today | Confirm isolated Supabase test project, owner email and two test contractors plus homeowner. Check NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and server-only SUPABASE_SERVICE_ROLE_KEY | Test users can verify email and sign in separately |
| Today | In Stripe test mode confirm STRIPE_SECRET_KEY, register the preview /api/stripe endpoint for checkout.session.completed and configure its STRIPE_WEBHOOK_SECRET. Enable Connect testing and create test recipients | Signed test event arrives and a test recipient can receive transfers |
| Today | [Verify a sending domain](https://resend.com/docs/dashboard/domains/introduction), add the DNS records Resend supplies, create a [sending key](https://resend.com/docs/dashboard/api-keys/introduction), select From and Reply-To addresses | Proposed RESEND_API_KEY and EMAIL_FROM configured for preview, test inbox provided |
| Before field test | Choose number provider, test business number, approved SMS use cases, voicemail timeout and human fallback. Pick a routing provider and AI budget | Test numbers, restricted map credentials, server-side AI credentials and spend limits available |
| Before money moves | Confirm company and banking details directly with Stripe, marketplace funds flow, refund liability, credential checks, insurance, service terms, privacy, recording and retention rules | Owner signs off on one pilot market, escalation contact and rollback process |
| Before promotions | Approve five plan prices, included usage, billing day, overages, cancellation rules, referral amounts, eligibility, budget and margin floor | Versioned offer terms and feature flags approved |

Only the Supabase and Stripe names above are already referenced in the reviewed app. Use local fixtures, captured test events and a mail preview while providers are pending. Keep live sends, money movement and location tracking disabled in test.

<a id="build"></a>
## Five-day sandbox sprint

Engineering owns unchecked build items. Days are sequencing targets. If a dependency slips, keep the simulator running and leave the live integration unchecked.

### Day 1 — Booking and payment integrity

- [ ] Run npm ci, npm run lint and npm run build. Apply pending migrations in order to an isolated database. Seed eligible, unavailable, unapproved and out-of-radius contractors. Verify cross-company reads and writes fail.
- [ ] Fix checkout return origins. Validate story count, address, pin and amount on server. Protect paid and in-checkout records from deletion. Show a no-coverage waitlist with permission to notify instead of taking payment.
- [ ] Add job history, event deduplication and retryable notifications. Reconcile abandoned sessions, payment arriving after coverage changes and refund requests. Separate payment state from work state.
- **Pass** — Uncovered homes cannot pay. One successful payment creates one dispatchable job even when events arrive twice or out of order.

### Day 2 — Matching and recovery

- [ ] Enforce verification, availability, heights, 5–100 mile coverage, branch and crew eligibility, active assignments, daily and monthly limits on the server. Hide the exact address until assignment.
- [ ] Offer a nearby on-shift crew a five-minute exclusive hold using fresh opt-in location. Accept or pass. Never auto-accept based on headquarters. Expire stale holds and fall back to normal dispatch.
- [ ] Make acceptance atomic. Save agreed payout, tier version and deadlines. Notify homeowner with technician name, 48-hour expectation, business call and message buttons. Allow scheduling requests.
- [ ] Pilot a configurable five-hour scheduling confirmation deadline and 48-hour completion clock from acceptance. Warn before timeout. Send missed work to priority rescue outside early-access windows. Keep original customer promise visible. Escalate when no replacement exists.
- [ ] Support weather, unsafe work, bad access, emergencies and homeowner reschedules with evidence, revised deadlines and owner review. Track reliability separately from approved exceptions.
- **Pass** — Two crews race, one wins. Expired holds release. A missed deadline reassigns without duplicate charges, stale access or two payouts.

### Day 3 — Field experience

- [ ] Job-specific messaging with role checks, read status, owner escalation and delivery retries. Send accepted, scheduled, en route, delayed, complete and review notices through an event queue. Separate service messages from marketing consent.
- [ ] Mobile camera or multi-select gallery, labeled before and after sets, narrated walkaround video, captions and issue markers. Compress and resize, preserve inspection detail, strip unnecessary metadata, retry interrupted uploads and show progress.
- [ ] Private storage, short-lived access, retention and deletion jobs. Test large uploads and poor reception. Aim for generous photo counts while measuring cost before promising unlimited storage.
- **Pass** — A contractor can resume a failed upload, submit evidence and request approval. Only authorized participants can view it.

### Day 4 — Approval, disputes and payouts

- [ ] Require completion evidence. Start a 72-hour review period on documented delivery. Allow approval, issue reporting and rework. Suspend release for open disputes. Log manual overrides.
- [ ] Connect onboarding and payout capability checks. Track gross, fees, contractor obligation, transfer, refund and reversal in cents. Separate transfer initiation from bank payout. Reconcile provider events and retry failures safely.
- [ ] Owner queue for unclaimed jobs, disputes, refunds, verification expirations and failed transfers. Include filters, accountable operator, reason and timestamp.
- **Pass** — Approval and timeout racing each other produce one transfer. A dispute blocks release. Failed transfer can be recovered without paying twice.

### Day 5 — Billing and pilot rehearsal

- [ ] Centralize pricing, entitlements and usage counters. Test renewals, credits, failed payments, downgrade timing and cancellations. Run the advisor in recommendation-only mode before enabling deductions.
- [ ] Run both home heights, all roles, two simultaneous claims, disputed completion, refund and payment retry. Use accelerated test clocks. Compare ledger totals with Stripe test records.
- [ ] Verify mobile and desktop accessibility, error alerts, backups and restore, rate limits, redacted logs and emergency switches for dispatch, payments, campaigns and rewards.
- **Pass** — Record test IDs, screenshots, environment and failures in a release issue. Pilot with invited crews in one market only after owner approval. Monitor time to claim, on-time rate, disputes, payout errors and contribution per job.

<a id="plans"></a>
## Memberships and payout advisor

Current calculator assumptions. Paid entitlements require implementation and owner approval.

| Plan | Monthly | Contractor share | Daily / monthly | Access | Proposed differentiation |
| --- | ---: | ---: | --- | --- | --- |
| Free | $0 | 50% | 1 / 10 | Standard | Solo CRM, manual follow-ups, no AI |
| Hustler | $19 | 60% | 2 / 20 | 1 hour early | Email and text campaigns |
| Pro | $39 | 70% | Unlimited | 2 hours early | Three users, AI receptionist |
| Elite | $69 | 80% | Unlimited | 2 hours early | Routing and crew reporting |
| GutterGod | $99 | 90% | Unlimited | 2 hours early | Unlimited users, three locations, $5 per additional location |

- [ ] Confirm daily reset timezone, billing-cycle boundary, active-job limits, branch access, phone/AI allowances and fair-use rules. Unlimited eligibility never guarantees volume.
- [ ] Compare staying put and every higher plan before acceptance. Use local demand, completed and reserved work, acceptance rate and remaining days. Show guaranteed job math separately from projected earnings. Suppress repeat prompts and recommend staying put when appropriate.
- [ ] Six completed Free jobs leave 14 on Hustler. No reset or retroactive raise. Each ten-point increase adds $19.90 or $24.90 per future cleaning. Separate higher share from additional capacity.
- [ ] On a $249 offer, Free pays $124.50. GutterGod pays $224.10 less $99 = $125.10. On $199 it pays $80.10 after membership versus $99.50 on Free. Never claim the first job always covers the upgrade.
- [ ] Explicit opt-in, recurring cost, next charge, paid-plan credit, cancellation terms and equal access to decline. Collect once from settled payout. Define failed-job behavior before activation. See [issue #1](https://github.com/B8N4S8N/gutter-made-app-gpt/issues/1).
- [ ] Independent CRM work uses contractor-set quotes and invoices. Model card payments at 5% plus $1 including processing. Log cash/check free. Never add that fee to marketplace jobs.

<a id="backlog"></a>
## Feature backlog after the sandbox

### Operations and trust

- [ ] Separate homeowner, technician, company owner, branch manager and platform admin dashboards. Invite crew, scope permissions by branch, revoke access and audit sensitive actions.
- [ ] Allow CRM use independent of marketplace review. Verification assistant checks identity, business registry, insurance, duplicates and applicable credentials by service and jurisdiction. Save evidence and expiration dates. Clear low-risk cases under approved rules, request missing facts or route restrictions to human review. Recheck material edits.
- [ ] Verified-job star ratings, review requests and permission to feature strong local crews in ads. Review communication quality with consent, evidence, appeal and human decisions before penalties.
- [ ] Nationwide contractor signup with local availability, waitlist conversion, supply heatmap, regional feature switches and reconciliation exports for a small operating team.

### Communications and retention

- [ ] Business number rings technician first for configurable seconds, then low-latency AI receptionist. Handle interruptions, clarify address and story count, check schedule, offer human handoff and create a callback when uncertain.
- [ ] Homeowners can dial the business line externally. Contractors call through the app. Keep authorized call history and messages tied to job records. Gate recording and transcription on notice and consent. Provide a no-recording path.
- [ ] Voice debrief drafts roofline observations, access notes, maintenance dates and customer-confirmed tags. Review before saving. Avoid inferring personal characteristics from appearance, vehicles or property.
- [ ] Resend email, opt-in SMS, personalized imagery and editable copy, previews, test sends, scheduled campaigns, unsubscribe, suppression, bounce processing, frequency limits and stop-on-booking rules.
- [ ] Examples include a spring follow-up on a fall estimate, a Veterans Day offer for self-identified opted-in customers, Valentine’s Day and Christmas in July. Track replies, bookings and repeat revenue.
- [ ] Seasonal and recurring cleanings, maintenance reminders, route grouping, crew calendars, overdue invoices, referral attribution and branch-level performance.

### Product presentation

- [ ] Mobile-first installable PWA, push preferences, deep links and offline drafts. Separate sign-in, Book Now and Partner With Us paths. Keep homeowner pricing visible and the black, orange and white identity consistent.
- [ ] Explore rainy roofline, clogged gutter, cleanout and logo scroll sequence with reduced motion and fast fallback. Track consent-aware funnel steps, scroll depth and abandonment without capturing customer text.
- [ ] Replace preview sequences with short recordings of working test flows. Show the contractor problem, outcome and actual action. Use zooms, pans, optional sound, captions, pause/replay and viewport playback. Refresh recordings with seeded data after UI changes.

## Decision history

- Launch scope is fixed-price gutter cleaning at $199 / $249. Earlier $149 / $199 pricing and broader trade services are archived. Repairs, installation and chemical roof work stay outside marketplace dispatch.
- Five plans replace the four-plan model. The earlier $14, $29 and $49 tiers and 75% ceiling are historical. Validate the $99 / 90% model against actual processing, acquisition, support and media costs.
- Earlier referral ideas included $20 off, 5% of job value and 30% recurring subscription commission. Keep these disabled pending margin and retention evidence. The smaller pilot above is a proposal.
- Preserve one-off booking first. Recurring service, broader referral partnerships and additional service categories need separate economics and eligibility review.
- For each change, append date, decision, reason, owner and PR. Keep the current table synchronized with calculator, billing and public copy.
