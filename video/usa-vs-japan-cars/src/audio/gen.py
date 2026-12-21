import json,subprocess,concurrent.futures as cf
def post(u,r,o):
    subprocess.run(['curl','-s','-X','POST',u,'-H','Content-Type: application/json','-H','xi-api-key: dummy','-d',json.dumps(r),'-o',o]); 
    b=open(o,'rb').read(200); return o,('ERR '+b.decode('utf8','ignore')) if b[:1]==b'{' else 'ok'
X={'vanish':('short futuristic digital dematerialize sound, sparkling particles dissolving, soft low swoosh, not shrill',1.6),
'impact':('deep cinematic sub impact hit with short tail, documentary trailer',2.2),
'suburb':('quiet American suburb morning ambience, gentle birds, light breeze, distant dog bark',9),
'highway':('sparse highway ambience, a few heavy semi trucks passing by from distance',7),
'cart':('single shopping cart rolling slowly across asphalt parking lot, wheels rattle softly',3),
'jpstreet':('Japanese city shopping street ambience, soft footsteps and murmuring crowd, no music, no speech',8),
'crossing':('Japanese railroad crossing warning bell, soft and distant, gentle muffled ding ding ding',4),
'jtrain':('Japanese commuter electric train passing on rails, rhythmic clack, smooth electric hum',5),
'station':('train station platform ambience, footsteps, muffled crowd, no announcements',8),
'steps':('footsteps of one person walking on concrete sidewalk, steady pace, clean',4),
'busstop':('city bus arriving, air brakes hiss softly, folding doors open',3.5),
'bell':('single friendly bicycle bell ring, soft, ding-ding',1.2),
'rural':('Japanese countryside ambience, rice field, soft wind, few cicadas and birds, calm',6),
'warehouse':('busy warehouse loading dock ambience, rolling carts, crates sliding, muffled',8),
'truckdoor':('truck rear roll-up door closing, metallic but soft',2),
'cycle':('bicycle riding by, freewheel clicking softly, tires on asphalt',3),
'chime':('warm soft positive notification chime, two mellow marimba notes',1.2),
'warn':('soft low muted warning tone, single mellow synth thud',1.2),
'riser':('cinematic tension riser building up smoothly, 3 seconds, documentary',3.2),
'space':('deep airy space whoosh, camera flying rapidly toward planet earth',2.5)}
jobs=[('https://api.elevenlabs.io/v1/sound-generation',dict(text=t,duration_seconds=d,prompt_influence=0.5),f'{k}.mp3') for k,(t,d) in X.items()]
P="""Modern documentary instrumental, 112 BPM, subtle electronic percussion, no vocals. Starts IMMEDIATELY with tension, no intro. 0-18s: mysterious, fast, suspenseful pulsing synth bass, ticking percussion. 18-32s: investigative, rhythmic, curious plucks and marimba. 32-46s: more tension and urgency, driving drums and low strings. 46-67s: optimistic, solution-oriented, warm chords, uplifting groove. 67-77s: build-up to a satisfying big hit at 75 seconds. 77-84s: confident curious groove that could loop to the beginning, no fade out."""
jobs.append(('https://api.elevenlabs.io/v1/music',dict(prompt=P,music_length_ms=84000,force_instrumental=True),'music.mp3'))
with cf.ThreadPoolExecutor(3) as ex:
    for r in ex.map(lambda j:post(*j),jobs): print(*r,flush=True)
