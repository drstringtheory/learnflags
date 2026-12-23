import json,subprocess,base64,sys,concurrent.futures as cf
V='TX3LPaxmHKxFdv7VOQHJ';A=json.load(open('scripts.json'))
def go(k,i):
    S=A[k];r=dict(text=S[i],model_id='eleven_multilingual_v2',seed=7+i,voice_settings=dict(stability=0.42,similarity_boost=0.8,style=0.3,use_speaker_boost=True,speed=1.05))
    if i: r['previous_text']=S[i-1]
    if i<12: r['next_text']=S[i+1]
    for _ in range(4):
        try:d=json.loads(subprocess.run(['curl','-s','-X','POST',f'https://api.elevenlabs.io/v1/text-to-speech/{V}/with-timestamps?output_format=mp3_44100_128','-H','Content-Type: application/json','-H','xi-api-key: dummy','-d',json.dumps(r)],capture_output=True).stdout)
        except Exception as e:d={'e':str(e)}
        if 'audio_base64' in d:break
    else:return k,i,d
    open(f'{k}/vo_{i+1:02d}.mp3','wb').write(base64.b64decode(d['audio_base64']));json.dump(d['alignment'],open(f'{k}/vo_{i+1:02d}.json','w'));return k,i+1,round(d['alignment']['character_end_times_seconds'][-1],2)
J=[(k,int(i)-1) for k in sys.argv[1].split(',') for i in (sys.argv[2].split(',') if len(sys.argv)>2 else range(1,14))]
with cf.ThreadPoolExecutor(4) as ex:
    R=list(ex.map(lambda j:go(*j),J))
t={}
for k,i,d in R:
    if isinstance(d,dict):print(k,i,d)
    else:t[k]=t.get(k,0)+d
print(t)
