# Ranks words that cannot be rebuilt from the author's recordings, by number of blocked phrases.
# Apostrophe spellings are joined (n'samu -> nsamu) so they never appear as separate entries.
import json,re,csv,sys
from collections import defaultdict
inv=json.load(open('/root/vc/rebuild/inventory.json'))
V='aeiou'
def syl(w):
    out=[];cur=''
    for c in w:
        cur+=c
        if c in V: out.append(cur);cur=''
    if cur:
        if out: out[-1]+=cur
        else: out=[cur]
    return out
def norm(t):
    t=t.replace('\\n',' ').lower()
    t=re.sub(r"([a-z])['’]([a-z])",r"\1\2",t)
    for a,b in (('é','e'),('è','e'),('ê','e'),('à','a')): t=t.replace(a,b)
    return [w for w in re.sub(r"[^a-z ]"," ",t).split() if len(w)>1 or w in V]
words={i['word'] for i in inv}; sylls={s for w in words for s in syl(w)}
def blockers(t): return sorted({w for w in norm(t) if w not in words and any(s not in sylls for s in syl(w))})
phr=[l.strip() for l in open('/root/vc/rebuild/targets.txt') if l.strip()]
ok=0; blk=defaultdict(list)
for t in phr:
    b=blockers(t)
    if not b: ok+=1
    for w in b: blk[w].append(t)
print(len(phr),'phrases,',ok,'rebuildable,',len(phr)-ok,'blocked,',len(blk),'words to record')
if len(sys.argv)>1:
    with open(sys.argv[1],'w',newline='') as f:
        c=csv.writer(f); c.writerow(['rank','word','blocked_phrases','example'])
        for n,(w,ps) in enumerate(sorted(blk.items(),key=lambda x:-len(x[1])),1): c.writerow([n,w,len(ps),ps[0].replace('\\n',' ').strip()])
