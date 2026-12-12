# MyBucket — Master Implementation Plan

## Transaction deletion feedback (#313)

- Show a distinct completion status and replace the disabled review button with an empty-selection message when no transactions match.

## Removing accounts from active use (#312)

- Owners can remove an eligible account regardless of its balance or transaction history. Keep the record for historical names and bookkeeping while excluding it from active balances, new movements, and the plan account count.

## Bank link balance choices (#311)

- An existing independent account can become a bank-linked payment method with the same currency even if it has transaction history. Show the bank balance and require a choice to add a positive independent balance to the bank or confirm it was already included. Apply the selected balance and link atomically.

## Linking existing payment methods (#310)

- Allow zero-balance independent wallets and debit cards with history to link to a bank in the same currency, including conversion of an existing Other Method to a linked wallet. New transactions use the current bank link. Historical transactions retain their original balance targets, and changes that would affect a former independent balance are blocked.

## Ad category controls (#309)

- Separate the add form from the category list. Rename or archive an active category directly from its row. Display the selected name in the archive confirmation and show archived categories with a restore action. Both localized names remain required.

## Offer category management and ordering (#308)

- Public offer categories rank by live ad count, then by the latest live ad start date, and alphabetically in the current language for empty categories.
- Admins add, rename, archive and restore bilingual categories. Stable category IDs preserve existing ad links. Archived categories stop accepting new selections and remain discoverable while they have live ads.

## Rejected ads in My Ads (#307)

- Show the rejection status and reason together. Owners can delete a rejected ad and its uploads after confirmation. Removing a rejected free ad does not update the approval waiting-period ledger.

## AI analysis diagnostics (#306)

- Record model, elapsed analysis time, and outcome in server logs without financial text. Update the last successful analysis only after accepting a usable response. Provider token usage continues to track returned usage metadata.

## Provider-neutral AI wording (#304)

- The app uses «الذكاء الاصطناعي» and “AI” in user-facing screens, plan descriptions and errors. The admin model picker displays readable model labels while preserving the original identifiers used for configuration and monitoring.

## Pro entry fallback (#303)

- A server-confirmed Gemini failure during entry analysis unlocks that account’s existing Pro additional-entry allowance for the Cairo day. Failed inquiries do not unlock transaction saves. The original quota counters still apply, and the app distinguishes unavailable service from exhausted Gemini attempts.

## Visitor trial and first expense activity (#302)

- Count a browser once per Cairo day when it successfully adds a transaction in the guest demo. Sample data and admin simulations are excluded. The event shares the daily visit record and carries no financial fields.
- Record the first saved expense atomically with the real expense. Accounts with an expense already on file at their first tracked save are excluded. Record an authenticated return only on a later Cairo date.
- The admin site-visits card shows the guest trial count and first-expense cohort on the selected date, including how many in that cohort returned at any later date. Refresh is manual. Tracking starts at release and does not reconstruct earlier activity.

## Ad upload activity (#301)

- The admin summary includes media uploaded during direct administrator edits without charging those edits against the upload allowance. Totals follow the Cairo date when the upload was authorized and include payment receipts.
- The summary distinguishes requested uploads, verified files, cancellations, and accounts at the daily limit. The upload control shows its current state and prevents new authorizations while paused.

## Advertiser edit requests (#300)

- A signed-in advertiser can submit two edit requests per live ad. A rejected request still counts. One request can await review at a time.
- The live version remains public through the original end date until the administrator approves the proposal. Approval applies editable text and media to the same ad and preserves its tier, payment, schedule, engagement and VIP push record.
- The administrator retains unlimited direct edits on their own ads.

## Edit own ads from My ads (#299)

- The administrator can edit submitted ads belonging to their signed-in account while they are available in My ads. The existing ad form loads the current content and lets the administrator keep, replace, or remove media.
- The gateway updates the same ad and preserves its approval, publication window, engagement, payment, and receipt. Saving never queues a VIP push. The existing cleanup job removes unused uploads and replaced media.

## Daily site visits (#298)

- The admin dashboard shows unique browsers by Cairo date, including visitors without a Google account. Multiple opens in the same browser count once per day. Different browsers or cleared browser storage can count separately.
- The existing gateway records a daily hash of a randomly generated browser ID and restricts access to aggregate counts to the administrator. Collection starts when the new version is live.

## Opt-in VIP push notifications (#296)

- The offers landing page requests permission only on an explicit click. Browsers enroll with a per-device credential through the existing gateway, with no Google account requirement. Opt-out removes the Firestore enrollment.
- VIP ads publish immediately on approval and the approval queues one background FCM campaign, processed in batches. New requests choose paid days. Pending legacy requests with future dates require explicit administrator confirmation, and approval preserves their original schedule for audit, exact duration and locked amount.
- Admins can see saved campaign progress, exhausted delivery failures, and interrupted campaigns in the approved VIP list. The existing Refresh button reads the latest status. The last batch must be processed before completion is recorded. No automatic recovery is guaranteed if the Vercel invocation terminates.
- Set `VIP_PUSH_VAPID_PUBLIC_KEY` in Vercel production to the Firebase Web Push public key. The existing Firebase Admin identity needs permission to send FCM messages. No external scheduler or rule changes are needed.

## Featured and VIP contact and media (#295)

- Paid advertisements can store separate call, mobile WhatsApp and Google Maps contact fields. Published actions use validated values, and existing contact details continue to display.
- New ad text cannot include external links. Video limits are 30 seconds for Featured and 60 seconds for VIP, with both browser and verified Cloudinary duration checks. Free still accepts no video. Previously locked paid invoices retain their original content policy.
- Pricing, invoice totals, receipt approval and stored legacy records remain in their existing paths.

## Paid ad pricing settings (#294)

- Ad administration manages daily Featured and VIP rates in the existing Firestore ad policy. An absent pricing configuration uses EGP 100 and EGP 200, respectively.
- Advertisers confirm the server-validated amount before opening InstaPay. A newer rate requires another confirmation before an invoice exists. An existing invoice retains its amount, and older submitted receipts keep their recorded amount.
- A confirmed zero-rate ad goes straight to regular review without a transfer. The invoice link can be reopened by its owner, and expired temporary media upload cleanup preserves confirmed invoice amounts.
- Unrecorded prior transfers can enter exceptional review with a receipt, reference, Cairo time and declared amount. Approval requires a match in the actual incoming-transfer records, and the server checks the first rate change and claims the reference atomically in the shared payment reference index. Unverified claims remain pending.

## Basic-only introductory access (#293)

- The administrator configures a single Basic duration. Access is calculated from the original registration date. Legacy Pro duration fields are ignored and existing Firestore documents are preserved.
- Existing paid terms and manual Basic/Pro grants keep their current precedence. Only server-validated marketer redemption changes the discounted subscription price. Browser and profile prototype codes are not counted as a redemption.

## Free ads policy, phase one (#292)

- Free publication starts on admin approval and lasts seven days by default. Advertisers see the duration before submitting and do not enter dates. The server stores the publication window at approval.
- A free account slot is occupied by an active or pending free ad. After approval, a separate fourteen-day waiting period applies. Admins can edit both values independently. The new waiting setting starts at fourteen days even if the previous policy had a saved interval.
- A free ad accepts up to one image. Admins can return legacy videos for correction. The owner can edit the original details and resubmit with an optional image. A successful correction retains the original text and removes the old video.
- Only Featured and VIP can be favorited. Free likes and the existing paid ad workflow remain available.
- Free ads disappear at expiry, including on already-open public pages. The existing ten-day retention, renewal window and safe deletion policy continue.

## Compact My ads cards (#291)

- Group advertiser details and actions beside the thumbnail to reduce card height.

## Ad thumbnails in My ads (#290)

- Display an owner-only preview using the existing ad image or video poster.

## Advertiser deletion of approved ads (#289)

- Allow owners to delete approved ads before expiry, hide them during deletion, and retry media cleanup before removing Firestore data.

## Subscription plan card clarity (#288)

- Remove the repeated Basic introductory-period badge from the plan card.

## Pro Gemini attempts and additional saves (#287)

- Unlock additional saved transactions once the effective Gemini entry-attempt cap is reached. Valid unconsumed Gemini entry tickets remain saveable. Basic saved transactions and inquiry allowances remain independently metered.

## Saved transactions in subscription settings (#286)

- Show server-confirmed daily saved transaction counts and published allowance by plan. Separate analyzer attempts from saved transactions.

## Continuous voice capture (#285)

- Ask the browser to recognize speech continuously and preserve the latest visible transcript when a speech session ends. Browser restarts keep earlier text.

## Gemini 3.1 Flash-Lite response deadline (#284)

- Allow up to 22 seconds for 3.1 Flash-Lite generation in production and the model activation check, after production logs showed requests hit the 12-second deadline.

## Gemini activation and temporary provider errors (#283)

- Exercise the production analysis request format with synthetic data before activating a model. Retry a production HTTP 503 once within the original deadline and quota reservation.

## Gemini rate limits and model selection (#282)

- Link the app usage dashboard to Google AI Studio for project/model quotas. Offer the lower-cost Gemini 3.1 Flash-Lite through the existing test-and-activate control.

## Subscription card duration and analysis counters (#281)

- Show remaining time for the active grant, paid subscription, or trial; label per-engine counts as analysis attempts.

## Account card access (#280)

- Show Visa and credit-card upgrade prompts only when the account page requires a Pro upgrade. Active Pro users already have both card types in the Add account form.

## Subscription administration review

- Organize the existing Subscriptions card into full-page sections for payment requests, plan settings, free access duration, and analysis limits.
- Allow the owner to edit and save a server-validated draft of Basic and Pro limits, with revision checks and a comparison against the published limits. Drafts have no effect on customer entitlements or subscription copy. The draft preview formats customer-facing allowances with the same formatter as the subscription page. Administrators can edit Arabic and English feature titles and descriptions and their shared order in the same draft.

