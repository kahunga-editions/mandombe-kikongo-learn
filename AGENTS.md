# Architecture rules

- Route Premium billing through `src/lib/premiumBilling.ts`; role-based access is not a paid subscription, and same-tab navigation avoids blocked payment popups.
- Edge functions authenticate using the managed `SUPABASE_ANON_KEY` when no privileged database operations are required; the browser publishable-key variable is not a server runtime secret.
- Stripe webhook signatures are verified on the raw body; current paid subscription state is reconciled through a service-only atomic RPC with duplicate/out-of-order protection, and access checks enforce the stored expiration date.
- PayPal lifetime Premium orders are created and captured server-side through the connector gateway; only confirmed captures create `full_premium` lifetime unlocks.
- Keep the retired `create-checkout` endpoint as a non-charging 410 response and remove subscription checkout/portal links from the UI to prevent stale clients from opening a new recurring purchase; retain existing paid-access reconciliation.
- All speech players use `src/lib/mbutaVoice.ts` and the language-keyed converted-only catalogue in `public/audio/mbuta/manifest.json`; missing recordings surface unavailable audio, never remote TTS or another speaker, to keep voice identity and pronunciation consistent.
- The Masono Mandombe font has a very tall ascent with ink sitting on the baseline; glyphs in fixed boxes need `leading-none` plus an upward translateY (measured, ~1.08em at large sizes) to sit centred, otherwise they fall out of their frame.
- Converted speech is uploaded as immutable asset pointers by `scripts/install-mbuta-audio.py`; human sources and their mapping stay outside public media so publication cannot expose pronunciation-reference voices.

- Missing Lari speech is rebuilt offline by `scripts/lari-rebuild/` (MMS forced alignment of the reference recordings, whole-word reuse first, syllable splicing otherwise, then Seed-VC into Mbuta Matondo); never installed on the site before the author approves samples, so no unvalidated pronunciation ships.
- Author raw voice recordings from `/admin/studio` go only to the private admin-only `voice-raw-recordings` bucket and `voice_studio_items`; they are converted offline to Mbuta Matondo and never served, so the author's voice never ships.
- Dictionary cards draw Mandombe with `src/components/MandombeText.tsx` from the vector grid; a text with any syllable absent from the grid (bare vowels, the h row) is rendered whole by the Masono font, so vector strokes and leftover Latin letters never mix.
- Premium-only texts (story panels 4+, extra vocabulary, advanced Kilolaka meanings) live in `supabase/functions/_shared/premium-content.ts` and reach the browser only through `premium-content` after `_shared/entitlement.ts` confirms access; `PremiumGate` never renders locked children, because blurred or bundled content is readable by anyone.
- Metered speech functions require a caller: `stt-lari` a signed-in account, `elevenlabs-tts-lari`/`tts-lari-cached` the service token or an admin; anonymous calls would spend paid credits.
- Game ratings change only through the `record_battle_result` database function; clients have no write access to `battle_profiles`, so scores cannot be self-assigned.
- Payment return URLs come from `_shared/origin.ts` (fixed allowlist), never from the raw Origin header, and a PayPal order is looked up only if `paypal_orders` ties it to the caller.
