import numpy as np,subprocess,json
def uniform_filter1d(x,n):
    c=np.cumsum(np.concatenate([[0],np.pad(x,(n//2,n-n//2-1),mode='edge')]));return np.maximum(0,(c[n:]-c[:-n])/n)
SR=48000;N=76*SR
def load(f,af='anull'):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
db=lambda x:10**(x/20)
def rms(x):  # loudest-500ms rms
    p=uniform_filter1d((x**2).mean(1),min(len(x),SR//2));return np.sqrt(p.max()+1e-12)
v=load('voice.wav','acompressor=threshold=-24dB:ratio=3:attack=6:release=120:makeup=6,equalizer=f=3200:t=q:w=1.2:g=2');v=np.pad(v,((0,max(0,N-len(v))),(0,0)))[:N]
v*=db(-14)/rms(v)
env=(np.abs(v).max(1)>db(-38)).astype(float);env=uniform_filter1d(env,int(.45*SR));env=np.clip(env*1.6,0,1);env=uniform_filter1d(env,int(.12*SR))
m=load('music.mp3')[:N];m=np.pad(m,((0,N-len(m)),(0,0)));m*=db(-19)/rms(m)
g=np.interp(np.arange(N)/SR,[0,62,66,71,76],[0,0,2,2,1]);m*=db(g)[:,None]
sx=np.zeros((N,2))
C={}
# file, start, dur, level(dB rms of loudest half second), fade in, fade out, extra filter
def add(f,t,d,l,fi=.05,fo=.25,af='anull'):
    k=(f,af)
    if k not in C:C[k]=load(f+'.mp3',af)
    x=C[k];n=int(d*SR)
    if len(x)<n:
        r=[x];L=len(x)
        while L<n:r.append(x);L+=len(x)
        x=np.concatenate(r)
    x=x[:n].copy();x*=db(l)/rms(x);pk=np.abs(x).max();x*=min(1,db(l+13)/pk)
    a,b=int(fi*SR),int(fo*SR)
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,min(b,len(x)))[:,None]
    i=int(t*SR);x=x[:N-i];sx[i:i+len(x)]+=x
LP='lowpass=f=1600,lowpass=f=2600'
add('space',0,1.9,-27,0,.4);add('whoosh',1.45,.8,-28);add('shrink',1.95,1.8,-21,0,.4);add('whoosh',2.5,1.1,-27);add('impact',3.35,1.4,-24,0,.5)
add('suburb',1.6,9.7,-34,.2);add('steps',4.0,1.2,-38);add('whoosh',7.75,.7,-30);add('dog',8.0,3.3,-27,.1,.5);add('thud',9.2,1.4,-31,.1,.4)
add('whoosh',11.2,.7,-30);add('grass',11.35,2.5,-29,.1);add('suburb',11.35,10.2,-36,.3,.6);add('heave',14.05,2.5,-34,.2);add('steps',16.45,2.2,-34);add('wind',18.4,3.2,-29,.6,.4)
add('jpstreet',21.6,7.9,-33,.2);add('steps',21.7,2.6,-35);add('whoosh',24.1,.8,-30);add('wind',25.4,1.9,-33,.3);add('heave',27.4,2.0,-35)
add('station',29.45,5.8,-33,.2);add('wind',30.6,2.0,-29,.4,.4);add('jtrain',32.95,2.3,-34,.4,.6,LP);add('impact',32.95,1.6,-27,0,.6)
for i,t in enumerate((35.5,35.95,36.5,37.0,37.45,37.9,38.4,38.9)):add('splash',t,.9,-28-(i%3),0,.3)
add('rainbed',35.3,4.2,-32,.1,.3)
add('jpstreet',39.45,3.7,-38,.1);add('thud',39.6,1.9,-27,.1,.3);add('cat',41.2,2.0,-23,.05,.4);add('gasp',41.55,1.6,-29);add('impact',42.35,.9,-26,0,.4)
add('reveal',43.1,2.0,-29);add('kitchen',43.1,11.0,-37,.2);add('crowd',43.1,4.4,-34,.1);add('crunch',44.8,.8,-31);add('crunch',46.2,.8,-32);add('pop',45.0,.5,-31)
add('town',47.55,6.5,-31,.2);add('whoosh',47.4,.8,-30);add('chime',48.2,1.0,-34,0,.3,LP)
add('kitchen',54.0,3.1,-38,.1);add('whoosh',57.3,.8,-30);add('jpstreet',57.45,2.8,-35,.1);add('steps',57.2,2.6,-36);add('heave',60.35,2.85,-29,.1);add('crowd',60.4,2.8,-34,.2)
add('jpstreet',63.2,3.0,-35);add('steps',63.3,2.6,-37);add('riser',63.6,2.6,-30,.8,.1);add('boom',66.2,1.5,-22,0,.6);add('reveal',66.25,2.4,-27);add('crowd',66.2,4.8,-31,.1,.4);add('town',66.3,4.6,-35)
add('suburb',71,3.5,-35);add('dog',71.1,3.0,-32,.1,.4);add('pop',71.2,.5,-29);add('pop',72.55,.5,-29);add('whoosh',74.3,.8,-27);add('space',74.5,1.5,-29,.1,.4)
duck=lambda x,d:x*db(-d*env)[:,None]
mix=v+duck(m,8.5)+duck(sx,3.5)
f=int(.12*SR);mix[-f:]*=np.linspace(1,0,f)[:,None]
for n,x in(('mix',mix),('_v',v),('_sm',duck(m,8.5)+duck(sx,3.5)),('_sx',duck(sx,3.5))):
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-',n+'.wav'],input=x.astype(np.float32).tobytes(),check=True)
on=env>.9
r=lambda x,s:20*np.log10(np.sqrt((x[s]**2).mean())+1e-9)
print('voice',r(v,on),'music',r(duck(m,8.5),on),'sfx',r(duck(sx,3.5),on))
sm=duck(m,8.5)+duck(sx,3.5)
bad=[(t,round(r(v,slice(t*SR,(t+1)*SR))-r(sm,slice(t*SR,(t+1)*SR)),1)) for t in range(76)]
print('voice-minus-bed < 9 dB:',[b for b in bad if b[1]<9])
