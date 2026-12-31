# Amit Dube mobile website and PWA • V20

## Apply to your existing project

Use Amit-Dube-V20-Patch.zip for the Google AI Studio project that supplied this export. Unzip into the directory containing package.json and vercel.json. Merge public/ and replace the matching files. Keep every other file, including existing Firebase configuration and environment variables. If the project changed after the export, review local differences before replacing newer edits.

Suggested instruction for Google AI Studio after uploading the patch

> Apply the files from the V20 patch to the matching paths at the project root. Preserve my current Firebase configuration, credentials, backend and unrelated files. Merge the public directory. Keep the exact CSS, HTML, artwork and JavaScript supplied in the patch. Use the existing Vercel settings, npm run build and public output. Run npm test, npm run lint and node test-api.mjs with the database unconfigured. Preview index.html, ramkatha.html, invite.html, gallery.html and jap.html at 390 × 844. Confirm darshan.css loads and sw.js uses an amit-dube-v20 cache. Report actual results before publishing.

## Full source

Amit-Dube-V20-Project.zip is the full alternative. Its Firebase web API key is a placeholder. Restore the original root firebase-applet-config.json privately or supply FIREBASE_WEB_CONFIG at build and runtime as expected by web-config.cjs. Preserve your existing Vercel environment settings. Do not commit private keys. No .env files or node_modules are included.

Use Node 24. Run npm ci, npm run build and npm start, then visit http://localhost:3000. Use the existing Vercel project to deploy a preview from the project root. Check real OTP, account recovery and sync with authorized test accounts before promoting to production. Reopen any installed PWA after activation of the new worker.

## Changes

The portrait phone UI is the target. Hindi hero, Ramkatha poster and Jap header use cropped sections of supplied artwork as visual backgrounds. Buttons, forms, counters and beads are separate live controls. The desktop homepage keeps its previous composition. Marathi and English use translated layouts. The invitation no longer covers the first visit. Use ?poster to request the previous automatic invitation when eligible.

The home artwork uses 21–30 January 2027 as requested. The full event programme covers 21–31 January. The original counted event window remains 22–30 January IST. The OTP screen preserves verified phone registration and anonymous practice. Public rankings depend on real data. No sample numbers were inserted.

The uploaded project controls Vercel output through public/ and package-assets.cjs. The worker cache revision is derived from the packaged files. Reference PNGs are copied into public/ui-* so the Node preview and the CDN resolve the same files. Do not edit generated sw.js alone.

## Local checks

Chromium mobile emulation, 390 × 844. Tested the home event link, gallery lightbox, 2000 × 3000 PNG export, service worker and offline page loading. In local practice the outer and inner counts were 54/0 at 54, 54/1 at 55, 54/54 at 108 and 1/0 at 109. The completion dialog appeared after the floating words. Build, TypeScript, eight domain tests and local API checks passed. Live OTP, production database writes, a real installed device and Vercel deployment were outside these checks.
