# Mbuta Matondo voice, self-hosted, no ElevenLabs

## What is possible in this project (checked)
- Reference voice: the video `public/videos/mbuta-matondo-intro.mp4`. Its sound track lasts 11.2 seconds. That is the only Mbuta Matondo sample on the site.
- Pronunciation guides: 131 Kikongo Lari phrase recordings already copied (137 listed, 6 links unreachable).
- Work machine: 8 processor cores, 31 GB memory, 14 GB free disk, no graphics card. Free voice tools and their files can be downloaded here.
- The live website cannot run a voice model itself. It can only play stored sound files. So voices are made here, saved as files, and played by the site.

## What you get
1. A self-hosted Mbuta Matondo voice, built from his real recording, not a generic voice.
2. All 131 phrases re-spoken in his voice, keeping each recording's exact words, rhythm, pauses, emphasis and emotion. No human voice is played on the site.
3. Files saved on the site permanently and played everywhere the speaker button exists (lessons, dictionary, translator, Mandombe pages).
4. A reusable converter: send a new recording, it comes back in Mbuta Matondo's voice and is saved for good.

## Steps
1. Clean the 11-second voice: remove music and noise, keep only his speech.
2. Install free open-source converters here and compare them on 5 test phrases: Seed-VC (copies a voice from a short clip), OpenVoice v2 and RVC.
3. You listen to the 5 tests and choose the closest one. Nothing changes on the site before you approve.
4. Convert all 131 phrases with the chosen tool and replace the files the site plays.
5. Add the "convert a new recording" tool for admins: upload a recording, get it back in his voice, saved permanently.
6. Check in the preview that clicking phrases plays his voice.

## Honest limits and what would make it better
- 11 seconds is short. Short-clip copying gives a recognisable voice, but accent and depth are less exact than a trained model.
- A truly trained model (RVC fine-tune) needs 10 to 30 minutes of clean Mbuta Matondo speech and a graphics card (about 1 to 3 hours on a rented card, a few euros, one time). If you have more of his recordings, it gets much closer.
- On this machine conversion is slow but fine for one-off batches (roughly 10 to 60 seconds per phrase).
- Instant conversion of new recordings inside the live site needs your own always-on server; without it, new recordings are converted here on request.
- Rights: you must own or have permission to use the Mbuta Matondo voice. Please confirm.

## Technical details
- Reference: ffmpeg extract → vocal separation (Demucs) → loudness normalise, 22–44 kHz mono WAV.
- Inference on CPU (PyTorch CPU), weights from Hugging Face, cached outside the app bundle.
- Output MP3 44.1 kHz mono over `public/audio/lari/phrases/*`; `manifest.json` and `MandombeSpeaker` unchanged. Human source files kept only in temp storage.
- Admin converter: upload to a private storage bucket → conversion job run here by script → result to a public audio bucket and the phrase manifest/cache table. Role-checked via `user_roles`.
- Optional later: Docker image of the converter for any GPU/CPU server, called by an edge function.
- AGENTS.md rule: site audio is Mbuta Matondo converted voice; human source recordings are never served.
