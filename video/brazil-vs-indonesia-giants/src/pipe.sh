#!/bin/bash
# pipe.sh key slug : render, quality check, encode
cd "$(dirname "$0")"; k=$1; n=$(python3 -c "import json;print(int(json.load(open('audio/lay.json'))['$k']['T']*30))"); ./full.sh $k $n; ./qc.sh $k $n; ./enc.sh $k $2
