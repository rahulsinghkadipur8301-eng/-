# Ram Naam Jap • V26.1
Tap मेरी साधना at the bottom left of the Jap page. The settings button in the dashboard opens preferences, identity corrections and logout. Existing navigation stays in place. Guests can count before signing in.

## Open locally
Sadhana-Preview.html shows fictional account data for visual review. Ram-Jap-V26.1.html is a self-contained practice page. Open these in a browser. Neither file connects to a production account. The web server and Firebase are required for verified accounts.

## Build the connected site
Use Node 24, npm and Python 3. From the extracted root run

    npm ci
    npm run build
    python3 assemble.py
    npm run build
    npm test
    node test-api.mjs
    npm start

Visit http://localhost:3000/jap.html?preview for local practice. Use /jap.html for connected operation after configuration. The first build prepares the assets. assemble.py regenerates darbar.css and the two standalone previews. The final build refreshes the service worker. Deploy the server and public files together over HTTPS. Do not publish the whole source folder as static files.

## Integration and rollout
This package uses the available full-width project. Diff against any newer V26 branch before merging. Keep its event configuration, invitation, navigation, voice, service worker and other routes. The main implementation lives in public/sadhana.js, public/shrine.css, public/client.js, auth.js, profile.mjs, server.mjs and firestore.rules. Original images, fonts and available audio are inside public. A separate female voice recording was not supplied. Review THIRD-PARTY.txt.

Confirm web-config.cjs and Firebase public configuration point to the intended project and named database ai-studio-b0448c73-0ffa-421e-baaf-f24d3b06a5c9. Use a separate staging project first. Enable Phone and Anonymous providers and authorize your domains. Supply Firebase Admin application default credentials through a server workload identity or GOOGLE_APPLICATION_CREDENTIALS outside the repository. Never package keys. Back up Firestore and test migrations on representative records. Review and deploy rules to the intended database with the matching API. Coordinate the service worker update because old clients using direct writes may fail. Check legacy admin reports separately for new profiles.

## Data and limits
The profile API verifies identity and records UID profiles, unique phone mappings, device progress and transfers transactionally. Retain legacy records. Verify imported totals before rollout. Only server-recorded anonymous counts qualify for transfer. Wait for pending counts to sync before verification. Offline counts remain on the originating device until synced. Clearing storage can lose pending counts. UID isolation is not encryption against scripts on the same origin. Keep third-party scripts restricted. Monitor Firestore document size as the daily map grows and move older days to a paginated subcollection before reaching document limits.

Name corrections require fresh phone authentication. Phone corrections open a private japReviews request. A trusted operator must verify ownership of the replacement number, check uniqueness and reconcile Auth and Firestore mappings before approval. No automatic phone reassignment or operator UI is included.

## Repeat local tests
On Linux use Java 21 and export FIRESTORE_JAR as the absolute path to the Firestore emulator jar v1.19.8. Run bash tests/firestore.sh. For browser tests install firebase-tools@16.0.1 with npm install --no-save, install Python playwright and run python3 -m playwright install chromium. Run bash tests/browser.sh with ports 8181, 8787 and 9099 free. These tests use isolated emulator data. Use test numbers in staging before live SMS. Check physical Android and iOS installed PWA reopening, storage loss, revocation, offline retries and production rules before release.
