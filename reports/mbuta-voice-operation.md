# Independent Mbuta Matondo voice operation

All application speech controls now use a single converted-only, language-keyed catalogue. The Professor introduction video retains the actual owned reference voice. Existing commercial TTS endpoints are not called by the frontend. The existing cached audio is preserved in storage, but is not trusted as pronunciation reference or served through the new voice catalogue without verification.

## Conversion

The approved pilot uses Plachtaa/seed-vc with its pretrained checkpoints, not a newly trained model. It conditions each conversion on the owned Professor video's reference audio and the human source recording. This changes vocal identity without text synthesis. Exact pronunciation and emotional fidelity still require listening checks; a waveform or successful playback cannot certify them.

The current sandbox installation is outside the project in `/root/vc/seed-vc`, with Python dependencies in `/root/vc/venv`. It uses Torch CPU with two threads per process. Three conversion batches are running. This is offline processing, not an always-on application server. The 11-second reference was approved for the pilot; more clean reference speech may improve consistency. No claim is made that a distinct voice model has been trained or that training requires a paid service.

For repeatable independent operation, install Seed-VC and its documented dependencies and checkpoints on an owned workstation or compute host. Use the checked-in runner with explicit private paths:

```bash
python scripts/convert-mbuta-voice.py --model-dir /path/to/seed-vc --reference /private/ref.wav --sources /private/originals --output /private/converted
python scripts/install-mbuta-audio.py --converted-dir /private/converted
bun scripts/audit-mbuta-audio.ts
```

GPU hardware is optional for these offline conversions; CPU conversion has succeeded here, but is slower. Hardware sizing for live synthesis has not been benchmarked. The application serves immutable MP3 assets and needs no inference server for completed recordings.

## Remaining coverage

Seed-VC needs an existing speech recording for every new phrase. It cannot read an arbitrary missing dictionary word by itself. The spreadsheet has only a subset of static site text, and no matching recordings for the translation-language corpus. Live Professor and translator output also needs recordings or an independently hosted, validated multilingual/Lari text-to-speech engine; that engine is not implemented.

The original map contains one recording assigned to two different phrases (`tala ku manima` and `tala ku matu`). Both are withheld rather than asserting which pronunciation is correct. Other source mappings also need listening validation where pronunciation is uncertain. Original human MP3 files were removed from public app media; backups remain private and are not uploaded.

Publishing is still a separate user action. Converted files are saved permanently, but public visitors do not receive the updated app code until publication.