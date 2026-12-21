import numpy as np,subprocess,json
def uniform_filter1d(x,n):
    c=np.cumsum(np.concatenate([[0],np.pad(x,(n//2,n-n//2-1),mode='edge')]));return np.maximum(0,(c[n:]-c[:-n])/n)
SR=48000;N=84*SR
def load(f,af='anull'):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
db=lambda x:10**(x/20)
def rms(x):  # loudest-500ms rms
    p=uniform_filter1d((x**2).mean(1),min(len(x),SR//2));return np.sqrt(p.max()+1e-12)
v=load('voice.wav','acompressor=threshold=-24dB:ratio=3:attack=6:release=120:makeup=6,equalizer=f=3200:t=q:w=1.2:g=2');v=np.pad(v,((0,max(0,N-len(v))),(0,0)))[:N]
v*=db(-14)/rms(v)
env=(np.abs(v).max(1)>db(-38)).astype(float);env=uniform_filter1d(env,int(.45*SR));env=np.clip(env*1.6,0,1);env=uniform_filter1d(env,int(.12*SR))
m=load('music.mp3')[:N];m=np.pad(m,((0,N-len(m)),(0,0)));m*=db(-19)/rms(m)
g=np.interp(np.arange(N)/SR,[0,66,73,77,84],[0,0,1.5,2.5,1.5]);m*=db(g)[:,None]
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
add('space',0,2.2,-27,0,.5);add('whoosh',1.55,.9,-27)
add('impact',2.55,2.0,-19,0,.6);add('vanish',2.6,1.6,-23)
add('jpstreet',1.85,2.55,-31);add('car',1.85,.9,-31)
add('suburb',4.4,6.7,-33,.2);add('steps',4.4,2.3,-34);add('vanish',6.75,1.5,-26);add('train',9.2,1.9,-36,.4,.5,LP);
add('whoosh',10.85,.8,-30);add('highway',11.1,3.1,-32,.2);add('whoosh',13.85,.8,-29);add('suburb',14.15,3.25,-34);add('cart',14.4,3.0,-33)
add('jpstreet',17.4,5.2,-32,.15);add('steps',17.5,3.0,-37)
add('crossing',19.0,3.6,-37,.3,.4,LP);add('jtrain',20.5,2.6,-29,.3,.5);add('station',22.6,1.3,-31);add('steps',22.6,1.3,-34)
add('whoosh',23.65,.8,-29);add('suburb',23.9,7.9,-36);add('steps',24.0,3.4,-37);add('whoosh',27.2,.8,-30);add('steps',27.5,2.4,-37);add('whoosh',29.2,1.0,-31)
add('busstop',31.8,3.2,-28);add('crowd',31.8,3.2,-36);add('bell',35.2,1.2,-34,0,.3,LP);add('suburb',35,2.6,-35);add('cycle',36,3.8,-34);add('bell',38.1,1.2,-34,0,.3,LP)
add('station',39.8,4.3,-31,.2);add('jtrain',41.4,2.4,-31,.3,.6);add('truckdoor',43.0,1.0,-34);add('rural',44.1,3.0,-32,.3,.3)
add('warehouse',47.1,3.1,-31,.1);add('pop',49.0,.5,-35);add('crowd',50.2,1.7,-37);add('pop',51.25,.5,-34);add('crowd',51.9,1.6,-37);add('steps',53.5,1.1,-34);add('jpstreet',53.5,1.6,-35)
add('suburb',55.1,8.1,-33,.2);add('bus',55.2,2.4,-31);add('cycle',60.1,3.1,-32);add('bell',61.0,1.2,-35,0,.3,LP)
add('jpstreet',63.2,4.7,-32,.2);add('jtrain',63.2,2.3,-34,.3,.5);add('crossing',65.7,1.1,-38,.1,.3,LP);add('station',67.9,2.45,-31);add('truckdoor',69.3,1.0,-34)
add('whoosh',70.1,.9,-29)
for t in(71.0,71.8):add('pop',t+.1,.5,-29);add('chime',t+.15,1.0,-34,0,.3,LP)
add('pop',72.7,.5,-29);add('riser',72.0,2.5,-29,.8,.1);add('boom',74.55,1.5,-22,0,.6);add('reveal',74.6,2.4,-28)
add('cycle',77.3,3.2,-33);add('jpstreet',77.3,3.2,-35);add('whoosh',80.25,1.0,-26);add('space',80.6,3.4,-29,.1,.6)
duck=lambda x,d:x*db(-d*env)[:,None]
mix=v+duck(m,8.5)+duck(sx,3.5)
f=int(.12*SR);mix[-f:]*=np.linspace(1,0,f)[:,None]
for n,x in(('mix',mix),('_v',v),('_sm',duck(m,8.5)+duck(sx,3.5)),('_sx',duck(sx,3.5))):
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-',n+'.wav'],input=x.astype(np.float32).tobytes(),check=True)
on=env>.9
r=lambda x,s:20*np.log10(np.sqrt((x[s]**2).mean())+1e-9)
print('voice',r(v,on),'music',r(duck(m,8.5),on),'sfx',r(duck(sx,3.5),on))
sm=duck(m,8.5)+duck(sx,3.5)
bad=[(t,round(r(v,slice(t*SR,(t+1)*SR))-r(sm,slice(t*SR,(t+1)*SR)),1)) for t in range(84)]
print('voice-minus-bed < 9 dB:',[b for b in bad if b[1]<9])
