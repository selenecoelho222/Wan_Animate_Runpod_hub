# Selene Coelho page

Locked, adults-only (18+) pay-to-unlock site. Phase 1: design mockups.

- `mockups/index.html`: three design directions (Eclipse, Rosa, Neon) across four screens (age gate, locked page, unlock, members). Open in a browser.
- Payments: to be decided.
- Real launch needs verified age checks, consent/ID records, protected media and a payment provider that allows adult content.

## Site (selected direction: Eclipse)

`cd site && npm run dev` then open http://localhost:3000 (no dependencies, Node 18+).

- Server-side age gate and pass, signed HttpOnly cookies. Set `SECRET` in production.
- Locked media is served only by `/media/:id` after the pass check; public previews are blurred server-side.
- `noindex`, RTA label, CSP and no-store headers on every response.
- `/pay/mock` works only with `ENABLE_MOCK_PAY=1`. A real provider replaces it later.
- Production TODO: provider-verified age check, real media storage with signed expiring URLs, payment webhook, takedown/DMCA pages, legal text.

## Screenshot protection (what is and is not possible)

`site/public/protect.js` is a deterrent layer: black screen on capture shortcuts, tab/app switch, print and focus loss; blocks right-click, drag, copy and save; media drawn on canvas with a member watermark; 3 strikes revoke the pass.
A web page cannot truly block OS screenshots or a phone photo of the screen. For a real "screenshot comes out black" result:
1. Serve photos as DRM-protected video (Widevine/FairPlay/PlayReady via a DRM provider). Capture is black on most devices.
2. Wrap the site in a native app (Android FLAG_SECURE, iOS capture detection).
3. Keep the per-member watermark so any leak is traceable, and enforce it in the Terms.
