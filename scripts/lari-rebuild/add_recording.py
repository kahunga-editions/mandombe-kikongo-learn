# Usage: python3 add_recording.py <mp3> "<words spoken>"
# Aligns an author recording (private, never published) and appends its words to the rebuild inventory.
import json,re,shutil,subprocess,sys,torch,numpy as np
from pathlib import Path
import torchaudio
src,text=sys.argv[1],sys.argv[2]
dst=Path('/root/vc/orig')/('author_'+re.sub(r'[^a-z0-9]+','_',text.lower()).strip('_')+'.mp3')
shutil.copy(src,dst)
words=re.sub(r"[^a-z ]"," ",re.sub(r"([a-z])['’]([a-z])",r"\1\2",text.lower())).split()
b=torchaudio.pipelines.MMS_FA; model=b.get_model(with_star=False); tok=b.get_tokenizer(); al=b.get_aligner()
raw=subprocess.run(['ffmpeg','-v','error','-i',str(dst),'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
wav=torch.from_numpy(np.frombuffer(raw,np.float32).copy())[None]
with torch.inference_mode(): em,_=model(wav)
spans=al(em[0],tok(words)); r=wav.shape[1]/em.shape[1]/16000
p='/root/vc/rebuild/inventory.json'; inv=json.load(open(p))
inv=[i for i in inv if i['file']!=str(dst)]
for w,sp in zip(words,spans):
    inv.append({'word':w,'file':str(dst),'chars':[[s.start*r,s.end*r,float(s.score)] for s in sp],'phrase':text,'author':True})
    print(w,round(sp[0].start*r,2),round(sp[-1].end*r,2),'score',round(float(np.mean([s.score for s in sp])),2))
json.dump(inv,open(p,'w'))