- Local integration prepares a published-limit reader, an aggregate inquiry ceiling and transactional reminder ceilings. Local publishing checks the saved revision transactionally and records publishing history. Customer subscription pages read the published limits from the gateway. The gateway was deployed ahead of the production Firestore rules. The revised rules close direct creation once the administrator publishes the first plan policy.

- Local report export now supports CSV and browser print/PDF for filtered results, with an authenticated, shared Pro allowance per Cairo day.

- Local gateway writes enforce account and expense-category growth transactionally, including starter categories. Existing records above a new cap remain available. New transaction saves update the daily counter and balances atomically on the gateway. Single-use Gemini tickets distinguish AI-assisted saves. The Firestore review draft closes direct creation when the published policy is enabled, subject to coordinated verification.

## Advertiser checkout page based on CityEve (November 17, 2026 — revision #189)

- Review CityEve `EventPaymentCheckout` from both main and preview; reproduce the full-page payment review structure in My Bucket for featured advertisements: invoice summary, advertiser and schedule, media type, follow-up phone, InstaPay/Vodafone Cash instructions, receipt image picker/drop-zone/preview/remove, and review button. Use the My Bucket green/white identity and Arabic/English responsive layout.
- Route from the featured advertisement preview to `/offers/new/payment` with browser/mobile Back support and in-memory form continuity. Refresh/direct access without a draft shows an explicit return-to-editor screen. Free ads keep their existing not-yet-enabled review workflow.
- My Bucket does not yet have approved featured-ad prices, a server-owned invoice, a configured My Bucket payee or receipt-review submission backend. Checkout is therefore a **clearly labeled, non-collecting preview**: no real amount or account is shown, no receipt is uploaded/stored, and the final submission button is disabled. Do not copy CityEve's transfer number, localStorage submission, or auto-approval logic.
- Receipt selection is local only, restricted to image/jpeg, image/png and image/webp of up to 5 MB. No Firestore, Cloudinary, subscription billing, merchant placement data, or publication rules change. Secure server-owned invoice/pricing and admin approval are separate future work.


## Ad cards: no repeated category label (November 17, 2026 — revision #188)

- The category selected when creating an ad is placement metadata, not part of the customer-facing ad design. The ad creative card no longer renders the category label, in either demo offers or advertiser/reviewer previews.
- The category picker, routing, filtering, demo counts, all advertiser fields, and review logic remain unchanged. No changes to ad data or database configuration.

## Cloudinary advertisement video duration verification (November 17, 2026 — revision #187)

- Admin-only test uploads request Cloudinary Admin API video details with `media_metadata=true`, and validate `video_duration` (fallback to `duration`) as a positive finite number not exceeding 60 seconds.
- Retain owner-only authentication, Cloudinary response signature checks, secure metadata validation, the 25 MB video cap, and fail-closed behavior when duration is missing/invalid.
- Separate the missing video-duration and over-one-minute errors in the admin UI. A failed confirmation retains the pending uploaded file and allows verification retry without uploading a duplicate.
- Include video-upload server regression tests in the production build command; do not change Cloudinary credentials, Firebase rules, ad publishing, or existing media data.

## Header brand icon visibility (November 16, 2026 — revision #182)

- Increase the header brand icon from 24px to 32px on mobile and from 28px to 36px on larger screens. Scale the built-in bucket fallback proportionally; the uploaded Cloudinary icon remains unchanged. Keep existing header layout, branding names, sign-in, and language controls intact.


## Trial access bootstrap (November 2026)

- The five existing authenticated accounts received server-owned `billing/access` documents using their original Firebase Authentication registration times; a read-only audit confirmed five matching records.
- The authenticated `subscription.trialSettings` action ensures a missing access record exists before returning settings. Existing records are validated and never overwritten; an existing billing record without access requires review rather than an assumption about payment. Concurrent creation uses a Firestore transaction.
- Initial setup account saves and default category initialization wait for this bootstrap. Financial reads remain available while it runs.
- This does not deploy Firestore Rules or enable paid plans. Expiry enforcement on Firestore remains pending rule review, tests, and an approved rollout.

## Presence (November 2026)

- Signed-in foreground clients register an independent Realtime Database session for each browser tab or device. Firebase on-disconnect operations remove the session and record the last-seen time and approximate device type.
- The admin user list shows presence and device type when opened or manually refreshed, and last seen in Africa/Cairo time. Unknown devices are labeled as such. If realtime data cannot be read, presence is shown as unavailable; account suspension is separate.
- New versions no longer send the once-per-minute Firestore heartbeat. The older gateway action remains temporarily for already-open old app versions; legacy last-seen timestamps may be displayed without a device type.
- The dedicated Realtime Database rules are in database.presence.rules.json. Presence contains no financial details or individual actions. The realtime rules must be deployed before this app version, and no Firestore rule change is required.

This file is the durable source of truth for the MyBucket project. Update it after every approved phase so work can continue safely across new conversations.

## Repository and workflow

- Repository: `waelcityapp/mybucket`
- Production/work branch: `main`
- The product is still pre-launch, so approved changes may be made directly on `main`.
- Before each implementation: inspect the latest `main` and list the files that will change.
- After each implementation: run TypeScript validation and a production build before pushing.
- Preserve unrelated code and never replace the repository wholesale with an exported prototype.
- Increment the revision only with a tested GitHub upload and display it only to the approved administrator.
- Major workflows use full routed pages; modal dialogs are reserved for small confirmations and minor choices.
- Registration and sign-in are Google-only.
- All product backend operations use the single authenticated `POST /api/gateway` endpoint.

## Google AI Studio reference export

- Original filename: `my-bucket.zip`
- Size: `750806` bytes
- SHA-256: `3a89c7a8c76c71b61efede91e8a12624d3c2a9aa9fc546bd9c381653ab349920`
- Export date: 2026-09-22
- Purpose: design and product-behavior reference only. Do not overwrite `main` with this archive.

### Useful prototype concepts to selectively rebuild

- 10-day base trial and 35-day trial after a valid marketer code.
- Subscription status card and remaining-days indicator.
- Daily AI allowances: 15 smart entries and 5 smart inquiries.
- Dedicated sign-in/onboarding page.
- Home financial overview and quick transaction confirmation.
- Offers and discounts area.
- AI operations dashboard and model routing controls.

### Prototype problems that must not be copied

- Marketer codes and plan rules were exposed in client-side source code.
- Users could write their own billing/subscription documents.
- AI usage was stored in local browser storage and could be reset.
- Gemini usage numbers and model switching were simulated, not connected to the server.
- Prototype offers contained placeholder partners and links.
- The export does not contain the current admin-only page from `main`.

## Agreed business rules

### Trial and marketer codes

- A new account starts with a 10-day free trial.
- A valid marketer code changes the total trial period to 35 days from the original trial start date.
- Applying a code does not restart the trial clock or restore already-used days.
- Each account may apply at most one marketer code.
- Codes are validated only on the server and are never shipped in the browser bundle.
- Subscription status and paid flags are server-owned data; clients may read their own status but cannot write it.

### AI allowances

- Trial/free plan target: 15 AI-assisted transaction entries per day.
- Trial/free plan target: 5 AI-assisted financial inquiries per day.
- Manual entry and deterministic/manual search remain available after AI allowance exhaustion.
- Usage counters must be server-side and shared across all of the user's devices.

### Administration

- Admin email currently approved for the UI: `waelvts@gmail.com`.
- Sensitive admin operations must ultimately be verified on the server, not only hidden in the client UI.
- Marketers are promoted users with a unique code, active/inactive state, wallet, attribution, and commission ledger.
- A marketer-specific rule overrides the general marketer rule and may be scoped to a plan or offer.
- Pausing a marketer never deletes historical attribution or commission records.

### Backend and provider credentials

- The browser never calls Gemini or another paid provider directly.
- One server-side credential per external provider is stored in Vercel; never create a key per feature.
- New backend functions are validated actions inside `/api/gateway`, not new public endpoints.
- Firebase client configuration and Firebase Admin credentials are distinct, but all server secrets remain in Vercel and out of GitHub.

### Product navigation

- Authentication, subscriptions, marketer codes, admin, users, marketers, wallets, reports, transactions, and accounts are full pages with stable routes.
- Existing major modals are replaced incrementally when their feature is edited.
- Admin tools will manage users, subscriptions, marketer codes, allowances, AI routing, and operational reporting.

## Implementation phases

### Phase 0 — Durable plan and source preservation

- [x] Record the project rules, decisions, phases, and Google export fingerprint in this file.
- [x] Keep the Google export as a reference, not as a replacement for `main`.

### Phase 1 — Secure subscription foundation

- [x] Add server-side Firebase identity verification.
- [x] Create a server-owned 10-day subscription on first authenticated access.
- [x] Validate marketer codes from a protected Firestore collection.
- [x] Extend the total trial to the code-configured period (normally 35 days) from the original start date.
- [x] Prevent more than one marketer code per account.
- [x] Deny client writes to subscription and marketer-code records.
- [x] Route subscription and AI operations through one authenticated API gateway.
- [ ] Configure Firebase Admin credentials and matching Firestore database ID in the deployment environment. A live production gateway probe on 2026-09-24 returned `firebase_admin_not_configured` (HTTP 503).
- [ ] Seed the first real marketer code through an approved admin operation in Phase 4.

### Phase 2 — Authentication and subscription experience

- [x] Build the dedicated sign-in page with Google-only authentication.
- [ ] Verify responsive behavior on the deployed site; Google sign-in was tested by the project owner.
- [x] Support Google authentication only.
- [x] Allow marketer-code entry during Google onboarding and retry from the home subscription card.
- [x] Display plan status, trial expiry date, configured price, and remaining days.
- [x] Read an existing server-owned Firestore subscription as a fallback if the gateway fails; never invent trial days locally.
- [ ] Verify live subscription retrieval and code redemption after Firebase Admin credentials and a real marketer code are configured.
- [ ] Inspect and safely migrate any legacy subscription document from the Google export before establishing a fresh trial; preserve valid original start/expiry timestamps and do not treat client-authored marketer flags as verified entitlements.
- [x] Temporarily restore the Google prototype's remaining-days display by reading both legacy Firestore record shapes; if no record exists, anchor the 10-day display to Firebase Auth account creation time.
- [x] Temporarily accept the original prototype marketer codes and calculate 35 days from the original start. Save newly entered codes on the user's own Firebase profile after a successful write, then read them on subsequent visits. These are UI preview fields, not verified subscription entitlements.

