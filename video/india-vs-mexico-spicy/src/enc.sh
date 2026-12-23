#!/bin/bash
# enc.sh key slug
cd "$(dirname "$0")"; k=$1; o=out/$k/$2.mp4; T=$(ffprobe -v error -show_entries format=duration -of csv=p=0 audio/$k/final.wav)
C="-c:v libx264 -preset medium -b:v 8600k -maxrate 14000k -bufsize 20000k -r 30 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -passlogfile out/$k/pl"
ffmpeg -y -v error -i out/$k/raw.mp4 $C -pass 1 -an -f null - && ffmpeg -y -v error -i out/$k/raw.mp4 -i audio/$k/final.wav -map 0:v -map 1:a $C -pass 2 -c:a aac -b:a 256k -ar 48000 -t $T -movflags +faststart $o && echo ENCOK >> out/$k/log; ls -la $o
