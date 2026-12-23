import sys,json
K=sys.argv[1];LIM=sys.argv[2] if len(sys.argv)>2 else '0.78';T=json.load(open('lay.json'))[K]['T']
import subprocess,re
o=subprocess.run(f'ffmpeg -hide_banner -i {K}/mix.wav -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr
I=float(re.findall(r'I:\s+(-[\d.]+) LUFS',o)[-1]);g=-14-I;print('in',I)
subprocess.run(['ffmpeg','-y','-v','error','-i',K+'/mix.wav','-af',f'volume={g}dB,alimiter=limit='+LIM+':attack=3:release=60:level=0,atrim=0:'+str(T),'-ar','48000','-c:a','pcm_s16le',K+'/final.wav'],check=True)
print(subprocess.run('ffmpeg -hide_banner -i '+K+'/final.wav -af ebur128=peak=true -f null - 2>&1 | tail -11; ffprobe -v error -show_entries format=duration -of csv=p=0 '+K+'/final.wav',shell=True,capture_output=True,text=True).stdout)