### Phase 3 — Enforced AI allowances

- [ ] Record AI usage atomically on the server.
- [ ] Enforce daily smart-entry and smart-inquiry allowances across devices.
- [ ] Preserve unlimited manual entry and manual/deterministic searches.
- [ ] Integrate allowance checks with `/api/ai/interpret`.

### Phase 4 — Subscription and marketer administration

- [ ] Verify administrator privileges on the server.
- [ ] Manage users and subscription overrides.
- [ ] Create, pause, expire, and audit marketer codes.
- [ ] Configure trial length, discount, and redemption limits per code.
- [ ] Add marketer attribution and future commission support.

### Phase 5 — Real AI operations dashboard

- [ ] Record actual model, token usage, latency, success/failure, and fallback events.
- [ ] Configure primary and fallback models from protected server settings.
- [ ] Show real usage and estimated cost; link to official provider billing.

### Phase 6 — Selective design improvements

- [ ] Review and selectively rebuild the home financial overview.
- [ ] Review and selectively rebuild quick transaction confirmation.
- [ ] Improve mobile, desktop, Arabic RTL, and English LTR layouts incrementally.

### Phase 7 — Real offers and advertising

- [ ] Replace prototype offers with database-driven real offers.
- [ ] Add admin management, validity windows, links, and coupon rules.
- [ ] Define visibility for trial, free, and paid users.

### Phase 8 — Payments and launch readiness

- [ ] Integrate the selected payment provider.
- [ ] Activate and renew paid subscriptions securely.
- [ ] Apply marketer discounts and commission accounting.
- [ ] Complete security, mobile, regression, and production-readiness testing.

## Current implementation status

- Current admin-only revision: `#12` (Google reference UI restored by owner request, retaining Google-only authentication and existing Firebase/backend connections).
- Admin-only UI page exists on `main` and is visible to `waelvts@gmail.com`.
- Phase 1 provides the protected backend foundation; Phase 2 now includes Google onboarding, marketer-code entry, and the home subscription status and remaining-days card.
- Vercel build and the gateway runtime's unauthenticated 401 response were verified. Firebase Admin deployment credentials and a real marketer code remain unverified, so the signed-in days counter and redemption still need end-to-end testing.
- The Google export was inspected: its sample marketer codes were validated in the browser and its prototype saved `users/{uid}/billing/subscription` from the client. Old records may exist in the custom Firestore database; their schema uses `tier` and `discountPricePerMonth`, and the Google login handler could also save an `updatedSubscription` wrapper. Preserve any real timestamps during migration.
- Next planned work: add Firebase Admin service account credentials and the matching custom Firestore database ID in Vercel, redeploy, inspect the signed-in user's existing subscription document, then verify real marketer-code redemption.
- The owner deferred backend work. The UI reads the original Firestore subscription directly and calculates remaining days from its dates. The original Google sign-in code accepted a marketer code visually but used stale React auth state during its save callback, while the Firestore save helper swallowed write errors; therefore a previously accepted code may never have been persisted. The existing record may contain only a 10-day trial. For now, re-entering that code writes `prototypeAffiliateCode` to the owner's `users/{uid}` profile; the UI recalculates 35 days from the original trial start and reads it across devices. Treat this client-writable profile field only as prototype display state; never use it to authorize paid features or migrate it as a verified redemption. Before launch, restore server-side code validation and atomic redemption.


## Owner-directed Google reference restoration — 2026-10-25

This section supersedes the selective UI rebuild plan above. The owner explicitly requested restoring everything from the Google export before starting further changes. The source archive `my-bucket.zip` was recovered and its SHA-256 verified against the fingerprint recorded above.

Restored the exported home financial overview, sponsored banner and deals, quick transaction confirmation, subscription card, usage display, account/category/transaction/search screens, settings and original visual styling. Preserved the owner's Google-only authentication requirement, the existing administrator page and administrator-only revision counter, existing Firebase configuration, database contents, deployed rules, provider credentials and authenticated API gateway. No Firebase data or deployed rules were changed during this restoration.

Compatibility differences from the archive:

- Restored subscription UI types are isolated in `src/types/prototypeSubscription.ts`; the gateway retains its current contract.
- `src/services/prototypeSubscriptionClient.ts` adapts existing Firebase records and saved prototype marketer codes to the original UI. Existing trial start/expiry timestamps are preserved. Missing subscription records use the stable Firebase account creation time through the existing client, not the current date.
- The original Google login code saved a result wrapper and relied on stale React auth state. The restored login callback now passes the actual signed-in UID and waits for code persistence. Subscription-card success is shown only after saving succeeds.
- The original exported daily quota callbacks passed a usage object where the helper expects a user ID; callbacks now use the signed-in UID and load that user's saved daily counts.
- The exported history-limit property typo is corrected. Removing an already-recorded affiliate code remains blocked by the existing one-code account rule; the restored UI shows the actual save error instead of a false success.
- Original email/password login options were omitted to preserve the Google-only agreement. Existing backend/AI transport is preserved rather than restoring the export's obsolete endpoint.
- Deals and the AI operations dashboard retain their original sample/simulated content; this restoration does not turn them into live partner offers or actual provider telemetry. The dashboard remains administrator-only.

Validation: TypeScript check and production build passed. Server health returned HTTP 200; an unauthenticated gateway request returned HTTP 401. Static React rendering checked Arabic/English Google-only sign-in, financial overview and subscription/code display. Logic checks covered 10-day trials, a code granting 35 days from the original start (31 remaining after four elapsed days), invalid and duplicate codes, and user-scoped daily usage. Browser visual/mobile checks were blocked: no Chromium binary was installed and the browser download returned an invalid archive. No live Google sign-in or authenticated production database operation was performed.

Next work: the owner reviews the restored interface first, then requests individual changes. Backend completion stays deferred as requested.


## Subscription badge read fix — revision #10, 2026-10-25

The owner reported the home badge stuck on loading after restoration. The adapter discarded Firestore snapshot payloads and started fresh server reads; any failed read only logged an error, leaving the subscription null indefinitely. It now resolves the two delivered billing/profile snapshots directly, including metadata-only cache-to-server changes. Confirmed missing records use the stable Google account creation timestamp; cache-only missing records do not create a new trial. Original ISO dates, Firestore Timestamp values, and the legacy result wrapper are supported. Persisted prototype marketer codes still calculate 35 days from the original start.

The badge displays remaining trial days or `انتهت التجربة` / `Trial expired` at zero days. While the first records are being read, no indefinite loading badge is shown. Failed reads/timeouts produce an explicit retry action rather than an invented expiry; subscriptions can still recover from later listener updates. The subscription listener is separate from financial-data listeners, so retries do not resubscribe or reseed accounts. No live records, Firebase rules, backend transport, or settings were modified.

Validation for #10: TypeScript and production build passed. Mocked Firestore listener regression checks passed for direct snapshot reads without follow-up network requests or writes, 31 remaining days after four elapsed days with a saved marketer code, expired trial, ISO/Timestamp/wrapped legacy records, missing-cache versus confirmed-missing documents, listener errors and recovery, timeout retry, and unsubscribe cleanup. Live signed-in account and browser visual checks were not performed.


## Subscription diagnosis and independent billing read — revision #11, 2026-10-25

The owner's live account still reports a read error after #10. No signed-in owner session is available in this environment, so the actual Firebase error has not yet been observed. Do not claim a live fix based only on fixtures or a successful build.

The listener now accepts a valid billing record containing its own affiliate code or paid status without waiting for the unrelated profile listener. Profile failures do not block a self-contained billing record. A trial without a billing code still waits for the profile, so a saved prototype code is not silently ignored. No fallback days are invented after a denied billing/profile read.

Read failures are now distinguished by billing, profile, date parsing, or account change. The page shows a precise Arabic/English explanation. Only the administrator sees the underlying Firebase/local error code and, for invalid dates, the record's field names (no field values, credentials, or financial data). Timeouts are explicitly identified, and retry remains available. Firebase data, deployed rules, configuration and backend connections remain unchanged.

Next verification requires the owner's actual Firebase error or a successful signed-in read on #11. This remains a live-verification blocker, not proof that permissions or dates are the cause.

Validation for #11: TypeScript, production build, and regression fixtures passed. Checks include the original countdown/date/cache/cleanup cases, a complete billing record surviving profile permission denial, separate billing permission errors, exact invalid-date classification with field names only, no raw error values in UI diagnostics, and paid records resolving independently. Multiple failing read sources are retained in the administrator diagnostic. These checks do not establish the live owner-account error or prove it resolved.


## Header slogan — revision #12, 2026-10-27

Updated the Arabic header slogan to «تنظيم فلوسك أبسط مما تتخيل مع My Bucket» at the owner’s request. Layout, English copy, authentication, subscriptions and connections are unchanged.

Validation: TypeScript validation and production build passed. Header translation binding verified. No server behavior changed.


## Trial details and subscription pages — 2026-10-27

The owner approved dedicated pages for trial details and the monthly subscription. The home status opens /trial, and /subscription displays the regular or recorded-code price. Expired trials cannot be extended by entering a prototype code; subscription discount redemption and payment remain future work. No historical code is inferred when absent from the saved records. Existing Firebase configuration, rules, and user data are unchanged. Client-side checks are not secure entitlement enforcement; backend validation remains required before launch.


## Confirm subscription dates before display

Trial dates are shown as recorded only when obtained from a valid billing record without a profile-code derived expiry. Missing or inferred dates show an unconfirmed state, without inventing a trial duration. Display waits for server-confirmed Firestore snapshots. No user data or Firebase rules were modified. Historical attribution remains unresolved where not recorded.


