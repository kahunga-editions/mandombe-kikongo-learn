from pathlib import Path
import os, sys, subprocess, json
from types import SimpleNamespace
os.chdir('/root/vc/seed-vc')
sys.path.insert(0, os.getcwd())
import inference
import torch
import torchaudio
import soundfile as sf
# Seed-VC appelle torchaudio.save, qui exige TorchCodec dans les versions recentes.
# soundfile ecrit le WAV sans changer le modele ni le contenu audio.
def save_wav(filename, tensor, sample_rate, **_kwargs):
    samples = tensor.detach().cpu().squeeze().numpy()
    sf.write(str(filename), samples, sample_rate)
    return None
torchaudio.save = save_wav
torch.set_num_threads(2)
args = SimpleNamespace(f0_condition=False, auto_f0_adjust=False, semi_tone_shift=0, checkpoint=None, config=None, fp16=False, target=os.environ.get('REF','/root/vc/ref/ref.wav'), diffusion_steps=int(os.environ.get('STEPS','30')), length_adjust=1.0, inference_cfg_rate=0.7, output='/root/vc/rebuild/vcwav')
models = inference.load_models(args)
inference.load_models = lambda _: models
sources = sorted(Path(os.environ.get('RAW','/root/vc/rebuild/raw')).glob(os.environ.get('PAT','*.wav')))
if '--pilot' in sys.argv: sources = sources[:1]
if 'PART' in os.environ: sources = sources[int(os.environ['PART'])::3]
output = Path(os.environ.get('OUT','/root/vc/rebuild/converted')); output.mkdir(exist_ok=True)
failures=[]
for n, source in enumerate(sources, 1):
    dest = output / (source.stem+'.mp3')
    if dest.exists(): continue
    try:
        args.source=str(source)
        inference.main(args)
        wav=Path(args.output)/f'vc_{source.stem}_{Path(args.target).stem}_1.0_{args.diffusion_steps}_0.7.wav'
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(wav),'-af','highpass=f=80,afftdn=nf=-28,adelay=250|250,apad=pad_dur=0.4,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120,loudnorm=I=-16:TP=-1.5','-ar','44100','-b:a','128k',str(dest)],check=True)
        print(f'CONVERTED {n}/{len(sources)} {(source.stem+'.mp3')}', flush=True)
    except Exception as e:
        failures.append({'file':(source.stem+'.mp3'),'error':str(e)})
        print(f'FAILED {(source.stem+'.mp3')}: {e}',flush=True)
Path('/root/vc/rebuild/failures-' + os.environ.get('PART','pilot') + '.json').write_text(json.dumps(failures))
print(f'RESULT {len(list(output.glob("*.mp3")))} files; {len(failures)} failures',flush=True)
if failures: sys.exit(1)
