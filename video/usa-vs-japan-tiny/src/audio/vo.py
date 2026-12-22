import json,subprocess,base64,sys
V='TX3LPaxmHKxFdv7VOQHJ'
S=[
"What if everyone in America and Japan suddenly shrank to two inches tall?",
"Only people shrink. Houses, food and pets stay exactly the same size. So yes, your dog is now a giant.",
"In an American suburb, the lawn is now a jungle, and the front step is a cliff.",
"Say the supermarket is a mile away. At your new size, that feels like thirty-four miles.",
"In Japan, the corner store may be just down the street. But that vending machine now feels twenty stories tall. And nobody can reach the buttons.",
"And the trains? That little gap at the platform is a canyon. And there is nobody big enough to drive.",
"Then it starts to rain. And every drop hits like a water balloon.",
"Then... the cats notice.",
"But there is good news. One apple can now feed about a hundred people for a day.",
"And that changes everything. A big American home with a full pantry becomes an entire town, with food for years.",
"Japanese homes are often smaller, with less in the cupboard. But neighbors live close, so they team up fast. And one rice ball feeds the whole block.",
"After thirty days, Japan is better connected. But this time, America takes it. Giant pantries beat short walks.",
"Agree? Leave a like. Don't agree? Leave a comment."
]
sp=float(sys.argv[2]) if len(sys.argv)>2 else 1.05
idx=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else range(13)
for i in idx:
    r=dict(text=S[i],model_id='eleven_multilingual_v2',seed=7+i,voice_settings=dict(stability=0.42,similarity_boost=0.8,style=0.3,use_speaker_boost=True,speed=sp))
    if i: r['previous_text']=S[i-1]
    if i<12: r['next_text']=S[i+1]
    d=json.loads(subprocess.run(['curl','-s','-X','POST',f'https://api.elevenlabs.io/v1/text-to-speech/{V}/with-timestamps?output_format=mp3_44100_128','-H','Content-Type: application/json','-H','xi-api-key: dummy','-d',json.dumps(r)],capture_output=True).stdout)
    if 'audio_base64' not in d: print(i,d); continue
    open(f'vo_{i+1:02d}.mp3','wb').write(base64.b64decode(d['audio_base64'])); json.dump(d['alignment'],open(f'vo_{i+1:02d}.json','w'))
    print(i+1,d['alignment']['character_end_times_seconds'][-1],flush=True)
