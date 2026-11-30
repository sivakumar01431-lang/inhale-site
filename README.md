# INHALE website
**Run locally:** `cd inhale && python3 -m http.server 8000` → open http://localhost:8000 (ES modules need a server, not file://).
**Publish:** copy all files except `server/` into your GitHub Pages repo, commit, push. Custom domain: repo Settings → Pages → Custom domain; add a CNAME record at your DNS pointing to `<username>.github.io`.
**Payments:** GitHub Pages is static, so deploy `server/` separately (Render/Railway). Set env vars from `.env.example` (ALLOWED_ORIGIN = your site), then put the backend URL in `config.js`. Test with Razorpay *test keys* before going live. Never put the key secret in the frontend.
