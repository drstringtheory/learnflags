import subprocess,numpy as np,sys
f,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);w,h=540,960
p=subprocess.Popen(['ffmpeg','-v','error','-ss',str(a/30),'-i',f,'-frames:v',str(b-a),'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE)
q=[];out=[]
for n in range(a,b):
    d=p.stdout.read(w*h)
    if len(d)<w*h:break
    q.append(np.frombuffer(d,np.uint8).reshape(h,w).astype(np.int16));q=q[-3:]
    m=q[-1].mean()
    if m<8:print('DARK',n/30,m)
    if len(q)==3:
        x,y,z=q;fl=np.minimum(abs(y-x),abs(y-z))-abs(z-x);fl=np.where((y-x)*(y-z)>0,fl,0);k=np.clip(fl-14,0,None)
        c=k[:h//40*40,:w//36*36].reshape(24,40,15,36).mean((1,3));i=np.unravel_index(c.argmax(),c.shape)
        out.append((round(float(c.max()),2),round((n-1)/30,2),i[1]*36*2,i[0]*40*2,round(float(k.mean()),3)))
out.sort(reverse=True)
for o in out[:14]:print(*o)
