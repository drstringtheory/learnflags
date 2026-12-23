# sudden colour jumps that are not cuts: per block (RGB) change much larger than in the frames before and after
import subprocess,numpy as np,sys
w,h=108,192;f=sys.argv[1]
b=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={w}:{h}:flags=area,format=rgb24','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w,3).astype(np.int16)
B=b[:,:192,:].reshape(-1,24,8,12,9,3).mean((2,4))
d=np.abs(np.diff(B,axis=0)).max(-1) # n-1,24,12
fr=(d>9).mean((1,2));cuts=[4.0,1.6]
for i in range(1,len(fr)-1):
    e=max(np.median(fr[max(0,i-4):i]),np.median(fr[i+1:i+5]))
    if fr[i]>e+.05:print(round((i+1)/30,2),'jump',round(float(fr[i]),2),'around',round(float(e),2))