## Financial save and account isolation — initial phase

Prepared a server-confirmed Firestore transaction for new financial entries, and removed shared local financial state from the active session. Account snapshots must be server confirmed before initialization. Validation used simulated Firestore and build checks; signed-in, multi-account, multi-device and concurrency checks remain required after deployment and before relying on the feature. Editing and deleting transactions and application locking are outside this phase and remain unverified. No legacy browser data or Firebase data was deleted.


## Manual transaction verification

Manual entry requires an explicit account and category. New transactions and balance changes remain atomic, followed by a server read to verify the exact saved transaction before reporting success. The transaction list distinguishes confirmed empty results from loading or read errors. Production Firebase and two-device verification remain pending; no user data or Firebase rules were changed. AI interpretation and querying are outside this phase.


## Cash expense balance check

A new cash expense is rejected inside the Firestore transaction when its amount exceeds the current saved cash balance; the form displays the account balance and no write occurs. Exact-balance expenses remain allowed. Rules for credit cards, other account types, transfers and historical edits are not changed by this request. Live Firebase verification remains pending.

## Balance checks for all accounts — revision #18

New expenses and transfers must not exceed the current server balance of their source account, regardless of account type. Income remains allowed. This applies to new transactions; existing balances and past transactions are not modified.

## Explicit financial account selection — revision #19

New operations require a user-specified source account. AI drafts cannot use a guessed or learned source; an unspecified source is selected in the transaction form. AI-created transfer drafts require explicit source and destination selections.

## AI transaction review — revision #20

AI-created transactions open a full review form at /transactions/new rather than a quick-save card. Users review and edit fields before saving; no financial transaction is created at interpretation time.

## Atomic transaction deletion — revision #21

Deleting a transaction atomically reverses its effect using current server balances: expenses return funds to their source; transfers return funds to the source and deduct them from the destination; income is reversed from its account. If reversal would overdraw an account or account data is invalid, deletion is rejected without changing balances or the record. Repeated deletion does not reverse twice.

## Atomic transaction editing — revision #22

Editing an existing transaction reverses its previous financial effect and applies the new one against current server balances in one Firestore transaction. Stale edits, insufficient funds, invalid accounts and currency mismatches are rejected without partial writes.

## Non-negative balances and legible negative values — revision #26

Account creation and balance edits reject negative or invalid balances. Existing negative balances remain unchanged and are labelled clearly for the user to review.

## Linked payment methods and credit cards — revision #27

New debit cards and wallets may be configured independently or linked to an existing bank account; linked methods display the bank balance without double-counting it. Credit cards have a credit limit and outstanding balance. Transaction records preserve the actual balance accounts so edits and deletions reverse the right records atomically. No direct banking connection is used. Existing accounts are not migrated automatically.

## Initial account setup — revision #29

When a signed-in user has no saved accounts, show a full-page setup for optional bank accounts and cash. Existing accounts are not overwritten or removed by this change. Google sign-in and subscription state remain separate.

## Account settings and usage guide — revision #32

The home screen links to account settings and a full-page usage guide. The guide is also accessible from initial setup and makes clear that saved trial entries are real application records; no financial reset is performed.


Revision #33: Account management exposes account creation and a confirmed reset of account balances. Reset updates balances atomically, preserves accounts and transaction history, and explains its impact on credit balances and later transaction edits.


## Administrator dashboard entry — revision #91

Move the owner-only dashboard shortcut into the Google avatar menu. A dedicated full-page PIN prompt is introduced without a new Vercel backend. For now PIN verification is client-side UX only and is **not an additional server-side security boundary**; Google administrator authorization remains mandatory on existing protected server actions. Failed-attempt limits and one-hour lockout remain deferred until secure server-side enforcement is available.


## Revision #92 — admin avatar link wiring fix

Corrects the admin entry callback binding on the authenticated Header (previously misplaced on AuthPage). Keeps existing PIN page and defers server-side rate limiting.


## Admin console organization — revision #93

Move the existing Gemini AI usage, server connection diagnostic and active model selection card from user Settings to the owner-only Admin dashboard. Keep feedback reports and rating controls under a clearly labeled dashboard entry, and return from Admin to Home instead of Settings. Existing data reset functions remain intact. No backend changes or new administration features are introduced.


## Admin navigation sections — revision #94

The existing administrator dashboard is organized into six selectable sections: Users, Subscriptions, Marketers, Reports, Artificial Intelligence, and System Settings. The first three are clearly marked in development with no fabricated user data or enabled admin controls. Reports opens the existing feedback administration page; AI preserves the existing Gemini usage, diagnostics, and model management widget. System Settings contains the existing diagnostics and current-account data tools, clearly labeled as personal-account operations. No server endpoints, billing rules, data models, Firebase or Vercel configurations are changed. Administrator PIN limitations documented previously still apply.


## Admin full-page navigation — revision #95

The owner dashboard now lists seven cards, adding Ads Management (not yet implemented). Every card opens its dedicated route rather than expanding beneath the grid. Reports goes directly to the existing `/admin/analyzer-feedback` route; AI and System settings retain their current working widgets, and the remaining sections show clearly marked development placeholders. The section Back control returns to `/admin`; browser/mobile history navigation is wired to admin routes. Google account gating and the existing temporary client-only PIN step remain unchanged. No backend, Firebase, ad data or deployment settings are changed.


## Public advertisement creation entry — revision #96

The green plus button beside the offers title is available to ALL visitors (not only administrators). It opens a full-page route `/offers/new`, separate from `/admin/ads` (owner-only advertisement moderation). Visitors can choose a free or premium advertisement, select its category, enter details, add local image previews, and review their draft. This is an interface-only workflow: no ad or image is uploaded or persisted, and no prices, payment, approval, or publishing services are invented. The form transparently explains that publishing is not available until a verified backend and policy are implemented. Existing public offers counts remain based on real published ads only, currently none.


## Context-aware fixed bottom navigation — revision #97

Keep the bottom navigation fixed and visible through both upward and downward scrolling on the main financial pages (Home, Transactions, Search, Categories, Settings and Accounts). Hide it during full-page workflows such as advertisements, login, subscription/trial, guides, admin pages, initial account setup, transaction creation and account editing, as well as open modal forms. Reserve extra bottom space only on screens that display the bar so the final content and controls are not obscured; retain safe-area inset padding. The bar's five existing actions and styling are preserved. No backend or financial data changes.


## User-only bottom settings navigation — revision #98

Rename the bottom navigation label from More to Settings in Arabic and English; it continues to open the existing user Settings tab, never the admin dashboard. Remove the redundant home-header Settings shortcut (which previously opened Accounts instead of user Settings), and reflow the remaining two shortcuts. Remove developer diagnostics from the public Settings page; equivalent technical diagnostics remain available in the owner-only Admin System section. Administrator access remains exclusively in the Google account avatar menu with existing account and PIN checks. Bottom navigation fixed-scroll behavior is unchanged. No changes to Firebase or backend authorization.


## Currency support — #99

19 currencies available in fixed account currency selectors, including first-run setup. The financial overview has a saved currency selector and its calculations are currency-scoped. Transaction filters are independent and results show separate totals by currency. Existing balances and transactions are not converted. Cross-currency transfers remain unsupported by the current balance engine; a future dedicated exchange-rate model is required.


## Transaction filters — revision #100

Transaction history displays separate controls for the date period and currency. The date group supports All dates, Today, This month, This year, Last year, and custom inclusive From/To dates; incomplete/invalid date ranges show an instruction and no misleading results. The currency dropdown has its own label and remains independent of date/type filters and the home overview currency preference. Existing quick links from Today's/Monthly spending continue to preselect the matching date and currency. No financial transactions or account records are modified.


## Transaction filter order — revision #101

Show the currency dropdown as the first control above the date period choices, followed by transaction type (income, expense, transfer, all). Rename the caption simply Currency / العملة, removing the confusing 'independent of period' wording. The three choices still compose as a combined filter; no changes to filter calculations or stored data.


## Persistently visible currency selector — revision #102

The financial overview always renders its currency dropdown even when there is only one account currency; opening it lists only currencies used by the user's actual accounts. With zero accounts it displays a disabled 'No currencies' placeholder. Choosing a currency continues to update all scoped indicators, without changing stored account balances or transactions. No other financial logic or presentation changes.


## Inline approximate currency comparison — revision #103

The third shortcut spot in the home greeting/plan row hosts a compact currency comparison card directly; no dedicated page. Default pair is EGP versus USD, with two separate drop-downs showing all 19 supported currency codes. The current approximate rate is fetched via the existing authenticated /api/gateway action (fx.get / fx.select), based on Frankfurter v2 daily reference rates cached centrally in Firestore; the provider date is shown and cached older values are marked. Each actual change to either selected currency counts toward a server-authoritative limit of ten per user per Cairo calendar day via a Firestore transaction, shared across devices. Users can still view the currently selected rate after hitting the quota. Pair preferences persist on the authenticated user record. The UI explicitly says rates are approximate and updated daily, with no promise of bank buy/sell accuracy. The values are strictly informational: no account balances, income, expenses, transfers or exchange rates in financial transactions are changed. Failure to retrieve rates must show an error, not a made-up value.


## Exchange rate display fallback — revision #104

Fixed a potential all-or-nothing reference fetch failure by requesting the complete Frankfurter v2 EUR quote feed and selecting supported codes afterward, rather than requesting every supported currency as an API filter. The server now logs upstream feed failures and returns a list of currently quoted currencies. If the authenticated gateway still fails, the home widget tries a read-only direct EGP/USD reference rate for information, clearly marks its temporary nature, and does not allow changing pairs or bypass the 10-per-user-per-day server limit. No fabricated rates and no financial data modifications. Verify the app's gateway and Firebase Admin environment separately if direct fallback displays persistently.


## Rates card layout redesign — revision #105

