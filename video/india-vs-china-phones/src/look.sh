#!/bin/bash
# V=name look.sh dir cols width "times" ... ; contact sheet dir.jpg
cd "$(dirname "$0")"; n=$1; c=$2; w=$3; shift 3; D=stills/$n; mkdir -p $D; for a in "$@"; do timeout 110 node render.js ${M:-stills} "$a" $D & done; wait; python3 sheet.py $D $c $PWD/$n.jpg $w
