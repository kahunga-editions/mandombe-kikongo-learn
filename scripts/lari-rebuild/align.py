import json,re,subprocess,torch,torchaudio,numpy as np
from pathlib import Path
torch.set_num_threads(2)
b=torchaudio.pipelines.MMS_FA; model=b.get_model(with_star=False); tok=b.get_tokenizer(); al=b.get_aligner()
src=json.load(open('/dev-server/scripts/lari-recording-sources.json'))
def norm(t): return re.sub(r"[^a-z ]"," ",t.replace("\\n"," ").lower().replace('é','e').replace('è','e')).split()
inv=[]
for text,path in src.items():
    f=Path('/root/vc/orig')/Path(path).name
    if not f.exists(): continue
    words=norm(text)
    if not words: continue
    raw=subprocess.run(['ffmpeg','-v','error','-i',str(f),'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
    wav=torch.from_numpy(np.frombuffer(raw,np.float32).copy())[None]
    with torch.inference_mode(): em,_=model(wav)
    try: spans=al(em[0],tok(words))
    except Exception as e: print('skip',text,e); continue
    r=wav.shape[1]/em.shape[1]/16000
    for w,sp in zip(words,spans):
        inv.append({'word':w,'file':str(f),'chars':[[s.start*r,s.end*r,float(s.score)] for s in sp],'phrase':text})
json.dump(inv,open('/root/vc/rebuild/inventory.json','w'))
print(len(inv),'word tokens',len({i['word'] for i in inv}),'distinct')
