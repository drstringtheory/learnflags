import json,subprocess
C=json.load(open('clips.json')); T=84.0
st=[0.2,4.55,11.2,17.5,24.0,31.9,39.95,47.2,55.25,63.35,70.55,77.5]
tp={4:1.06,5:1.06,7:1.06,8:1.06}
W=[];args=['ffmpeg','-y','-loglevel','error'];f=''
for i,c in enumerate(C):
    k=tp.get(i,1); args+=['-i',f'v_{i+1:02d}.wav']; d=int(st[i]*1000)
    f+=f'[{i}:a]atempo={k},highpass=f=70,adelay={d}|{d}[a{i}];'
    e=st[i]+c['len']/k; nx=st[i+1] if i<11 else T; print(i+1,st[i],round(e,2),'gap',round(nx-e,2))
    ws=c['words']
    for j,(w,s,en) in enumerate(ws):
        W.append([w,round(st[i]+s/k,3),round(st[i]+max(en,s+.08)/k,3),i])
f+=''.join(f'[a{i}]' for i in range(12))+f'amix=inputs=12:normalize=0,apad=whole_dur={T},atrim=0:{T}[o]'
subprocess.run(args+['-filter_complex',f,'-map','[o]','-ac','1','-ar','48000','voice.wav'],check=True)
json.dump(W,open('../web/words.json','w'))
