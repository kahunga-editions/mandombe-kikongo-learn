"""Publish only completed local Seed-VC conversions; never upload source voices.

Run with Python after a conversion batch, or rerun to install newly finished clips.
The original recording map is private source configuration, not served app media.
"""
import argparse
import json
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--converted-dir', required=True, type=Path)
args = parser.parse_args()
sources = json.loads((ROOT / 'scripts/lari-recording-sources.json').read_text())
destination = ROOT / 'public/audio/mbuta/manifest.json'
catalogue = json.loads(destination.read_text()) if destination.exists() else {
    'version': 1, 'voice': 'mbuta-matondo', 'entries': []
}
entries = {(e['lang'], e['text']): e for e in catalogue['entries']}
by_file = {}
for text, path in sources.items():
    by_file.setdefault(Path(path).name, []).append(text)

uploads = []
ready = []
for filename, texts in by_file.items():
    # A shared recording cannot attest two different phrases.
    if len(texts) != 1:
        continue
    converted = args.converted_dir / filename
    if not converted.is_file() or time.time() - converted.stat().st_mtime < 10:
        continue
    check = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(converted),
                            '-f', 'null', '-'], capture_output=True)
    if check.returncode != 0 or check.stderr:
        continue
    pointer = ROOT / f'src/assets/mbuta/{converted.stem}.mp3.asset.json'
    ready.append((texts[0], pointer))
    if not pointer.exists():
        uploads.append({'file': str(converted), 'pointer': str(pointer)})

if uploads:
    (ROOT / 'src/assets/mbuta').mkdir(parents=True, exist_ok=True)
    def upload(item):
        pointer = Path(item['pointer'])
        temporary = pointer.with_suffix('.uploading')
        try:
            with temporary.open('w') as handle:
                subprocess.run(['lovable-assets', 'create', '--file', item['file'],
                                '--filename', 'mbuta-' + Path(item['file']).name],
                               stdout=handle, check=True)
            json.loads(temporary.read_text())
            temporary.replace(pointer)
        finally:
            temporary.unlink(missing_ok=True)
    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(upload, uploads))

for text, pointer in ready:
    if not pointer.exists():
        continue
    asset = json.loads(pointer.read_text())
    if not asset.get('url') or asset.get('content_type') != 'audio/mpeg':
        continue
    entries[('lari', text)] = {'lang': 'lari', 'text': text, 'url': asset['url']}

catalogue['entries'] = sorted(entries.values(), key=lambda e: (e['lang'], e['text']))
destination.parent.mkdir(parents=True, exist_ok=True)
temporary = destination.with_suffix('.tmp')
temporary.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n')
temporary.replace(destination)
print(f"Installed {len(catalogue['entries'])} converted recordings; "
      f"{len(sources) - len(catalogue['entries'])} source mappings still pending or ambiguous.")