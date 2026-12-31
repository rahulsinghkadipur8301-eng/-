# Ram Jap with sitar

Open Ram-Jap-Sitar.html in a browser for offline local practice. Tap the sound icon at the top right once, then tap a bead or जप करें. The completed mala has a longer three-pulse vibration on supported devices. The speaker starts muted.

For Google AI Studio, import the project files and use AI-Studio-Prompt.txt. The main site uses public/jap.html. All other screens are included as existing dependencies. The standalone HTML is a separate local practice export. Live OTP, database, deployment and physical haptics have not been verified.

## Add the pending spoken word

Place a single authorized female recording saying राम once in public/ram.wav, public/ram.mp3 or public/ram.m4a. Use only one of those names. WAV is preferred. Trim silence at the beginning. The app mixes the recording with the sitar and adds the echo during playback. Without a recording it plays sitar alone. Do not include a private recording in a public site unless you intend to share it.

## Build from the root

    npm ci
    npm run build
    python3 assemble.py
    npm test
    node test-api.mjs
    npm start

Use /jap.html?preview for local practice. Use the existing server configuration for connected use. Never commit private secrets. The sitar was generated with Sound for this project, trimmed and faded to 1.65 seconds. The other artwork and project files come from the supplied project. The optional browser test test-sitar.py runs against the instrumental standalone build before adding a voice. It requires Python Playwright with Chromium and substitutes a vibration logger. It does not access live accounts.
