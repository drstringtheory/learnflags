import json,subprocess,concurrent.futures as cf
def post(u,r,o):
    subprocess.run(['curl','-s','-X','POST',u,'-H','Content-Type: application/json','-H','xi-api-key: dummy','-d',json.dumps(r),'-o',o]);b=open(o,'rb').read(200);return o,('ERR '+b.decode('utf8','ignore')) if b[:1]==b'{' else 'ok'
X={'splash':('single large water balloon hitting concrete, soft wet splash',1),'rainbed':('steady rain on leaves, calm, medium',5)}
jobs=[('https://api.elevenlabs.io/v1/sound-generation',dict(text=t,duration_seconds=d,prompt_influence=0.5),f'{k}.mp3') for k,(t,d) in X.items()]
with cf.ThreadPoolExecutor(3) as ex:
    for r in ex.map(lambda j:post(*j),jobs): print(*r,flush=True)
