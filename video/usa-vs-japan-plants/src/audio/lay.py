import json,subprocess,os,sys
k=sys.argv[1];os.chdir(k);C=json.load(open('clips.json'));X=json.load(open('../lay.json'))[k];tp=X.get('tempo',1);T=X['T']
L=[c['len']/tp for c in C];w=X.get('w',{});g=[float(w.get(str(i+1),1)) for i in range(12)];tail=X.get('tail',1.4)
u=(T-.2-tail-sum(L))/sum(g);st=[.2]
for i in range(12):st.append(st[-1]+L[i]+g[i]*u)
W=[];a=['ffmpeg','-y','-loglevel','error'];f=''
for i,c in enumerate(C):
    a+=['-i',f'v_{i+1:02d}.wav'];d=int(st[i]*1000);f+=f'[{i}:a]atempo={tp},highpass=f=70,adelay={d}|{d}[a{i}];'
    for q,s,e in c['words']:W.append([q,round(st[i]+s/tp,3),round(st[i]+max(e,s+.08)/tp,3),i])
f+=''.join(f'[a{i}]' for i in range(13))+f'amix=inputs=13:normalize=0,apad=whole_dur={T},atrim=0:{T}[o]'
subprocess.run(a+['-filter_complex',f,'-map','[o]','-ac','1','-ar','48000','voice.wav'],check=True)
os.makedirs('../../web/w',exist_ok=True);json.dump(W,open(f'../../web/w/{k}.json','w'))
S=json.load(open('../scripts.json'))[k];print(k,'T',T,'gap',round(u,2))
for i in range(13):
    print(i+1,round(st[i],2),'-',round(st[i]+L[i],2),' '.join(f"{q}@{s:.1f}" for q,s,e,j in W if j==i))
