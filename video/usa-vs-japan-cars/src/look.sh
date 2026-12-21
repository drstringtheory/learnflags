#!/bin/bash
# look.sh name cols width "times1" "times2" ... : fresh output dir, one browser per time list, contact sheet t.jpg
cd /tmp/claude-0/s/824827282531/scratchpad/cars; n=$1; c=$2; w=$3; shift 3; D=stills/$n; mkdir -p $D; for a in "$@"; do timeout 58 node render.js ${M:-stills} "$a" $D & done; wait; ./sheet.sh $D $c /tmp/claude-0/s/824827282531/scratchpad/cars/t.jpg $w
