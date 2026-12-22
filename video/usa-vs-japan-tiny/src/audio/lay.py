import json,subprocess
C=json.load(open('clips.json')); T=76.0
st=[0.2,4.1,11.5,16.6,21.75,29.6,35.45,39.75,43.4,47.75,54.15,63.4,71.05]
tp={}
W=[];args=['ffmpeg','-y','-loglevel','error'];f=''
for i,c in enumerate(C):
    k=tp.get(i,1); args+=['-i',f'v_{i+1:02d}.wav']; d=int(st[i]*1000)
    f+=f'[{i}:a]atempo={k},highpass=f=70,adelay={d}|{d}[a{i}];'
    e=st[i]+c['len']/k; nx=st[i+1] if i<12 else T; print(i+1,st[i],round(e,2),'gap',round(nx-e,2))
    ws=c['words']
    for j,(w,s,en) in enumerate(ws):
        W.append([w,round(st[i]+s/k,3),round(st[i]+max(en,s+.08)/k,3),i])
f+=''.join(f'[a{i}]' for i in range(13))+f'amix=inputs=13:normalize=0,apad=whole_dur={T},atrim=0:{T}[o]'
subprocess.run(args+['-filter_complex',f,'-map','[o]','-ac','1','-ar','48000','voice.wav'],check=True)
json.dump(W,open('../web/words.json','w'))
