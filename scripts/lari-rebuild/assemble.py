import json,re,subprocess,numpy as np,sys
from pathlib import Path
exec(open('/root/vc/rebuild/plan.py').read().split('res=[]')[0])
import os; RAW=os.environ.get('RAW','/root/vc/rebuild/raw'); SR=16000; cache={}
def load(f):
    if f not in cache:
        raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
        cache[f]=np.frombuffer(raw,np.float32)
    return cache[f]
def cut(f,a,b):
    x=load(f)[max(0,int(a*SR)):int(b*SR)].copy(); r=np.sqrt((x**2).mean())+1e-6; x=x*(0.08/r)
    n=min(int(.012*SR),len(x)//4)
    if n>1: w=0.5-0.5*np.cos(np.linspace(0,np.pi,n)); x[:n]*=w; x[-n:]*=w[::-1]
    return x
def score(i,a,b): return np.mean([c[2] for c in i['chars'][a:b]])
def xjoin(parts,fade):
    out=parts[0]; n=int(fade*SR)
    for p in parts[1:]:
        if n and len(out)>n and len(p)>n:
            r=np.linspace(0,1,n); out=np.concatenate([out[:-n],out[-n:]*(1-r)+p[:n]*r,p[n:]])
        else: out=np.concatenate([out,p])
    return out
def word_audio(w):
    if w in words:
        i=max(words[w],key=lambda i:score(i,0,len(w))); c=i['chars']
        return cut(i['file'],c[0][0]-.02,c[-1][1]+.03),'whole'
    ss=syl(w); parts=[]
    for j,s in enumerate(ss):
        pos='i' if j==0 else ('f' if j==len(ss)-1 else 'm')
        cands=sylls[s]; pref=[c for c in cands if c[3]==pos] or cands
        i,a,b,_=max(pref,key=lambda c:score(c[0],c[1],c[2])); c=i['chars']
        parts.append(cut(i['file'],c[a][0]-.01,c[b-1][1]+.025))
    return xjoin(parts,.035),'syllables:'+'-'.join(ss)
def build(text,out):
    pieces=[];how=[]
    for w in norm(text):
        a,h=word_audio(w); pieces.append(a); how.append(f'{w} ({h})')
    gap=np.zeros(int(.025*SR),np.float32); seq=[]
    for p in pieces: seq+=[p,gap]
    y=xjoin(seq[:-1],.02); y=y/ (np.abs(y).max()+1e-6)*.9
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','highpass=f=70,afftdn=nf=-30,agate=threshold=0.02:ratio=3:release=60,loudnorm=I=-18',out],input=y.astype(np.float32).tobytes(),check=True)
    return how
if __name__=='__main__':
    sel=json.load(open('/root/vc/rebuild/selection.json')); Path(RAW).mkdir(exist_ok=True); log=[]
    for n,t in enumerate(sel,1): log.append({'n':n,'text':t,'parts':build(t,f'{RAW}/{n:02d}.wav')})
    json.dump(log,open('/root/vc/rebuild/build-log.json','w'),ensure_ascii=False,indent=1); print(json.dumps(log,ensure_ascii=False,indent=1))
