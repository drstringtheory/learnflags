#!/bin/bash
# full.sh key frames : render in 4 parts, join, two-pass encode with final.wav
cd "$(dirname "$0")"; k=$1; n=$2; export V=$k; mkdir -p out/$k; date > out/$k/log
for i in 0 1 2 3; do node render.js video $((n*i/4)) $((n*(i+1)/4)) $PWD/out/$k/p$i.mp4 > out/$k/p$i.log 2>&1 & done; wait
for i in 0 1 2 3; do echo "file p$i.mp4"; done > out/$k/l.txt; ffmpeg -y -v error -f concat -safe 0 -i out/$k/l.txt -c copy out/$k/raw.mp4 && echo RAWOK >> out/$k/log; date >> out/$k/log
