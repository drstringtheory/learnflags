#!/bin/bash
# qc.sh key frames : flicker (4 parts), jumps and a contact sheet of the finished render -> out/key/qc.log
cd "$(dirname "$0")"; k=$1; n=$2; f=out/$k/raw.mp4; q=out/$k/qc.log; date > $q
for i in 0 1 2 3; do echo "== part $i" >> $q; nice python3 flick.py $f $((n*i/4)) $((n*(i+1)/4)) | head -9 >> $q; done
echo "== jump" >> $q; nice python3 jump.py $f >> $q; nice ffmpeg -y -v error -i $f -vf "fps=1/3.2,scale=216:-1,tile=12x2" -frames:v 1 out/$k/sheet.jpg; echo QCOK >> $q
