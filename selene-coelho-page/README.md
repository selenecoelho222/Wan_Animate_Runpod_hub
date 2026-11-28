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