The rates widget is now the prominent larger card in the home quick-access area. The two existing User guide and Subscriptions buttons are stacked vertically beside it, rather than occupying equal-width columns. The rate is shown in stronger, larger type, with more spacing, rounded surface, daily approximate-rate disclosure and remaining-change badge. The feature remains inline on the home screen with the existing account-scoped daily exchange limits, same source and fallback; no financial transactions or balances changed.


## FX currency changes on production — revision #107

Root cause: the Vercel production API entrypoint `api/gateway.ts` did not register `fx.get` or `fx.select`, although local `server.ts` had those actions. This caused authenticated production requests to return `gateway_action_not_found` and forced the read-only direct EGP/USD fallback. Add the two production gateway actions using the existing verified Firebase identity. Preserve existing per-user, per-Cairo-day 10 actual pair changes limit, validated with an atomic Firestore transaction. UI dropdowns list only currencies currently provided by the daily reference feed. Default EGP/USD, informational-only values, daily timestamps, and no changes to actual financial balances or transactions. Deploy build validates compilation; actual logged-in gateway response and quota need user-session end-to-end verification.


## Uniform compact account cards — revision #108

On the Accounts screen, all account cards use the same compact 92px height, aligned with the previously smaller Cash and Visa examples. Replace flex wrapping with a fixed two-row layout: icon/account name/currency description above, balance and edit/delete actions below. Long names/descriptions truncate visually with a full title for hover, and large balances remain horizontally scrollable within the number area without stretching the card. Only an explicitly opened delete confirmation can extend its card height. All account data, balance calculations, permissions, editing/deleting handlers and storage are unchanged. Support Arabic RTL and English LTR, mobile single-column and desktop two-column layouts.


## Legacy optional accounts are user-deletable — revision #109

Removed old protections that prevented deleting the prototype accounts with IDs `acc_other` (Other Methods, often renamed to InstaPay) and `acc_extra` (Other Accounts). The Accounts UI enables deletion on these cards, and the Firestore client deletion routine now applies the same safeguards to all accounts: confirmed signed-in user, cloud-loaded account/transaction data, zero balance, no recorded transactions referencing the account as payment method, destination or actual source/destination balance account, no other account linked to it, and at least one remaining account to avoid unintended re-onboarding. The app no longer injects these two accounts into cloud snapshots, and the demo/default account template no longer includes them, so deletion is persistent across reloads. Existing accounts and balances are not removed or converted by this release; deletion happens only after user confirmation. Other/custom account types remain available for new user-created accounts. Firebase project, rules and storage are unchanged.


## Mobile home-screen installation — revision #110

My Bucket can be installed to the Android and iPhone home screen as a Progressive Web App on its existing HTTPS domain. Added a web app manifest with standalone display, theme color, Arabic/English-friendly identity and genuine 192/512 PNG app icons with an SVG favicon; iOS apple-mobile-web-app metadata and a 192px touch icon are provided. The minimal service worker is registered on load and only caches public install icon assets, never sensitive financial pages, authentication, Firestore or API responses. The existing mobile-access help dialog is repurposed into an install guide: browser-native install prompt when offered on supported Android browsers, otherwise manual Chrome instructions; Safari iPhone Share → Add to Home Screen steps; and detection of already-installed standalone mode. The previous obsolete AI Studio dev/shared URLs are removed; the copy-link feature uses the current website origin, including production or preview. Settings now labels the feature Install app. No Firebase rules, financial data, account workflow, subscriptions or backend gateway changes. Real-device Chrome and Safari installation must be confirmed separately; automated Vercel build cannot simulate OS home-screen installation.


## App users administration — revision #111

The admin dashboard now has a dedicated "مستخدمو التطبيق" card and full `/admin/users` view. Firebase Authentication is the source of truth for registered user count, names, email, creation date, last sign-in and account disabled status. Per-user billing subscription records supply free / trial / paid indicators and named plans only when actually stored; missing plan data is labeled unknown, not guessed. A registered user's installed-PWA signal is recorded only upon a browser `appinstalled` event or a standalone PWA launch after sign-in; server-side Firestore transaction counts a unique UID only once, with best-effort client-side de-duplication. This metric is not an exact count of devices, anonymous installs or installations before tracking. No normal page-view telemetry or polling is introduced.

Only the approved authenticated administrator can call `admin.users.list`, `admin.users.setDisabled` or `admin.users.deleteAuth` on the existing single production `POST /api/gateway`. The admin panel reads user records on demand on opening or explicit refresh (initially at most 200 rows, searching/filtering over displayed rows; counts are capped and explicitly identified beyond 5,000). Firebase Admin enables/disables accounts; disabling also revokes refresh tokens. Old Firebase client ID tokens may remain valid up to expiry, so old Firestore sessions cannot be assumed immediately terminated. Deleting a login identity requires a previously disabled user, rechecking the stored email on the server, entering the exact email in the UI, and a guarded Firebase Auth delete; user Firestore financial history is deliberately preserved, so this does NOT mean deleting all user data. The administrator's identity cannot be disabled or deleted; an audit event is recorded for destructive requests.

The on-device installer reports no financial information. Neither database configuration, Firestore rules, balances, payments, transaction records, nor paid plans are modified in this revision. Existing Firebase Admin credentials are reused; no extra Vercel API function/endpoint is added. Real admin listing, disabling and deleting should be verified with an authorized test account before relying on production operation; production build success proves compilation but not end-to-end Firebase console state.


## Revision #113 — subscription policy foundation (2026-11-07)

The requested introductory policy is 15 days of Pro trial followed by Basic through day 60 after original account registration. A marketer code discounts Pro but no longer extends either period. Basic's monthly price and feature entitlements are deliberately not approved yet. Pro remains EGP 180 monthly, EGP 120 with an eligible marketer code. A portable subscription-policy helper is shared between frontend and server; financial records continue to live in Firestore with cross-device synchronization. The subscription cards and administrator user labels reflect the new periods; the former Plus placeholder has been removed from the subscription choice screen. Legacy records retain their original start dates and are interpreted under the new policy without client-side billing writes; the authenticated server can migrate dated legacy billing when invoked. No automatic charging, account blocking, payment activation, financial-data migration or new Vercel function is introduced. Entitlement enforcement and the optional Basic/Pro comparison control are deliberately deferred until feature definitions and payment handling are approved. Validate tests and a preview build before promoting to main.


## Revision #118 — Firebase trial-days administration (implementation in preview)
Administrator-only `/admin/subscriptions` is wired through the existing authenticated API gateway to the Firestore `appSettings/subscriptionTrials` document. The verified owner account may change global Pro and Basic day counts (1–365, Basic no shorter than Pro); all users use the same settings and their original account creation date. Changes are audited in `subscriptionTrialsAudit`; Firebase retains every financial record. Browser reads settings once on login and again when the tab becomes visible; normal Firestore financial reads/writes are not sent through Vercel. While the new UI allows read-only testing of expired accounts and the AI gateway rejects expired calls, the financial write guard runs in client code. **It is not secure database enforcement until Firebase Firestore Rules are independently verified and deployed to the exact production database.** Do not assert server-side financial write protection or launch paid subscriptions on this basis. Pro/Basic feature distinction, payment activation and individual grants are deferred.


## Revision #119 — Gateway module resolution repair
Production runtime error `ERR_MODULE_NOT_FOUND` for `/var/task/src/config/subscriptionPolicy` in `server/subscriptionService.js` was identified through Vercel runtime logs. Two server imports were updated to explicit `.js` ESM paths so subscription and admin gateway actions can resolve the shared policy at runtime. The subscription durations, Firestore rules, and all user data are unchanged.


## Revision #120 — Subscription trial change history
The existing Firestore `subscriptionTrialsAudit` trail is exposed read-only to the authenticated owner via the existing gateway action `admin.subscriptionTrials.history`. The admin `/admin/subscriptions` page lets the owner click the last-update timestamp or open the change-history section to inspect each saved Pro/Basic day count before and after, with its timestamp. Only the latest 50 entries are returned (newest first), and no user financial data or subscription settings are modified by viewing history.


## Revision #121 — Archived audit entries and centered trial-expiry notice
Subscription trial history allows the owner to hide individual obsolete entries from the UI after inline confirmation; Firestore `subscriptionTrialsAudit` records remain retained with `archivedAt` and `archivedBy`. This only changes audit visibility, never plan durations. Expired-user manual, typed and microphone input attempts display a centrally positioned notice linked to the full subscription page; voice recognition is stopped on expiry. These are client UX safeguards, not a substitute for deployed Firestore Security Rules.


## Revision #122 — Bottom navigation brand green
Replaced blue active and hover colors in `src/components/BottomNav.tsx` with the existing emerald-green visual theme, including the elevated center Search button. Navigation behavior, layout, and financial functionality remain unchanged.

## User directory foundation — prepared for verification
The owner can prepare a server-managed `adminUserDirectory` from Firebase Authentication in pages of 100. Each page reads existing index records and writes only changed records. Account sign-in and admin disable/delete actions attempt to synchronize the index. This does not change financial records or Firestore rules. Directory counts are informational and do not prove identity-by-identity equality; concurrent account changes and synchronization failures require reconciliation. The existing user list, search and filters still cover only the most recent 200 records. Pagination and comprehensive search are future work; do not claim completion until the directory has been populated and verified against the live authentication source.

## Revision #131 — Directory search preparation
Directory synchronization additionally stores normalized search grams and a sortable registration date for later paged search. The current administration list remains unchanged. Existing accounts require one rerun of the owner directory preparation action. Search also requires a separate Firestore composite index before the later interface can be enabled. No financial records or database rules change.

## Revision #132 — Paginated administration directory
The user directory is queried in bounded pages, newest registration first, with substring search over the complete synchronized index and Cairo calendar date filters. User status filters scan candidate pages server-side; sparse filters may require loading more. The searchable Firestore composite index must be enabled and the directory synchronized before use. Financial data is not edited; only candidate account summaries are read. Directory totals may differ from Authentication when users are not synchronized.

