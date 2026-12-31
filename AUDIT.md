# Amit Dube • release 27 audit
31 December 2026 • Source snapshot and isolated QA

**Verdict — READY FOR STAGING VALIDATION.** The attachment was a complete application. This release integrates the supplied Fit26 assets and repairs the phone-to-profile journey in the existing app. It has not been deployed. Real delivery, production authorization and peak capacity are open gates.

## What happened in the recording

- At 0–4 s the app reports a correct OTP but a failed account save. In the supplied code this message can appear only after the SDK confirmation resolves and the later save fails. Treating this as a wrong code would waste SMS and lose the user's place.
- At about 9 s the user is back on Jap. Around 13–30 s the phone form returns with the prior cooldown. Around 35–44 s a generic verification error replaces it. The old login form could start another SMS even with a valid phone session. The UI exposed entered digits and a full phone number. The recording and its private values are excluded.
- The recording establishes the failed stage. It contains no network status, function logs or Firebase error code. It cannot distinguish a 409 binding conflict from a 503 permission/credential failure, timeout or failed routing. Neither the missing Docker modules nor a credentials fault has been established as the live Vercel cause. The controlled emulator run reproduced the failed-save symptom using a single intercepted 503 and then proved the retry path with an actual emulator-backed transaction.

## Issue register

|ID|Priority|Component|Observation and impact|Cause|Action|Evidence and status|
|---|---|---|---|---|---|---|
|01|P0|public/platform.js, client.js|Verified user returned to the SMS form|Verification and saving shared a screen. Registration ignored the restored phone session|Separate sync screen, retry by authenticated UID, restore on re-entry, prepare profile before welcome|PASS locally. Production cause unresolved|
|02|P0|server.mjs, profile.mjs|Credential failures could appear as invalid sessions|Verifier dropped the revocation flag, assumed a default app even when only named apps existed and mapped all exceptions to 401|Named Admin app, shared credential selection, pass revocation flag, distinguish 401 from 503 and refresh once on explicit session rejection|PASS unit and emulator. Live IAM BLOCKED|
|03|P1|Dockerfile|Profile and restricted API unavailable in a built container|Dynamic imports missing from COPY|Include both server modules|PASS static assertion. Docker runtime NOT TESTED|
|04|P1|auth.js, public/client.js|A second test tab kept the session after logout|SDK event alone did not clear that tab in Chromium|Additional project-specific logout signal with no credentials, clean the profile snapshot on logout, keep the progress queue|First run FAIL, repeat PASS|
|05|P1|public/platform.js, phone.css|Unclear errors, repeated actions, full number on screen|Separate sending and verifying locks, stale UI callbacks, raw phone prefill|One active screen, provider-driven states, masked digits, busy locks, offline feedback, retry, no new custom phone or OTP persistence|PASS on isolated browser flow. Real keyboard NOT TESTED|
|06|P1|public/client.js, auth.js|Wrong account could receive a delayed IndexedDB update|Queued callback used mutable member ID|Capture owner at enqueue, guard async restores, validate device format, check profile UID before adoption|PASS device replay tests. Rapid account switches NOT TESTED|
|07|P1|auth.js, platform.js, firestore.indexes.json|Leaderboard changes could appear saved despite denied writes|Client tried to update server-only ranks and used an unrelated rank key|Use authenticated settings and canonical rank ID, filter today's results by IST day and supply composite index|PASS profile consent unit test. Deploy index and validate on staging|
|08|P1|panel.mjs|Organizer counts can omit newer profiles|Existing members/history queries read japMembers and days. Current profile service writes japProfiles with embedded days|Preserved the requested admin panel and its MFA gate. Reconcile both datasets through a separately reviewed read-only change before relying on reports|OPEN. Do not merge or sum both collections blindly|
|09|P2|package-assets.cjs, public/sw.js|Old cache and extra downloads|Duplicate bundled SDK and obsolete public artifacts|One bundle plus small public bootstrap. Network-first navigation with precached fallback. APIs and Firebase configuration endpoint bypass cache. Public web settings only in the offline module|PASS upgrade and five offline routes|
|10|P2|public/client.js, profile.mjs|Unnecessary requests and writes|Listener plus repeated reads and per-tap flushes. Identical records written again|Visibility-aware listener, fallback reads, short batch window, skip unchanged profile and rank sets|PASS local transaction tests. No cloud savings claimed|
|11|P2|public/fit26.*, five HTML loaders|Installer in public had no effect on the app|No active Fit26 loader|Applied verified supplied implementation, retained Aarti handlers and artwork|PASS install, build, mobile checks|
|12|P2|public/sadhana.js|Profile correction could submit twice|No separate challenge lock|Reuse cooldown, guard UID and stale form, retry save after confirmation|PASS syntax and fresh-auth unit tests. Real reauth NOT TESTED|
|13|P2|firestore.rules, test-fire.mjs|Legacy tests expected private client writes|Rules had already moved writes to Admin|Keep rules and test denied reads and writes with the local emulator|PASS guest and phone rule checks|
|14|P3|public/phone.css|Welcome initially blank and gold button label too faint|Staggered opacity and earlier important theme styles|Expose text/actions immediately, use a dark label in the reference cascade layer|Browser inspection and computed contrast-color check|
|15|P1|profile.mjs, counters/global|Large synchronized crowds may saturate one document or fan out reads|All accepted batches touch a single public counter|Lower per-device write frequency. No unapproved counter migration|OPEN. Capacity test and aggregation plan required|

