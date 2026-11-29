# Screenshot protection plan

A website cannot fully block screenshots. Layers, from weak to strong:

| Layer | What it does | Status |
|---|---|---|
| Deterrent script (`site/public/protect.js`) | Black screen on capture shortcuts, tab switch, print; blocks save/copy; 3 strikes revoke the pass; owner alert via `NOTIFY_WEBHOOK_URL` | Done |
| Per-member watermark | Member ID baked into every image; leaks are traceable and the account is banned | Done (visible). Next: invisible forensic watermark |
| **DRM video (Widevine, FairPlay, PlayReady)** | Photos are served as short DRM-protected video. Screenshots and screen recording come out black where the device supports it | To do |
| **Native app (Android FLAG_SECURE, iOS capture detection)** | OS blocks capture on Android; iOS tells the app a screenshot or recording happened, so we can alert you | To do |

## What DRM gives you, and what it does not
- Android phones with Widevine L1 (hardware): capture is blocked. Most reliable case.
- Safari / iOS / macOS with FairPlay: screenshots of protected video are black.
- Desktop Chrome, Firefox, Edge: software Widevine L3 or PlayReady. Usually black, less reliable. Known bypasses exist.
- A photo of the screen with another phone is never stopped. Only watermark and bans help there.
- Web cannot detect screenshots on iOS. Only a native app can (it gets an event after the screenshot). With that you can alert yourself.

## Providers to quote (check each one's adult-content policy first, many refuse it)
Prices below come from vendor pages and need confirming.
- bunny.net Stream DRM: about $99/month plus per-license fees (about $0.004 per license at 20k-100k). Widevine and FairPlay.
- EZDRM: Universal DRM from about $199.99/month (10,000 licenses). Widevine, PlayReady.
- Castlabs, PallyCon, BuyDRM, Axinom, DoveRunner: quote needed.
- Mux DRM: documented behaviour is a black rectangle on capture.
Ask each: "Do you allow legal adult content from a verified-adult creator?" in writing.

## Plan
1. Pick a DRM provider that allows adult content. Cost is mostly the monthly base fee at this volume.
2. Convert each photo set to a short DRM video (a still frame held for a few seconds, plus real videos).
3. Play it with the provider's player in `/members`. Keep the deterrent script as a second layer.
4. Wrap the site in a native app for stronger Android blocking and iOS alerts, if needed.
5. Add an invisible forensic watermark per member to trace leaks that get past everything else.
