#!/bin/bash
# sheet.sh dir cols out width
cd $1; F=$(ls f_*.jpg | sort -t_ -k2 -g); N=$(echo $F | wc -w); w=${4:-480}; h=$((w*16/9)); ffmpeg -y -loglevel error $(for f in $F; do echo -i $f; done) -filter_complex "$(i=0; for f in $F; do echo -n "[$i]scale=$w:$h[s$i];"; i=$((i+1)); done; for i in $(seq 0 $((N-1))); do echo -n "[s$i]"; done; [ $N -gt 1 ] && echo -n "xstack=inputs=$N:layout=$(python3 -c "print('|'.join(f'{(k%$2)*$w}_{(k//$2)*$h}' for k in range($N)))"):fill=black" || echo -n null)" $3