## Before and after

|Area|Uploaded|Release candidate|
|---|---|---|
|Auth and retry|One failed-save message under OTP digits|Separate confirmed-phone state, profile-only retry, verified reload|
|Form|Full number, text cooldown|Masked last four, visible circular timer and mm:ss, six cells, numeric paste, reduced motion|
|Session|Second tab stale in test|Two-tab logout passed. IDB owner guard and session restore|
|Visual fit|Uninstalled Fit26 files|Five active loaders, measured portrait and dock checks below|
|Motion|Welcome actions delayed|Actions immediately readable, 940 ms seal with concurrent profile save. Frame-rate comparison not measured|
|SDK output combined|1,413,536 bytes|698,966 bytes including public offline bootstrap|
|Served public tree|186.55 MB|16.07 MB. Artwork and development sources kept outside public or left in the original upload|
|Precache source bytes|18.67 MB|16.07 MB. Actual compressed transfer varies|
|Database|Extra global read on each eligible sync|Active listener with 30 s fallback when unavailable, short tap batching|
|Maintenance and privacy|Duplicate bundles and historical builds|Canonical source, environment template, recovery and emulator tests, sanitized failure categories|

## QA and reproducibility

- PASS — npm ci, build, Fit26 verification, lint/type check, 8 domain tests, HTTP API fixture, 16 further panel, profile and recovery tests. The TypeScript command alone does not cover the public browser scripts. Node syntax checks and browser journeys supplement it.
- PASS — Local Firebase Auth and Firestore emulators in a disposable demo project. Empty input, +91 paste, offline disabling, six slots, masked value, resend disabled, incorrect code, paste of an emulator-issued code, genuine SDK confirmation against the emulator, first profile POST returning 503, retry without another SMS, welcome, same UID on refresh, offline in-session restore and two-tab logout. The Firebase CLI run was blocked by automatic review over external traffic. The passing run used the local emulator server directly with a loopback network guard. No production client test hooks.
- PASS — Local Firestore concurrent join, name preservation, duplicate count replay, device restore, client denial for profiles, phone bindings, guest tickets and counter mutation. Unit coverage includes guest transfer, settings and fresh authentication. No production migration.
- PASS — Two disposable local PostgreSQL databases. 4,500 batch fixture requests with zero reported errors, p95 31/69/390 ms for concurrency 10/50/100. HTTP fixture with 100 synthetic accounts and 1,000 writes yielded zero errors, 203 requests/s and p95 954 ms. Separate in-memory benchmark tested 100, 500 and 1,000 synthetic clients. Neither is a production Firestore capacity test.
- PASS — Chromium portrait layout checks at 320×568, 360×640, 375×667, 393×680, 390×780, 390×844, 412×915, 430×932, tablet 768×1024 and desktops 1280×800 and 1363×936. Captures include Marathi, English, Hindi and a 47/34 px simulated inset. The 320 ring was 181×181 px and the simulated inset ring 244×244 px. Reduced motion and the large-text toggle were exercised, with 390 px document width on a 390 px viewport. These are sampled combinations. On tall screens the nav has more breathing space than the 390×780 reference. Pixel parity has not been established.
- PASS — Home date 21–31 January 2027 and Jap date 22–30 January. Three photo tracks measured −23/+20/−27 px over one interval. Portrait x stayed at −19 px. Contact phone links, clipboard, menu restoration, poster, gallery final tile and event-to-invite navigation exercised. Exported a named 2000×3000 PNG and opened full preview. Invite bottom clearance 57.7 px, gallery 16.7 px. Ring reached outer/inner counts 54/0, 54/1, 54/54, 1/0 at 54/55/108/109. The burst was gone at the dialog. Three nav dialogs left 27 unchanged. Separate Jap button and courtyard taps produced 1 then 2. Sound state off/on/off tested, speaker output unverified.
- PASS — Same-origin Chromium upgrade from amit-dube-v20-ec3b9fa56ae5 to amit-dube-v20-e4c34f7aac5e. Waited for controller change. Local practice count 1 survived offline reopen and Home, invitation, event and gallery returned HTTP 200 offline. An earlier timing-sensitive upgrade test timed out on Home. The final run used the rebuilt worker and waited for control before reopening.
- BLOCKED — Production OTP root cause and cloud permissions. Reproduce on an approved HTTPS staging host, record only the profile request status, sanitized reason and deployment revision. Follow RELEASE.md. No real account or cloud state was changed.
- NOT TESTED — Physical Safari/iPhone, Android Chrome, Edge, Firefox, installed PWA reboot or long inactivity, device autofill, actual challenge display, complete 60 s resend and expiry cycle, weak mobile data, live account switching, real revoked tokens, speakers, accessibility with assistive technology, live WhatsApp/calendar handoff, physical frame rates, memory soak, cloud dashboards, live admin MFA, Docker start and actual Vercel routing. A cached practice count and a separate emulator profile test do not establish signed-in offline PWA behavior on real phones.

