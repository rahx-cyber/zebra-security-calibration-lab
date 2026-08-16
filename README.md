# Zebra Security Lab — Setup & Deploy

## What this is
- A static site + Netlify Functions (serverless, no Docker/VM needed)
- 5 Web Security flags (live, interactive - IDOR, XSS, broken access control,
  simulated SQLi, info disclosure)
- 5 Network Security flags (static analysis artifacts - scan output, logs,
  configs - no live scanning, since that genuinely needs a real server)
- One private answer key (ANSWER_KEY_PRIVATE.xlsx) — never deployed, never
  committed to git (see .gitignore)

## 1. Test it locally first (exactly what you asked for)

You have two options:

**Option A — quick static check (what I already used to verify every page loads):**
```
cd zebra-lab/public
python3 -m http.server 8000
```
Then open http://localhost:8000 in your browser. This works for every page
EXCEPT the three interactive Web challenges (profile lookup, login, admin
check) since those need the Netlify Functions running too.

**Option B — full local test including the functions (recommended before you deploy):**
```
npx netlify-cli@latest dev
```
This runs the real functions locally (usually at http://localhost:8888) so
you can click through every single challenge - including the ones that call
/api/profile, /api/login, /api/admin - exactly as it'll behave once deployed.

I already tested the three functions' logic directly (see test_functions.js
in this folder) and confirmed all 5 web flags return correctly - but running
`netlify dev` yourself is the right final check before you send this to
anyone, exactly as you said.

## 2. Push to GitHub

```
cd zebra-lab
git init
git add .
git commit -m "Zebra Security Lab"
git branch -M main
git remote add origin <your empty GitHub repo URL>
git push -u origin main
```

Because of the .gitignore, ANSWER_KEY_PRIVATE.xlsx will NOT be pushed. Keep
that file only on your own machine.

## 3. Connect to Netlify

1. Go to app.netlify.com -> Add new site -> Import an existing project.
2. Pick the GitHub repo you just pushed.
3. Netlify will auto-detect the settings from netlify.toml (publish = "public",
   functions = "netlify/functions") - you shouldn't need to change anything.
4. Deploy. You'll get a live URL like https://your-site-name.netlify.app.

## 4. Before sending it to candidates

- Fill in the testing window dates in public/SCOPE.txt
- Set up your findings-submission Google Form (same pattern as the earlier
  skills self-assessment) and update the placeholder link on index.html
- Run through all 10 flags yourself once on the live Netlify URL (not just
  locally) to confirm the deployed functions work the same way
- Send the live URL + a link to your submission form to the team

## Flag summary (candidate-facing counts only - no difficulty shown to them)
- Web Security: 5 flags
- Network Security Simulation: 5 flags

Full solutions, difficulty tiers, and reproduction steps for every flag are
in ANSWER_KEY_PRIVATE.xlsx (keep this file private).