## Revision #133 — Count-first administration filters
The admin directory calculates matching account counts before loading user details, supports inclusive Cairo registration date ranges and separates Pro and Basic trial-period labels derived from registration age, not the plan actually selected by the user. Unfiltered registration-date counts use Firestore aggregation; search and account-status filters may scan directory records and, for subscription status, subscription summaries in bounded chunks only after the owner requests the count. Counts are not a payment ledger; grants, payment dates, revenue and renewal reports remain unavailable until the respective systems exist. The current date filter means account registration, not payment or grant dates.

## In progress — free user grants and usage enforcement (not deployed)
A feature branch prepares owner-only Basic/Pro grants, separate from paid subscriptions, with Cairo end dates, audited grant changes, user-facing grant status, and server-side independent daily analyzer quotas. It also prepares owner-configurable limits and Basic-local / Pro-Gemini routing with a separately limited local fallback. This would change Pro from the main branch's current local-only behavior and therefore requires full review and real validation before release. The repository `firestore.rules` is not the production rule source: `firestore.grants-draft.rules` is derived from the owner-supplied live rules and must be compared with the current Firebase Console before any deployment. The new emulator rules test must pass, as must authenticated end-to-end testing, including revocation, expiry, paid overlap, concurrent quota usage, fallback, and user-data preservation. No live rules, financial data, or grant records have been changed by this draft. Trial plan switching and complete paid-plan features remain separate unfinished work.

## Revisions #134–#135 — Grants and custom duration
Revision #134 shipped the grant and quota feature after emulator and mock UI checks; the owner confirmed publishing its Firestore rules. Authenticated end-to-end verification remains needed. Revision #135 makes the owner's grant directly accessible and adds a custom day count, with the current Cairo calendar day counting as day one and the last day inclusive. Paid access still takes priority while active. Trial plan switching and complete paid-plan features remain separate unfinished work.

## Revision #136 — Search user directory while typing
Typing in user search automatically loads a bounded page from the synchronized directory after a short pause, including for one-character queries. Counting remains optional and filters still require an explicit count. Search depends on a complete, synchronized directory; registration-time ordering and pagination remain in place.

## Revision #137 — Clear subscription information in settings
Show the subscription card for valid account-derived trial dates and remove the technical record-source notice. When a subscription read fails, show a clear retry action rather than stale subscription details. Correct the old marketer-code text: a code discounts the monthly subscription and does not extend the trial. No subscription dates or Firebase data are changed by this UI revision; live account data has not been independently verified.

## Revision #148 — Daily usage in subscription card
The subscription card reads the authenticated user's current effective plan and Cairo-day quota counters through the server gateway. Basic shows the local allowance; Pro shows Gemini and a separate local fallback allowance. Usage is counted at analysis start, not only for successfully saved transactions. The displayed snapshot can be refreshed; it does not modify counters or subscription records. Actual authenticated production behavior still requires end-to-end verification.

## Revision #151 — Simpler subscription card
The settings card reloads the usage snapshot when opened and when the app becomes visible again, without polling or a permanent refresh control. The existing marketer-code workflow is available on the full subscription page rather than in the settings card. User records and Firebase rules are unchanged.

## Revision #153 — In-app reminder alert banner
Show one red in-app banner for actionable reminder occurrences and a full-page list with paid/collected, tomorrow and stop controls. Closing stores the current alert IDs for the current Cairo day on that device; a newly due ID reopens the banner and outstanding alerts return the next day. The in-app alert remains eligible until acted on, including when a once-only reminder day was missed. No background/mobile push or automatic sound is implemented. Existing reminder-list limits still apply and should be addressed separately.

## Revision #154 — Reminder editing and deletion
Fix edit-route parsing and restore selected values on direct entry. Clearly distinguish unpaid/paid status from the action to mark payment. Provide full-page deletion confirmation for either one due date or an entire item. A future-wide edit replaces later conflicting schedule changes and overrides while preserving earlier history and completion states. Firebase emulator and mock browser tests do not replace a real-account check.

## Revision #156 — Monthly commitments and receivables indicator
The home reminder box displays the current Cairo month's total due commitments and receivables, including completed due dates, separately per currency. A server-side authenticated summary reads all of the user's reminder documents in bounded pages instead of relying on the truncated reminders list; the read cost scales with that user's reminder-document count each time the summary is loaded. Recurring dates, overrides, schedule changes, cancellations and installments are included; financial accounts and transactions are not changed. The indicator follows the existing balance visibility setting. The real-account production flow still requires verification.


## Revision #164 — Isolated admin new-user simulator
An owner-only full-page simulator is available from the admin dashboard at `/admin/simulate-new-user`, behind the existing admin identity and PIN gate. It reuses the real sign-in and initial-account-setup page layouts but intercepts simulated Google sign-in and setup submission. The admin can inspect a sample-data home overview and recent transactions, add local income/expenses, change sample balances, reset or clear the scenario, and exit without changing the signed-in Firebase account, subscription records, quotas, or saved finances. Simulator financial state is React memory only; the financial overview's UI preferences are also memory-only in this mode. This is an evaluation tool only: public new-user onboarding and trial activation behavior are not changed by this revision. A real Google first-time account test is still required to verify actual authentication and the live onboarding flow.


## Revision #166 — Back and cancel controls in first-time setup
The first-time full-page account setup now offers an explicit RTL/LTR back-to-Google-sign-in action and cancel action at the top of the page. For a real newly signed-in user, both actions sign out (without deleting the Google account, financial records or starting a new trial), returning to the existing login page. The simulator handles these controls without Firebase: Back returns to its simulated login page, Cancel exits to administration. If the visitor modified unsaved bank/cash inputs, leaving asks for confirmation; navigation controls are disabled during saving. The implementation does not change trial rules, account creation, or Firebase security rules.


## Revision #167 — First Google sign-in opens editable sample data
Authenticated users with confirmed empty account and transaction collections now see an isolated editable sample home, rather than being forced into account setup. It reuses the live financial overview, quick actions, accounts shortcut and transactions list with example balances and sample income/expenses. Edits are memory-only and never write to Firebase. An explicit Start with my own data action opens the existing real setup form; Back returns to the sample view, Cancel signs out. Only successfully saved real account data exits onboarding on future visits. The actual subscription trial starts at Google registration and remains controlled by server settings. The admin simulator's pretend Google sign-in follows the same sample-first flow. Existing funded accounts are untouched, and new onboarding waits for confirmed cloud snapshots to avoid mistaking incomplete reads for new accounts. No Firestore rules, subscription policies or stored financial documents are changed.

## Advertising lifecycle — local foundation in progress (not deployed)

The agreed design allows public browsing, with advertiser and administrator operations protected server-side. Advertisement revisions require explicit review; an approved version remains visible while an edited revision is pending or rejected. Approval is refused after the requested end time, and visibility ends at that time. A rejected revision includes a reason and may be edited and resubmitted. The local domain policy and tests are groundwork only: no gateway action, database enforcement, uploads, production rules, publication, payments, or scheduled deletion is enabled. Authentication must be verified by the server, persistence must use atomic transactions, and live Firebase rules and target must be verified before integration. Payment rules and cron deletion protection require owner review. No revision number is assigned to this unpushed work.

Revision #168 adds start and end date/time inputs to the create-ad preview in the device's time zone, validates their order and future end, and shows them in the preview. This is a UI preview only and stores or publishes nothing; production date handling must be validated server-side on integration.

## Voice transcript review — streamlined confirmation (November 2026)

- After pressing **Finish recording**, keep the speech transcript editable in the main input and show the existing inline Send action rather than an extra green confirmation card with separate Send and Cancel buttons.
- **Do not auto-submit to Gemini or the local analyzer on Finish recording.** Users can first correct recognition errors; the first and only requested interpretation occurs when they explicitly press the inline Send action. This preserves the intended AI-cost protection and avoids re-analysis for mere transcript edits.
- On successful CREATE_TRANSACTION interpretation, the existing transaction review page opens with editable fields and an explicit save step. Never save transactions automatically; retain existing subscription restrictions and missing-field highlighting.
- Prevent rapid duplicate Send taps from starting concurrent analyzer calls. A failed analysis may be retried by the user; text entry and financial questions still use the same interpretation pipeline.

## Home page action priority (November 2026)

- On the authenticated My Bucket home page, keep the subscription and user-guide shortcuts directly above the main voice/text financial input and the four quick-action buttons (expense, income, transfer, inquiry).
- Keep input and its quick actions together with tighter vertical spacing (`space-y-2` on mobile) so the primary task is accessible without scrolling past summaries or promotions.
- The existing financial query result appears immediately below these actions when present; financial overview follows, then Save with My Bucket and exchange rates, then accounts, reminders, recent transactions and the existing banner.
- This is a layout-only reorder; preserve component props, callbacks, financial data, trial rules, colors, Arabic RTL/English LTR, and all existing functionality.

## Compact home shortcuts and horizontal currency converter (November 2026)

- Show subscriptions, user guide, and "Save with My Bucket" as three equal-height compact shortcuts in the first row, above the voice/text input and the existing four primary financial actions. Keep each shortcut's original navigation action; use clear icons and responsive Arabic/English labels.
- Replace the old side-by-side savings tile and tall narrow FX tile with a full-width horizontal currency converter below the financial overview. Show the two server-backed currency selectors side by side with the existing swap action centered between them, the live/reference result underneath, and a compact rate-date/daily-remaining footer.
- Preserve all FX API behavior, available-currency filters, change quotas, server error/fallback handling, current colors, financial summaries and data, RTL/LTR, and all other home components. This is a UI/layout change only.

- The "Save with My Bucket" shortcut is deliberately emphasized with a solid emerald-green background, white text, and a white-on-translucent icon container; adjacent subscriptions and user-guide shortcuts remain white. No change to shortcut layout, dimensions, navigation or offers data.

## Revision #173 — Local ad media preview

