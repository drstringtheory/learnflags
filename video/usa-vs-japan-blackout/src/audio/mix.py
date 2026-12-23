import sys,os
K=sys.argv[1];ns={};exec(open(f'cues/{K}.py').read().split('#CUES')[0],ns);T=ns['T'];GAIN=ns['GAIN']
import numpy as np,subprocess,json
def uniform_filter1d(x,n):
    c=np.cumsum(np.concatenate([[0],np.pad(x,(n//2,n-n//2-1),mode='edge')]));return np.maximum(0,(c[n:]-c[:-n])/n)
SR=48000;N=int(T*SR)
def load(f,af='anull'):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
db=lambda x:10**(x/20)
def rms(x):  # loudest-500ms rms
    p=uniform_filter1d((x**2).mean(1),min(len(x),SR//2));return np.sqrt(p.max()+1e-12)
v=load(K+'/voice.wav','acompressor=threshold=-24dB:ratio=3:attack=6:release=120:makeup=6,equalizer=f=3200:t=q:w=1.2:g=2');v=np.pad(v,((0,max(0,N-len(v))),(0,0)))[:N]
v*=db(-14)/rms(v)
env=(np.abs(v).max(1)>db(-38)).astype(float);env=uniform_filter1d(env,int(.45*SR));env=np.clip(env*1.6,0,1);env=uniform_filter1d(env,int(.12*SR))
m=load(K+'/music.mp3')[:N];m=np.pad(m,((0,N-len(m)),(0,0)));m*=db(-19)/rms(m)
g=np.interp(np.arange(N)/SR,*GAIN);m*=db(g)[:,None]
sx=np.zeros((N,2))
C={}
# file, start, dur, level(dB rms of loudest half second), fade in, fade out, extra filter
def add(f,t,d,l,fi=.05,fo=.25,af='anull'):
    k=(f,af)
    if k not in C:C[k]=load('sfx/'+f+'.mp3',af)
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
exec(open(f'cues/{K}.py').read().split('#CUES')[1])
duck=lambda x,d:x*db(-d*env)[:,None]
mix=v+duck(m,10)+duck(sx,4.5)
f=int(.12*SR);mix[-f:]*=np.linspace(1,0,f)[:,None]
for n,x in(('mix',mix),('_v',v),('_sm',duck(m,10)+duck(sx,4.5)),('_sx',duck(sx,4.5))):
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-',K+'/'+n+'.wav'],input=x.astype(np.float32).tobytes(),check=True)
on=env>.9
r=lambda x,s:20*np.log10(np.sqrt((x[s]**2).mean())+1e-9)
print('voice',r(v,on),'music',r(duck(m,10),on),'sfx',r(duck(sx,4.5),on))
sm=duck(m,10)+duck(sx,4.5)
bad=[]
for t in range(int(T)):
    z=np.zeros(N,bool);z[t*SR:(t+1)*SR]=1;z&=(env>.95)
    if z.sum()>SR*.4:bad.append((t,round(float(r(v,z)-r(sm,z)),1)))
print('voice-minus-bed < 9 dB (while speaking):',[b for b in bad if b[1]<9])