## Cloud consumption model

Illustrative single session per active user per day. Assume one existing phone profile restore, 108 Jap, 36 accepted three-count batches, no public rank, 10 visible minutes and ten presence writes. Estimate 3 profile reads for restore and 4 reads plus 3 writes per batch. Include one login metadata write and 10% of users requesting a single SMS. Exclude retries, Auth revocation checks, initial registrations, other pages, leaderboard, billing differences and all listener delivery from the table.

|Active users|Profile and counter reads|Writes incl. presence|SMS requests|Cold precache at 16.07 MB each|
|---:|---:|---:|---:|---:|
|100|14,700|11,900|10|1.61 GB|
|1,000|147,000|119,000|100|16.07 GB|
|10,000|1,470,000|1,190,000|1,000|160.7 GB|
|100,000|14,700,000|11,900,000|10,000|1.607 TB|

**Listener cost can dominate.** For each overlapping group of N listeners, a stress scenario with all 36N updates delivered to everyone gives roughly 36N² deliveries plus initial snapshots. At 1,000 concurrent users that is 36 million deliveries. This is an illustration, not a billing forecast. Actual batching, contention, reconnections and update coalescing change it. Before large events measure sustained throughput, retries and billed reads. Consider server-published aggregate snapshots at a controlled interval, sharded writes and retention policies for presence and transfer records. These require reviewed backend work. No billing dashboard was accessed.

## Release gates

Validate staged Firebase identity, IAM and authorized domains, production-like profile API routing, real-device keyboard and PWA behavior, index readiness, staff reporting consistency, phone quota and abuse controls, backup and rollback, consent and retention for public activity, and sustained counter load. No automatic production deployment. Release instructions and changed-file hashes are supplied alongside this report.
