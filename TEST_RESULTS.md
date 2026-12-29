# Verification record · 29 December 2026

## Local PostgreSQL
PostgreSQL 19.0 in a disposable local environment with a six-connection pool. Synthetic fixtures only. No production contacts, no Google Cloud credentials, no real SMS.

- A second account with an identical +91 phone was rejected. A second device for the same account read the correct combined total. A mismatched phone did not retrieve that record.
- Replaying the same cumulative batch concurrently did not double count. The phase total excluded practice. The IST start and next-day submission checks passed.
- An isolated aggregate fixture was seeded just below target. The database moved through 9,999,999, 10,000,000 and 10,000,001. This is a boundary test, not ten million independent user taps.
- 4,500 additional distinct database writes of four Jap each produced the expected total of 10,018,001 with zero database errors.

| Concurrent database calls | Requests | Batches/s | p95 ms | Errors |
|---:|---:|---:|---:|---:|
| 10 | 1500 | 883 | 37 | 0 |
| 50 | 1500 | 1867 | 51 | 0 |
| 100 | 1500 | 1215 | 208 | 0 |

## Local HTTP
Separate empty database. test-http.mjs injects a synthetic identity verifier into an in-process loopback-only server. start.mjs never uses the fixture. New-device read after 48 taps, invalid token rejection and account isolation passed. 100 concurrent synthetic accounts × 10 submissions × 3 Jap = 3,000. Final aggregate including the original 48 was 3,048. 1,000 HTTP writes, 0 errors, 151 requests/second, p95 1,379 ms. This was a short local test. Token verification latency, SMS, mobile networks, real traffic spikes and Cloud SQL capacity are excluded.

## Browser
Emulated mobile Chromium. Poster, close action, three background tracks, local sample Mala and offline homepage checked. Marathi at 320×568, English at 390×844, Hindi at 430×932 showed the correct text and no horizontal overflow. A GPU capture timed out on one run. The software-rendered mobile pass succeeded. A missing backend displayed unavailable rather than accepting real sign-ups. The base WebGL renderer was previously tested for 108 visible beads, 42 lit, 108 lit, then 1 lit with a completed Mala. This build leaves that renderer unchanged. iOS, Android hardware, real installation, real SMS, live Google services and production scaling remain release checks.

## Traffic planning
At 4.45 seconds per active tab, assume roughly 225 aggregate requests/s and up to 225 batched submissions/s per 1,000 active tappers. At 5,000 that is about 1,124 of each per second. Idle authenticated clients also periodically fetch history. This is demand arithmetic, not capacity. 10 million Jap over 9 days averages 12.86 Jap/s, which says little about peaks. Do not advertise a supported crowd size using local figures. The local HTTP result does not establish readiness for 1,000 simultaneous active tappers.

Stage a private clone with synthetic identities using the isolated test approach, no live SMS. Increase from 25 to 100, then 250, 500 and 1,000 clients with checks between stages. Include viewers, retries and offline backlogs. Watch Cloud SQL CPU and connections, queue lag, API p95, errors and reconciliation. Stop at sustained 1% errors, p95 over 2 seconds, mismatched totals or approaching the connection budget. The initial 5 instances × 6 connections is a limit to budget for, not a guaranteed throughput. Try shorter account queries or cached public snapshots before raising limits. Run a longer soak test and real two-phone test before printing a QR.
