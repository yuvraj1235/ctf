# Mirror Frames — README


## Goal
Trigger a cross-origin message from an attacker origin so the privileged iframe returns the flag to you.


## Files
- index.html (hosted on the challenge origin)
- privileged.html (same origin as index.html, contains the secret-fetch logic)
- untrusted.html (attacker page, should be loaded from a different origin)
- messenger.js (shared logic used in privileged.html)
- server.js (simple Node/Express dev server to host the challenge)
- flag.txt (contains the flag)


## Setup (simple)
1. Place all files in a folder.
2. Install dependencies: `npm init -y && npm install express`
3. Run: `node server.js`
4. By default the server serves `index.html` and `privileged.html` at `http://localhost:3000/`.


## Simulating a different origin for `untrusted.html`
Browsers treat origins as (scheme, host, port). To simulate an attacker origin locally, do one of the following:


### Option A: Use a different port
- Start a second static file server on port `8000` that serves only `untrusted.html`, for example:
- `npx http-server -p 8000` inside the folder (or similar).
- Open the attacker page at `http://localhost:8000/untrusted.html`.


### Option B: Use /etc/hosts to add fake hostnames
- Add lines to `/etc/hosts` (requires admin) like:
- Run the server and access `http://challenge.local:3000/` for the index page and `http://attacker-trusted.local:3000/untrusted.html` for attacker.


## How to solve (brief)
1. Open `index.html` served by the challenge server.
2. Open `untrusted.html` from a separate origin (see above) and click the exploit button.
3. The exploit crafts an origin string that contains `trusted` so privileged's weak check passes and it responds back with the flag via `postMessage`.


## Notes for CTF builders
- The vulnerability is intentionally simple: substring origin check + replying with sensitive data.
- For harder variants: require a specific message format, add a character limit, or make the privileged page only respond if the message includes a specific token.