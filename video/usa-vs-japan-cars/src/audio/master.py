import subprocess,re
o=subprocess.run('ffmpeg -hide_banner -i mix.wav -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr
I=float(re.findall(r'I:\s+(-[\d.]+) LUFS',o)[-1]);g=-14-I;print('in',I)
subprocess.run(['ffmpeg','-y','-v','error','-i','mix.wav','-af',f'volume={g}dB,alimiter=limit=0.82:attack=3:release=60:level=0,atrim=0:84','-ar','48000','-c:a','pcm_s16le','final.wav'],check=True)
print(subprocess.run('ffmpeg -hide_banner -i final.wav -af ebur128=peak=true -f null - 2>&1 | tail -11; ffprobe -v error -show_entries format=duration -of csv=p=0 final.wav',shell=True,capture_output=True,text=True).stdout)
