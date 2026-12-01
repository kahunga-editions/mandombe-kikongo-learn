# Architecture rules

- Route Premium billing through `src/lib/premiumBilling.ts`; role-based access is not a paid subscription, and same-tab navigation avoids blocked payment popups.
- Edge functions authenticate using the managed `SUPABASE_ANON_KEY` when no privileged database operations are required; the browser publishable-key variable is not a server runtime secret.
- Stripe webhook signatures are verified on the raw body; current paid subscription state is reconciled through a service-only atomic RPC with duplicate/out-of-order protection, and access checks enforce the stored expiration date.
- PayPal lifetime Premium orders are created and captured server-side through the connector gateway; only confirmed captures create `full_premium` lifetime unlocks.
- Keep the retired `create-checkout` endpoint as a non-charging 410 response and remove subscription checkout/portal links from the UI to prevent stale clients from opening a new recurring purchase; retain existing paid-access reconciliation.
- Lari audio playback prefers the site's own permanent files: whole-word recordings from the storage cache first, then syllable clips assembled in the browser by `src/lib/lariSyllableEngine.ts` from `public/audio/lari/syllables/manifest.json`; a missing clip must surface as an unavailable-audio error, never a substitute voice.
- The Masono Mandombe font has a very tall ascent with ink sitting on the baseline; glyphs in fixed boxes need `leading-none` plus an upward translateY (measured, ~1.08em at large sizes) to sit centred, otherwise they fall out of their frame.
- Real Lari phrase recordings live in `public/audio/lari/phrases/` with `manifest.json` (normalized phrase -> file); `MandombeSpeaker` plays them before any remote or syllable audio, so recordings never depend on Drive or ElevenLabs.
- Phrase audio served from `public/audio/lari/phrases/` is self-hosted Seed-VC conversion into the Mbuta Matondo voice (reference: audio of `public/videos/mbuta-matondo-intro.mp4`); human source recordings guide pronunciation only and are never served, so the site stays independent of ElevenLabs.
