# Builds paced, padded, less-reverberant test variants (A/B/C) without touching existing files.
import os,sys,json,re,subprocess,numpy as np
sys.argv=[sys.argv[0]]
exec(open('/root/vc/rebuild/assemble.py').read().split("if __name__")[0])
V3='/root/vc/rebuild/v3'
P={ # pad=extra audio kept around each word cut; gap/comma/q=pauses (s); lead=edge silence; fade=syllable crossfade
 'A':dict(pad=(.05,.09),gap=.16,comma=.38,q=.28,lead=.45,fade=.05,derev='afftdn=nf=-25,highpass=f=70'),
 'B':dict(pad=(.07,.12),gap=.22,comma=.45,q=.35,lead=.55,fade=.06,derev='afftdn=nf=-22:nr=18,highpass=f=80,lowpass=f=7500'),
 'D':dict(natural=True,pad=(.06,.10),gap=.2,comma=.42,q=.32,lead=.5,fade=.08,derev='afftdn=nf=-24,highpass=f=75'),
 'C':dict(pad=(.06,.10),gap=.19,comma=.42,q=.32,lead=.5,fade=.08,derev='afftdn=nf=-24,highpass=f=75'),
}
def cutp(f,a,b,fade=.02):
    x=load(f)[max(0,int(a*SR)):int(b*SR)].copy(); r=np.sqrt((x**2).mean())+1e-6; x=x*(0.08/r)
    n=min(int(fade*SR),len(x)//4); w=0.5-0.5*np.cos(np.linspace(0,np.pi,n)); x[:n]*=w; x[-n:]*=w[::-1]; return x
def decay(f,t,d,lim=.4):
    # move t outward (d=+1 end, -1 start) until the original recording's sound has faded
    x=load(f); h=int(.01*SR); k=int(t*SR); ref=np.sqrt((x[max(0,k-4*h):k+4*h]**2).mean())+1e-6
    for _ in range(int(lim/.01)):
        seg=x[max(0,k):k+h] if d>0 else x[max(0,k-h):k]
        if len(seg)==0 or np.sqrt((seg**2).mean())<ref*.06: break
        k+=d*h
    return k/SR
def word(w,p,first,last):
    a0,b0=p['pad']
    if w in words:
        toks=words[w]
        if last and p.get('natural'):
            fin=[i for i in toks if norm(i['phrase'])[-1:]==[w]]; toks=fin or toks
        i=max(toks,key=lambda i:score(i,0,len(w))); c=i['chars']
        if p.get('natural'): return cutp(i['file'],decay(i['file'],c[0][0],-1)-.03,decay(i['file'],c[-1][1],1,.6 if last else .3)+.05,.03)
        return cutp(i['file'],c[0][0]-a0,c[-1][1]+b0)
    ss=syl(w); parts=[]
    for j,s in enumerate(ss):
        pos='i' if j==0 else ('f' if j==len(ss)-1 else 'm')
        cands=sylls[s]; pref=[c for c in cands if c[3]==pos] or cands
        i,a,b,_=max(pref,key=lambda c:score(c[0],c[1],c[2])); c=i['chars']
        if p.get('natural') and j==len(ss)-1: parts.append(cutp(i['file'],c[a][0]-p['fade']/2,decay(i['file'],c[b-1][1],1,.6 if last else .3)+.05,p['fade']/2)); continue
        parts.append(cutp(i['file'],c[a][0]-(a0 if j==0 else p['fade']/2),c[b-1][1]+(b0 if j==len(ss)-1 else p['fade']/2),p['fade']/2))
    return xjoin(parts,p['fade'])
def build3(text,p,out):
    toks=[t for t in re.split(r'\s+',text.replace('\\n',' ')) if t]; units=[]
    for t in toks:
        ws=norm(t)
        for k,w in enumerate(ws): units.append((w,(',' in t or ';' in t) and k==len(ws)-1))
    q='?' in text; seq=[np.zeros(int(p['lead']*SR),np.float32)]
    for k,(w,com) in enumerate(units):
        seq.append(word(w,p,k==0,k==len(units)-1))
        if k<len(units)-1:
            g=p['comma'] if com else (p['q'] if q and k==len(units)-2 else p['gap']); seq.append(np.zeros(int(g*SR),np.float32))
    seq.append(np.zeros(int(p['lead']*SR),np.float32))
    y=np.concatenate(seq); y=y/(np.abs(y).max()+1e-6)*.9
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',p['derev']+',loudnorm=I=-18',out],input=y.astype(np.float32).tobytes(),check=True)
sel=json.load(open('/root/vc/rebuild/selection.json'))
for n in (1,4,6):
    for v,p in P.items():
        if os.environ.get('ONLY') and v!=os.environ['ONLY']: continue
        build3(sel[n-1],p,f'{V3}/raw/{n:02d}_{v}.wav')
