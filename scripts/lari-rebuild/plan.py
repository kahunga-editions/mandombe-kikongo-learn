import json,re
inv=json.load(open('/root/vc/rebuild/inventory.json'))
src={re.sub(r"[^a-z ]"," ",k.lower()).split().__str__() for k in json.load(open('/dev-server/scripts/lari-recording-sources.json'))}
V='aeiou'
def norm(t): return re.sub(r"[^a-z ]"," ",t.replace("\\n"," ").lower().replace('é','e').replace('è','e')).split()
def syl(w):
    out=[];cur=''
    for c in w:
        cur+=c
        if c in V: out.append(cur);cur=''
    if cur:
        if out: out[-1]+=cur
        else: out=[cur]
    return out
words={}
for i in inv: words.setdefault(i['word'],[]).append(i)
sylls={}
for i in inv:
    k=0
    ss=syl(i['word'])
    for j,s in enumerate(ss):
        pos='i' if j==0 else ('f' if j==len(ss)-1 else 'm')
        sylls.setdefault(s,[]).append((i,k,k+len(s),pos)); k+=len(s)
res=[]
for line in open('/root/vc/rebuild/targets.txt'):
    t=line.strip(); w=norm(t)
    if not w or str(w) in src: continue
    whole=sum(x in words for x in w); miss=[]; nsyl=0
    for x in w:
        if x in words: continue
        for s in syl(x):
            nsyl+=1
            if s not in sylls: miss.append(x); break
    res.append({'text':t,'words':w,'whole':whole,'nsyl':nsyl,'missing':sorted(set(miss))})
json.dump(res,open('/root/vc/rebuild/targets.json','w'),ensure_ascii=False)
ok=[r for r in res if not r['missing']]
print(len(res),'missing phrases;',len(ok),'fully rebuildable')
from collections import Counter
c=Counter(m for r in res for m in r['missing']);print(len(c),'words not rebuildable'); print(c.most_common(15))
for r in sorted(ok,key=lambda r:(r['nsyl'],-r['whole']))[:25]: print(r['whole'],len(r['words']),r['nsyl'],r['text'])
