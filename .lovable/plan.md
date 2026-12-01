# Give every recording the Mbuta Matondo voice, free, without ElevenLabs

## What you will get
- All 131 phrase recordings re-voiced in Mbuta Matondo's voice (the voice from the video on the Professor page).
- Pronunciation, rhythm and tone come from the original recordings. The voice heard is only Mbuta Matondo's.
- The new files are stored on the site permanently. No ElevenLabs, no subscription, no cost per use.
- No human voice is ever played on the site. The original recordings are only used as a pronunciation guide, then removed from what the site plays.

## How it works
```text
Mbuta Matondo video (11 s) ──► voice sample (cleaned)
                                      │
Original phrase recording ──► free open-source voice converter ──► same phrase, Mbuta Matondo voice
                                                                          │
                                                                stored on the site for good
```

## Steps
1. Extract Mbuta Matondo's voice from the video and remove any background music or noise.
2. Install a free open-source voice converter here (runs on this machine, no account, no fee).
3. Convert 5 test phrases first and send them to you to listen to.
4. You approve, or ask for adjustments (closer voice, slower, clearer).
5. After your approval only, convert all 131 recordings.
6. Replace the files the site plays with the converted ones. The original human recordings are no longer played anywhere.
7. Check in the preview that clicking a phrase plays the Mbuta Matondo voice.

## Honest limits
- The voice sample is only 11 seconds. The result should clearly sound like Mbuta Matondo, but may be less exact than ElevenLabs. That is why you listen to 5 tests before anything changes.
- This re-voices the 131 existing phrases. Words with no recording still have no sound yet; the same method can later re-voice syllables once they are recorded.
- Nothing reaches your public site until you click Publish.

## Technical details
- Target reference: audio track of `public/videos/mbuta-matondo-intro.mp4`, extracted with ffmpeg, vocals isolated (source separation) and loudness-normalised.
- Converter: zero-shot voice conversion (Seed-VC, OpenVoice v2 as fallback), CPU inference in the sandbox (8 cores, 31 GB RAM available; model weights downloaded once from Hugging Face). Scripts and temp files live in /tmp, never in the app bundle.
- Output: 44.1 kHz mono MP3, loudness matched, written over `public/audio/lari/phrases/*` with `manifest.json` unchanged, so `MandombeSpeaker` playback logic stays as is.
- Originals kept only in /tmp during conversion, not served by the site.
- AGENTS.md rule: phrase audio served by the site must be AI voice converted to the Mbuta Matondo voice; human source recordings are never served.