The ad creation page allows selecting and locally preparing an image or a video, rejects video longer than one minute before compression, and supports local playback preview without autoplay. A clearly labelled visitor-playback demonstration on the preview uses a browser-local three-start daily counter in Cairo time; it pauses off-screen or when the page is hidden and does not resume automatically. This demo counter is shared by previews in the same browser and is not an account-based or tamper-proof limit. Browser limitations may prevent video compression; in that case the original file is used for local preview only. Image and video size limits in this prototype are 5 MiB and 25 MiB respectively, subject to future product review. No Cloudinary upload, progress, Firebase write, ad submission, approval, public ad feed, or payment is activated. The separate upload and account-counter foundations remain unshipped, pending security review and owner-approved rollout.

## Revision #174 — Clear advertisement date messages

The local advertisement preview now explains separately when the end date is not after the start date and when the end date has already passed. Date validation behavior is unchanged; no advertisement storage or publication is enabled.

## Revision #175 — Advertising creative and review design preview

The advertiser preview uses a reusable creative card intended for both future public rendering and administrator review. A labelled design demonstration switches between the creative and an administrator review layout using that same card, with the free/featured type and disabled approval/rejection controls outside it. This is groundwork only: administrator review, real public ads, secure upload and publishing are not yet connected. Do not claim visual parity is verified until the same card is actually wired into both public and reviewer views. Cloudinary image-upload server groundwork remains local and is not part of this revision.

## Revision #176 — Owner-only Cloudinary upload test

The authenticated owner may test a signed image or video upload to the My Bucket Cloudinary account from the ad creation page, with browser-to-Cloudinary transfer progress and server verification of the signed response and authenticated asset metadata. Both gateway actions require a verified Firebase identity and the approved admin email; other users cannot invoke them. Test media use a `mybucket/ads/test/{uid}/{uuid}` public ID and authenticated delivery, not public delivery. The UI displays the verified protected URL and public ID after confirmation and clearly states that the test file remains on Cloudinary. On confirmation failure it can retry verification without another upload while the page stays open. Client size limits are 5 MiB for images and 25 MiB for videos, and video duration is limited to 60 seconds; these are not security guarantees against a malicious holder of a signed upload request. This owner-only test does not write Firestore or submit, review, or publish an advertisement. No scheduled deletion is enabled. Real Cloudinary connectivity, authenticated delivery and existing production Firebase rules have not been independently verified prior to the owner's first test; retain test files until an owner-approved safe cleanup procedure exists.

## Revision #177 — Clear upload completion

The upload percentage and progress bar remain visible during transfer, verification and after success. After server confirmation, the page shows a success message instead of displaying the protected URL or public ID. The verification flow and stored Cloudinary test file are unchanged; advertisement persistence remains unavailable.

## Revision #178 — Advertising sign-in and planned routes

Browsing offers remains public. An unauthenticated visitor attempting `/offers/new` must sign in with Google before viewing the advertisement creation form, including on direct navigation; the gateway must independently authorize future advertiser operations. The owner decided that free ads go to administration for review and featured ads go to a payment page. Payment amounts, provider, refusal and refund rules remain undecided. The preview communicates both paths with disabled controls; no submission, payment, approval or publication is enabled by this UI. Do not activate a financial flow until the owner approves its rules and the backend is verified.

## Revision #179 — Clear ad publication date and time

The ad creation form presents separate day, named month, year, hour, minute and morning/afternoon choices for publication start and end. Selected values use the device's local time zone, are preserved when returning from preview, and are checked for invalid calendar or local clock times, ordering and an end in the future. The Arabic schedule labels use «النشر» rather than «العرض». This remains a local preview; no ad submission, payment, or Firebase write is added.


## Revision #180 — Temporary public advertising demonstration

Ten explicitly labelled fictional advertisements let visitors inspect the shared creative card: four restaurants, three fashion, two home and one food. One has no media and one plays a short CC0 sample video on demand with the existing browser-local daily limit. The mock entries are isolated in src/data/demoAds.ts, with local demo assets in public/demo-ads, so they can be removed without touching Firebase or Cloudinary. Counts refer to demo entries, not published merchant ads. No submission, real publication, payment, or admin approval is activated. Video limit is browser-local, not the future signed-in account enforcement.

## Admin-controlled app identity (November 2026)

- A new **التحكم في هوية التطبيق** card on the owner-only admin dashboard opens the full route `/admin/branding`, not a modal. The admin can edit Arabic/English application names, preview a new application icon, restore the original icon, and explicitly save.
- Identity lives in the server-owned Firestore document `systemConfigs/appIdentity`; writes are permitted only for the verified owner through `POST /api/gateway`. The public read-only `app.identity.get` action returns the name and safe image URLs, even before Google sign-in; a 30-second server cache reduces Firestore reads. Never expose Cloudinary or Firebase Admin API secrets to the browser.
- Uploads are **signed on the server** with the existing My Bucket Cloudinary environment, into the dedicated `mybucket/branding/icons/` public-ID namespace and `mybucket/branding/icons` asset folder; they do not access CityEve. Accept PNG/JPG/WebP up to 3 MB. Uploaded assets are verified with Cloudinary's authenticated Admin API before saving; never accept an arbitrary URL from the client. On failure, preserve the previous identity.
- The site header, Google sign-in screen, new-user simulation, browser title, favicon and Apple touch icon use the saved identity immediately after the public settings load. The service worker can serve a same-origin updated public PWA manifest from Cache Storage, retaining the stable manifest URL and app ID; first loads without a controlling service worker retain the bundled manifest. PWA home-screen icon refresh depends on the browser/OS and some previously installed apps may need to be reinstalled.
- Former icon files are deliberately retained in Cloudinary to avoid breaking existing cached references; any future automatic cleanup needs explicit retention rules and separate authorization. This feature does not change ad media, subscription settings, or financial data.

### Public offer cards and detail pages

The public demo catalog uses responsive cards with direct links to bilingual full-page details at `/offers/ad/<id>`. Detail pages can be opened by guests and preserve image, video and text-only formats. Demo offer responses carry `X-Robots-Tag: noindex`. Indexing and sitemap entries for real offers depend on a verified publication flow that exposes only admin-approved ads.

The public demo video now uses the supplied audible 30-second sample to verify playback with sound.

The demo video uses a still frame as its clickable catalog thumbnail and as the player poster on the offer page.

Video drafts now generate a local thumbnail from an early frame for both advertiser and admin-review previews. The preview remains usable if frame extraction fails. Persisting thumbnails for real review and public delivery will be part of the submission and approval workflow.

Public offer browsing renders independently of financial authentication initialization. Video draft preparation shows an indeterminate check followed by progress based on video processing time.

Draft media can be cancelled or removed. For owner-only Cloudinary test uploads, removal waits for the active transfer to settle and deletes the authenticated asset through the gateway before clearing the selection.

### Live advertisement submission and moderation

Signed-in users can submit free advertisements with optional authenticated Cloudinary media. The gateway verifies the media and persists the submission in Firestore. Only the owner account can list moderation queues or approve and reject. The guest catalog and offer detail read only approved ads during their scheduled window. Video posters come from a signed Cloudinary frame transformation. Featured checkout remains a preview until its payment process is enabled.

Advertiser names appear above advertisement titles in every public card, offer detail and shared review preview.

Account settings link to a private My Ads page. The gateway lists submitted advertisements owned by the signed-in account, with review outcome and current publication window. Complete phone numbers on public offer details are shown as blue telephone links.

Profile settings show My Ads in a dedicated My Activity section after the Google account card, with room for future favorites and a role-gated marketer wallet when available.

### Free ad approval interval and expiration

Free submissions allow one pending ad per account and require a configurable 7-day interval from the most recent approval by default. Renewal opens an editable copy with new required publication dates, uses the same interval, and requires new approval. Rejection does not start an interval. The existing daily upload-attempt guard still applies. Expired ads remain eligible for renewal or permanent deletion for ten days. The daily authorized cleanup job deletes Cloudinary assets (including derived media) before removing Firestore ad documents, with retries on provider failure. Renewed offers own independent copies of their assets. An account-level last approval timestamp remains after removing the ad so removal cannot reset the interval.

Offer categories, advert details, creation and My Ads links transition in the existing app session without reloading Firebase authentication. Direct create-offer links scope the initial auth check to the create screen.

Public advertisement cards show at most 120 characters of description and clamp to two lines. More Details opens the full description on the offer page.

Ad creation uses localized image and video picker buttons with separate file-type filters.

The free ad form checks eligibility before enabling its fields for new and renewed ads. Final submission still rechecks eligibility on the server.

Ad creation starts with no selected tier. The fields appear after selecting featured or an eligible free ad. A full featured information page shows proposed benefits and pricing availability without making payment commitments. Ad publication dates are selected and displayed in Africa/Cairo, including checkout.

Ad submissions reserve at most three Cloudinary permits per account per Cairo calendar day and serialize active media attempts. Cancellation does not restore quota. The production cleanup job removes abandoned media drafts after 24 hours. Owner dashboard totals show issued, verified and cancelled uploads, accounts at limit and verified media volume, with a pause for new permits and a high-volume or cancellation-ratio alert.

The ad editor no longer offers a test-upload workflow or provider-specific copy. Media is prepared locally in the editor and uploaded only during submission for review. The retired admin test gateway actions are disabled.

Free ad submission displays a sending indicator and acknowledges success only after the gateway confirms submission. Recovery messages distinguish transfer failure, post-upload submission failure, invalid video duration and account limits. Saved upload proof is reused when retrying a failed submission.

Featured checkout displays an InstaPay-only preview at EGP 100 per started 24-hour billing day. Authenticated users can save and reuse their validated Egyptian mobile contact. Receiving transfers and receipt submission remain unavailable pending recipient configuration and the live payment workflow.

My Bucket reuses the CityEve event checkout InstaPay recipient number as requested. It is displayed for reference with a notice to wait until receipt submission is enabled before transferring.

