"""Offline Seed-VC runner. Install Seed-VC in a separate Python environment.

Human sources must stay outside the application public directory.
Outputs are permanent only after install-mbuta-audio.py uploads them.
"""
import argparse
import json
import os
import subprocess
import sys
from pathlib import Path
from types import SimpleNamespace

parser = argparse.ArgumentParser()
parser.add_argument('--model-dir', required=True, type=Path)
parser.add_argument('--reference', required=True, type=Path)
parser.add_argument('--sources', required=True, type=Path)
parser.add_argument('--output', required=True, type=Path)
parser.add_argument('--part', type=int, default=0)
parser.add_argument('--parts', type=int, default=1)
parser.add_argument('--limit', type=int, default=0, help='Convert at most this many pending sources; 0 means all')
options = parser.parse_args()
if options.parts < 1 or not 0 <= options.part < options.parts:
    parser.error('part must be between zero and parts minus one')
model_dir = options.model_dir.resolve()
reference = options.reference.resolve()
sources_dir = options.sources.resolve()
output = options.output.resolve()
if not reference.is_file():
    parser.error('reference audio is missing')
output.mkdir(parents=True, exist_ok=True)
os.chdir(model_dir)
sys.path.insert(0, str(model_dir))
import inference
import torch
import torchaudio
import soundfile as sf

# Recent torchaudio releases delegate WAV writing to TorchCodec. Seed-VC only
# needs a PCM WAV here, so keep the installation independent of TorchCodec.
def save_wav(filename, tensor, sample_rate, **_kwargs):
    samples = tensor.detach().cpu().squeeze().numpy()
    sf.write(str(filename), samples, sample_rate)

torchaudio.save = save_wav
torch.set_num_threads(2)
args = SimpleNamespace(f0_condition=False, auto_f0_adjust=False, semi_tone_shift=0,
    checkpoint=None, config=None, fp16=False, target=str(reference), diffusion_steps=30,
    length_adjust=1.0, inference_cfg_rate=0.7, output=str(output / 'wav'))
models = inference.load_models(args)
inference.load_models = lambda _: models
sources = sorted(path for path in sources_dir.iterdir()
                 if path.suffix.lower() in {'.mp3', '.wav'})[options.part::options.parts]
if options.limit > 0:
    sources = [path for path in sources
               if not (output / f'{path.stem}.mp3').is_file()][:options.limit]
failures = []
for source in sources:
    dest = output / f'{source.stem}.mp3'
    if dest.is_file():
        continue
    try:
        args.source = str(source)
        inference.main(args)
        wav = Path(args.output) / f'vc_{source.stem}_{reference.stem}_1.0_30_0.7.wav'
        temporary = dest.with_suffix('.partial.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav),
                        '-af', 'highpass=f=80,afftdn=nf=-28,adelay=250|250,apad=pad_dur=0.4,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120,loudnorm=I=-16:TP=-1.5',
                        '-ar', '44100', '-b:a', '128k', str(temporary)], check=True)
        temporary.replace(dest)
        print('CONVERTED', source.name, flush=True)
    except Exception as error:
        failures.append({'file': source.name, 'error': str(error)})
(output / f'failures-{options.part}.json').write_text(json.dumps(failures))
if failures:
    sys.exit(1)