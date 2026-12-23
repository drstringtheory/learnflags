import json
M=json.load(open('meta.json'))
for k in M:
    w=json.load(open(f'web/w/{k}.json'));L=[];c=[]
    for x in w:
        if c and (len(' '.join(y[0] for y in c+[x]))>36 or c[-1][0][-1] in '.?!' or x[1]-c[-1][2]>.6 or (c[-1][0][-1]==',' and len(' '.join(y[0] for y in c))>18)):L.append(c);c=[]
        c.append(x)
    L.append(c);f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000)
    o=[]
    for i,c in enumerate(L):
        e=c[-1][2]+.25
        if i+1<len(L):e=min(e,L[i+1][0][1]-.02)
        o.append(f"{i+1}\n{f(c[0][1])} --> {f(e)}\n{' '.join(y[0] for y in c)}\n")
    open(f'out/{M[k]['slug']}.srt','w').write('\n'.join(o))