My Bucket checkout uses the CityEve booking InstaPay deep link as the configured payment destination. The personal recipient phone is removed. The link stays inactive until paid receipt submission is available. Empty contact fields show an explicitly labelled example and saving validates that the user has entered their own number.

Featured ads now use the CityEve InstaPay link and require server-verified receipt media, priced server-side at EGP 100 per started 24-hour day. Receipts use authenticated delivery and are listed in the admin queue only. Approval requires an explicit transfer check. If review passes the requested start, the paid window shifts to preserve its duration.

Advertisement dates explicitly label Cairo time in display copy, without browser-generated GMT offsets.

VIP ads use the paid InstaPay review workflow at EGP 200 per started 24-hour billing day. Featured remains EGP 100. Approved, active VIP ads appear on the offers landing page and lead their category, followed by Featured and Free. Browse Categories remains available, and categories are the default when no VIP ads are live.

Paid ad media and its required receipt use one shared submission attempt. The checkout keeps the InstaPay control visible and explains any block before transfer. Existing daily counters remain in effect.

The verified app owner has 20 ad upload attempts per Cairo day. The general account limit remains three. The protected gateway determines the owner exception.

Admin review previews payment receipts inline next to the expected amount, using the protected image URL without redirecting the administrator.

Landing-page VIP cards link to their category above the advertiser. Offer details link to all ads in their own category.

Each ad tier has a Benefits and Pricing dialog in the creation form. Pricing is read from the checkout constants and free frequency follows the account policy.

Free and paid advertisement submission confirmations link to both My Ads and the app home screen.

The sign-in screen explains the financial workflow, offers a three-entry in-memory guest demo and public deals, and keeps Google as the real account entry point. Affiliate messaging reflects the Pro discount policy.

The public Try button opens the existing sample dashboard at /try, with local-only sample transactions and accounts. Guest controls return to sign-in and never start the signed-in account setup or admin simulation.

The guest demo now renders the real application home and navigation with isolated sample balances and transactions. Its voice/text analysis uses the local interpreter; guest plans are informational and public offers stay reachable.

The guest dashboard and plans show the admin-configured Basic free period through a public read-only gateway action. The trial button starts Google sign-in.

### Ad card views

Published ad cards record a view when at least half of the card is visible in an active tab, once per browser tab session. The approved administrator sees each count on its card while browsing offers. The public list omits counts until public display is approved.

Ad cards include per-browser likes and favorites, a filter for saved ads, and direct share links. Demo cards show locally recorded demonstration views to the administrator, and published cards load administrator counts through the authenticated gateway.

Public ad cards now show shared like and favorite totals. Signed-in Google accounts can set or remove each reaction once per ad, and favorites follow the account across browsers. Previous browser-only reactions are excluded from shared totals. View counts retain administrator-only visibility.

Views for published and demo cards are recorded on the server. A given ad and browser tab session can increment the count once, including after reload or request retry. The administrator UI displays the confirmed server count.

The profile activity section links to /settings/favorites, using the same account-backed saved offer cards as the offers page. The detail page returns to the saved list when opened from it.

Admin system data management includes a transaction deletion page with type and date filters, balance handling choices, review and explicit confirmation. Deletions are performed one at a time with transaction-level atomicity and partial progress reported if interrupted.

### App notifications

Floating feedback uses a centered, manually dismissed notice shared across app routes. Transaction feedback, voice analysis feedback, export upgrade notices, and reminder alerts use this presentation. Inline field validation stays beside its form.

The subscription comparison shows the applicable prices without marketer prompts or temporary limit copy. Pending payment status refreshes automatically while the page is visible. Customer and administrator receipt previews open inline, and the approved request identifies the current paid plan and its activation time.

Transaction review presents editable fields directly. Voice capture remains in initial transaction entry, and the review screen omits the AI draft badge and the secondary voice editor.

Local transaction notes omit spoken income introductions and account references while keeping the reason or description the user provided.

The app header offers sharing next to the language control. It shares the public home URL and falls back to copying the link.

Pro manual saves and saves following local analysis use the daily additional transaction allowance from the start of the day. AI analysis attempts and saves with a valid AI entry ticket are tracked independently. The former AI-exhaustion gate and provider-failure marker have been retired.

Pro uses one admin-configured daily save allowance shared by manual, local, and AI-assisted saves. Analysis attempts retain their separate limits. Older published settings and drafts derive the initial save cap from the previous two configured allowances, and daily usage includes both existing save counters.

Pro cloud AI attempts share one published daily allowance across transactions and inquiries. Earlier published allowances add the former default five inquiry attempts on read. Historical attempts count toward the shared allowance. The subscription card shows completed saves and cloud attempts only. Local analysis limits remain technical settings.

The subscription comparison describes financial queries as questions about balance and spending, with a concrete example and the shared AI attempt cost for Pro.

On the home text and voice input, Pro starts with standard analysis and can opt into cloud AI for a submission. The input displays the current shared AI allowance. A standard transaction draft can be reanalyzed from the original text on the review screen.

New transaction drafts keep an explicitly selected source account out of automatically generated notes, while preserving a stated purchase or reason. Local fallback is reported as standard analysis.

Recognize common spoken InstaPay spellings when a unique named account exists. The send state and transaction review remind users to check, edit and confirm fields. The engine selection remains available before submission.

Transaction draft amounts use decimal text entry to prevent scroll and arrow-key value increments. The shared InstaPay spelling matcher includes the spoken variant الانستابين.

The startup screen uses the ad’s green microphone and waveform motif with a localized loading label. It is present in the initial HTML and disappears when the app renders its first screen.

Keep the same launch screen through authentication and the initial account data check so there is no second loading screen before the first usable page.

The launch screen writes the My Bucket name in nine steps over 540 ms and remains visible until initial app readiness. Reduced-motion mode shows the complete name immediately.

The site visits card distinguishes anonymous browser IDs, first-ever expense saves, and distinct accounts that successfully saved any expense on the selected Cairo day. The daily expense metric starts on November 25, 2026.

Daily authenticated activity counts each account once per Cairo day for a saved expense, income or transfer, a newly created financial account, completed query, or explicit search. Activity records do not contain search terms, query text, or financial details. Existing daily expense markers still count.

Financial question answers appear immediately after the home quick actions and receive focus after a query. Breakdowns show four rows initially and let users expand the remaining rows without changing the total.

Server-side account matching uses explicit ESM import extensions through the transaction description utilities so Vercel can load the financial gateway.

Expense breakdown rows expand in place to show the exact transactions behind their subtotals, including historical account names, amounts, notes, and date and time. Financial answers also show matching transactions individually, with five visible initially and the remaining transactions available on demand.

Local requests such as “قل لي الحاجات اللي انا صرفتها بالانستا بي” are recognized as spending queries, resolve spoken InstaPay aliases, and filter the breakdown by the recorded payment account.

The search page offers Today, This Week, This Month, and Last Month directly below the transaction type. Presets fill the editable date fields. The week starts Saturday, current periods end today, and Last Month covers the complete prior calendar month.

The search results are revealed on submission. The page scrolls to and focuses the results heading. The transaction count and total amount appear together before the matching transactions, with export actions after the list. When no transactions match, the results show an empty state. Changing the filters calls for another submission.

## Currency converter shortcut

The financial overview offers a Currency converter shortcut next to Account details. The converter opens as a dedicated page at `/currency-converter`; the home page displays the shortcut. The existing quote, currency selections, swap, and daily quota are available on the converter page.

## Spending by category in reports

Reports offer a collapsed spending chart under the selected period summary. On opening, the app groups the already loaded expense transactions by currency and category, ranks categories with recorded spending, and lets users inspect the transactions behind each bar. No new Firestore read or listener is used.

## Month-to-month comparison in reports

The This Month report offers an optional comparison with the same available calendar days of the previous month. It shows the current and previous income and expenses and their changes per currency, plus the largest increase in expense categories. The comparison is calculated locally from the existing transaction history.

## Weekly spending trend in reports

Monthly reports offer a collapsed weekly expenses chart. Buckets start on calendar days 1, 8, 15, 22, and 29 when available, include no future days, and mark the bucket containing today as through today, including on its last day. Each column identifies the week, its date range, and its amount and currency or an explicit no-expenses label. Expenses are grouped by currency from the existing transaction history without additional Firestore reads.

## Voice entry for transaction notes

The transaction description field supports browser speech recognition in Arabic or English, appending dictated text to the existing note while retaining its 150-character limit. Users can stop recording and edit the text before saving.

## Clarify guest demo and Basic signup

The sign-in page distinguishes temporary sample data from Google signup. Guest sample data is described as in-memory and reset on refresh; Google signup explains the configured free Basic duration and that real user data is saved to the account for access across devices.

## New account welcome and starting balances

Eligible new Google accounts receive four starter accounts with EGP 1,000 each, created atomically only when no existing accounts or transactions are found. A server-owned marker prevents repeated initialization and records acknowledgement of the welcome message across devices. Existing users and financial reset continue through their existing setup flow. New accounts predating the feature cutoff are conservatively treated as existing users.

### #346 — Landing page branch preview
Arabic and English landing page with four illustrative examples and playback controls. Approved and released to main. No change to account data or authentication.

### #347 — Single preview branch
Reuse `preview/admin-date-clarity` for every preview and keep it aligned with `main` between experiments. See AGENTS.md for the stable URL and release procedure.

### #348 — Financial overview preview
Move the overview below the greeting. Group balances and monthly comparisons in a green card and show spending charts on mobile. Pending approval.

### #349 — Guest registration preview
Combine the Basic trial and device sync benefit in one guest card. Keep the installation shortcut and remove the duplicate phone banner. Pending approval.

### #350 — Home shortcuts preview
Voice and text entry and the four quick actions follow the overview. Savings has a full-width shortcut below the actions and any active result. Plans and the guide sit above the partner banner. Pending approval.

### #351 — Financial indicator preview
Choose monthly expenses relative to income (default), available balance, or the original split. Store the choice locally per user. Pending approval.
