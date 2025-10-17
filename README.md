# Noted-Variant CTF (Educational)

## Overview
This is an intentionally-vulnerable Node.js/Express web application intended for CTF practice.
It is *self-contained* and **must be run locally** in a safe environment.

Theme: notes app + "report preview" feature.
Vulnerability (intentional): The app stores notes as HTML using unescaped EJS output.  
The report feature fetches the reported URL server-side and saves the raw HTML; the preview endpoint embeds that HTML without an iframe sandbox, enabling cross-window interactions in some attack flows.

**Goal:** Exploit the web app to retrieve the `flag` stored in an admin-only note.

## What you'll find in this package
- `app.js` — Express application (in-memory stores; minimal dependencies)
- `package.json` — npm metadata
- `views/` — EJS templates
- `public/` — static CSS
- `flag.txt` — the secret flag (the server will also create an admin note with this flag)
- `README.md` — this file

## How to run (locally)
1. Ensure you have Node.js (>=16) and npm installed.
2. In the project folder:
   ```bash
   npm install
   node app.js
   ```
3. Open `http://localhost:3000` in your browser.

Default seeded accounts:
- admin / admin (contains the flag in a protected note)
- Attacker can register new accounts.

## Hints (do not include exploit payloads)
- Notes are rendered using EJS unescaped output.
- The report feature performs a **server-side fetch** of the reported URL and stores the raw response HTML.
- The preview page embeds the fetched HTML directly into the response — think about window names and same-origin interactions between windows loaded from the *same origin* served by this app instance.
- Try to craft a flow where the previewed content and the notes page can reach each other in the browser environment.

## Safety
This app is intentionally vulnerable for learning. Do **not** expose it publicly. Run it in an isolated, local environment.

Enjoy and learn safely!
# ctf
