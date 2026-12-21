import json,subprocess,base64,sys
V='TX3LPaxmHKxFdv7VOQHJ'
S=["What if every car in America and Japan suddenly vanished?",
"No warning. No explanation. Every private car is gone. But trains, buses and trucks still exist.",
"American highways suddenly become almost empty. But that creates a much bigger problem: getting anywhere.",
"In Japan, millions of urban travelers already have another option: trains, bicycles and walking.",
"In many American suburbs, even buying groceries can mean a long trip. In compact Japanese neighborhoods, daily essentials are often much closer.",
"Within a week, American buses are under pressure. Bicycles become incredibly valuable, and communities start finding new ways to move.",
"But Japan has problems too. Packed trains face even more demand, and rural communities lose a vital way to travel.",
"Fortunately, food deliveries continue in both countries. Trucks still work, so the biggest challenge is connecting people with the supplies they need.",
"By week three, America starts adapting. More buses, delivery services and temporary cycling routes help neighborhoods reconnect.",
"Japanese cities also adapt, but their existing rail networks and compact neighborhoods give many residents a head start.",
"After thirty days, neither country has collapsed. But Japan likely has the advantage in keeping everyday life moving.",
"But what do you think? Could America adapt faster than Japan? And which two countries should face the next challenge?"]
sp=float(sys.argv[2]) if len(sys.argv)>2 else 1.05
idx=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else range(12)
for i in idx:
    r=dict(text=S[i],model_id='eleven_multilingual_v2',seed=7+i,voice_settings=dict(stability=0.42,similarity_boost=0.8,style=0.3,use_speaker_boost=True,speed=sp))
    if i: r['previous_text']=S[i-1]
    if i<11: r['next_text']=S[i+1]
    d=json.loads(subprocess.run(['curl','-s','-X','POST',f'https://api.elevenlabs.io/v1/text-to-speech/{V}/with-timestamps?output_format=mp3_44100_128','-H','Content-Type: application/json','-H','xi-api-key: dummy','-d',json.dumps(r)],capture_output=True).stdout)
    if 'audio_base64' not in d: print(i,d); continue
    open(f'vo_{i+1:02d}.mp3','wb').write(base64.b64decode(d['audio_base64'])); json.dump(d['alignment'],open(f'vo_{i+1:02d}.json','w'))
    print(i+1,d['alignment']['character_end_times_seconds'][-1],flush=True)
