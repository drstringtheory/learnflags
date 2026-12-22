import json,subprocess,concurrent.futures as cf
def post(u,r,o):
    subprocess.run(['curl','-s','-X','POST',u,'-H','Content-Type: application/json','-H','xi-api-key: dummy','-d',json.dumps(r),'-o',o]);b=open(o,'rb').read(200);return o,('ERR '+b.decode('utf8','ignore')) if b[:1]==b'{' else 'ok'
X={'shrink':('magical shrinking sound, fast descending whoosh with soft sparkling tail, playful, not shrill',1.8),
'grass':('small creature pushing through tall dry grass, soft rustling leaves',3.5),
'dog':('big friendly dog sniffing and panting close to microphone, soft',3),
'thud':('giant heavy soft footsteps, deep low thuds, slow',3),
'cat':('large cat low curious meow then deep purr, close, cinematic, not shrill',3),
'gasp':('small crowd of people gasping and running away, light quick footsteps',2.5),
'crunch':('crisp apple crunch bite, close up',1),
'kitchen':('quiet home kitchen ambience, soft fridge hum, warm',8),
'town':('tiny cheerful village ambience, light hammering, friendly murmuring crowd',8),
'wind':('high altitude soft wind over canyon, airy',4),
'heave':('group of people heaving and pulling something together, soft wooden wheels rolling',4)}
jobs=[('https://api.elevenlabs.io/v1/sound-generation',dict(text=t,duration_seconds=d,prompt_influence=0.5),f'{k}.mp3') for k,(t,d) in X.items()]
P="""Playful adventurous cinematic instrumental, 116 BPM, no vocals. Starts IMMEDIATELY, no intro. 0-10s: quirky mysterious pizzicato strings, ticking percussion, curious. 10-34s: adventurous driving groove, big drums hinting at giant scale, marimba and plucks. 34-42s: sneaky suspense, tiptoe bass and low strings. 42-64s: uplifting, warm, triumphant building groove with handclaps. 64-74s: build-up to a big satisfying hit around 70 seconds. 74-80s: confident playful groove that could loop to the beginning, no fade out."""
jobs.append(('https://api.elevenlabs.io/v1/music',dict(prompt=P,music_length_ms=80000,force_instrumental=True),'music.mp3'))
with cf.ThreadPoolExecutor(3) as ex:
    for r in ex.map(lambda j:post(*j),jobs): print(*r,flush=True)
