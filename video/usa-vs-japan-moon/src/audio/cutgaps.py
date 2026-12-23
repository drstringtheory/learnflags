# shorten internal pauses >GAP, output wav + word timings (clip-local)
import json,subprocess,os,sys
os.chdir(sys.argv[1])
GAP=0.40; tot=0; out=[]
for i in range(1,14):
    a=json.load(open(f'vo_{i:02d}.json')); W=[];cur='';
    for c,s,e in zip(a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']):
        if c.isspace():
            if cur: W.append([cur,st,en]); cur=''
        else:
            if not cur: st=s
            cur+=c; en=e
    if cur: W.append([cur,st,en])
    # real silence via silencedetect
    r=subprocess.run(['ffmpeg','-i',f'vo_{i:02d}.mp3','-af','silencedetect=n=-46dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
    ss=[float(l.split('silence_start: ')[1]) for l in r.splitlines() if 'silence_start' in l]
    se=[float(l.split('silence_end: ')[1].split(' ')[0]) for l in r.splitlines() if 'silence_end' in l]
    dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'vo_{i:02d}.mp3'],capture_output=True,text=True).stdout)
    if len(se)<len(ss): se.append(dur)
    cuts=[]
    for s,e in zip(ss,se):
        if s<=0.02: cuts.append((0,max(0,e-0.03)))
        elif e>=dur-0.05: cuts.append((s+0.12,dur))
        elif e-s>GAP: m=(e-s-GAP)/2; cuts.append((s+GAP/2,e-GAP/2))
    keep=[];p=0
    for s,e in cuts:
        if s>p: keep.append((p,s))
        p=e
    if p<dur: keep.append((p,dur))
    f=''.join(f'[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st={max(0,e-s-0.004)}:d=0.004[k{n}];' for n,(s,e) in enumerate(keep))+''.join(f'[k{n}]' for n in range(len(keep)))+f'concat=n={len(keep)}:v=0:a=1[o]'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'vo_{i:02d}.mp3','-filter_complex',f,'-map','[o]','-ar','44100',f'v_{i:02d}.wav'],check=True)
    mp=lambda t: t-sum(min(t,e)-s for s,e in cuts if t>s)
    L=sum(e-s for s,e in keep); tot+=L
    out.append(dict(len=round(L,3),words=[[w,round(mp(s),3),round(mp(e),3)] for w,s,e in W])); print(i,round(dur,2),'->',round(L,2))
print('total',tot); json.dump(out,open('clips.json','w'))
