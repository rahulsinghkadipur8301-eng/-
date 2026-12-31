# Amit Dube · release 27

**Staging validation only.** This is a complete Node project. The public pages already contain the Fit26 integration. The React stub in src is not the app. Start in this directory with Node 24. Keep design/ and Fit26/ outside public/. The former holds the original art the build copies. Never run a static server from the project root. Rebuild before Docker packaging. Use the existing Vercel rewrite for /api/profile.

## Safe local run

Use a fresh checkout without .env files, service credentials, cloud identity or database bindings. Browser Firebase settings in this tree identify the original project. Block outbound traffic for local visual inspection. Use local practice only. A different origin does not guarantee a different Firebase project.

```sh
npm ci
npm run build
node Fit26/install.mjs verify
npm run lint
npm test
node test-api.mjs
node --test test-profile-unit.mjs test-panel.mjs test-panel-data.mjs test-recovery.mjs
node test-load.mjs
npm start
```

Use http://127.0.0.1:3000/jap.html for the Jap page. Use /index.html, /ramkatha.html, /invite.html, /gallery.html and /?poster for the other flows. Preview must serve public/. The cache name retains its historical prefix. Do not reinstall an older patch. Use BASELINE.json for a three-way comparison against the uploaded source. The regenerated service worker must come from package-assets.cjs.

## Isolated fixtures

Run the Firestore emulator locally with project demo-jap and this release's firestore.rules on 127.0.0.1:8712. Never aim these fixtures at real databases. Run node test-fire.mjs and FIRESTORE_EMULATOR_HOST=127.0.0.1:8712 node test-profile-emulator.mjs. The first checks denial of client access and the second runs Admin transactions with local identity fixtures. The original Firestore test expected legacy client writes which current rules forbid.

Run test-db.mjs and test-http.mjs with separate disposable empty PostgreSQL databases at 127.0.0.1:25432, setting DATABASE_URL for each command only. Both populate synthetic records and are unsuitable for existing databases. The HTTP fixture injects a verifier and exercises the SQL path. The packaged test-load.mjs is an in-memory benchmark.

For browser integration use a temporary, network-isolated test copy. Use the official Auth and Firestore emulators, demo-jap, the default emulator database and localhost only. Set FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 and FIRESTORE_EMULATOR_HOST=127.0.0.1:8712 for the isolated test server. The QA harness in the separate evidence set uses a disposable copy and connects both Web SDKs to those endpoints. No emulator hooks are included in the release client. Never use emulator variables on a hosted project.

## Staging and production checks

1. Use a separate Firebase project for hosted staging. This source deliberately pins the supplied project and named database in web-config.cjs and public/client.js. Configure corresponding approved staging IDs in a separate reviewed staging copy, firebase-applet-config.json, firebase.json and any deployment bindings. Do not just set an arbitrary environment override or disable checks. Confirm that Admin, browser, rules, indexes and database IDs all agree. The default database is not interchangeable with the named one.
2. Enable the required sign-in providers on staging, authorize the exact host, verify India SMS policy, billing, quotas, key restrictions and reCAPTCHA on HTTPS. Use configured test numbers before any separately authorized live test. Keep Google MFA and existing panel owner restrictions. The resend clock is UI only. Use Firebase protections, monitoring and budget alerts. Do not claim that a custom per-number lockout exists.
3. Use a least-privilege managed service identity for Firebase Admin. Off Google infrastructure, provision approved server-only credentials through secret management. PROFILE_SERVICE_ACCOUNT accepts service account JSON on the server only. Existing PANEL_SERVICE_ACCOUNT is the backward-compatible fallback, followed by Application Default Credentials. Verify permissions for revocation checks and named Firestore transactions. Do not paste keys in a prompt or client. Leave the admin flag and all production secrets untouched. The .env.example file contains placeholders only.
4. Review firestore.rules and firestore.indexes.json against the live versions before separately approving any changes. Wait for the publicRanks day + todayJap index before checking the daily leaderboard. Do not apply SQL migrations to existing data. Preserve SQL settings for legacy endpoints. Verify organizer access, Google Authenticator enrollment, session expiry, and reconcile the legacy members view separately.
5. After verification check POST /api/profile with the staging client. Expect JSON, private/no-store, and a matching UID. A 400 indicates input or device validation, 401 indicates invalid session, 403 indicates access rejection, 409 indicates an identity conflict and 503 indicates provider, credential, routing or database availability. Inspect sanitized function logs and HTTP status only. Never capture the Authorization header, SMS code or private phone. Missing HTML route rewrites or an HTML error page must not be treated as success.
6. Perform the device and operations checks in the audit. Keep this checkout private. Before any approved release, save the current revision plus the current environment bindings privately. Roll back by restoring that whole revision and rebuilding, never by reinstalling old patches over newer source. Confirm worker activation on the same origin. Do not clear application storage or restore an old database to fix frontend issues.

## Primary references

- https://firebase.google.com/docs/auth/web/phone-auth
- https://firebase.google.com/docs/auth/admin/manage-sessions
- https://firebase.google.com/docs/admin/setup
- https://firebase.google.com/docs/emulator-suite/connect_auth
