#!/bin/bash
# patch.sh key f0 f1 : re-render frames f0..f1 in 2 parts and splice them into raw.mp4 (old raw kept)
cd "$(dirname "$0")"; k=$1; a=$2; b=$3; m=$(((a+b)/2)); export V=$k; d=out/$k; s=$(date +%s)
node render.js video $a $m $PWD/$d/q0_$a.mp4 > $d/q0.log 2>&1 & node render.js video $m $b $PWD/$d/q1_$a.mp4 > $d/q1.log 2>&1 & wait
F="[0:v]trim=end_frame=$a,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[2:v]setpts=PTS-STARTPTS[c];[0:v]trim=start_frame=$b,setpts=PTS-STARTPTS[d];[a][b][c][d]concat=n=4:v=1[v]"
ffmpeg -y -v error -i $d/raw.mp4 -i $d/q0_$a.mp4 -i $d/q1_$a.mp4 -filter_complex "$F" -map "[v]" -r 30 -c:v libx264 -preset veryfast -crf 9 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv $d/raw_$s.mp4 && mv $d/raw.mp4 $d/rawold_$s.mp4 && mv $d/raw_$s.mp4 $d/raw.mp4 && ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $d/raw.mp4 && echo PATCHOK
