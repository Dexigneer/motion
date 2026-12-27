#!/bin/bash
# Renders the film in 4 parallel spans and joins them: tools/render_parallel.sh out.mp4
set -e; cd "$(dirname "$0")/.."; OUT=$1; T=$(mktemp -d); D=$(grep -o 'data-duration="[0-9.]*"' index.html | head -1 | tr -dc 0-9.)
CUTS=(0 7 14 21 $D); PIDS=()
for i in 0 1 2 3; do npx --yes hyperframes@0.9.13 render --start ${CUTS[$i]} --end ${CUTS[$((i+1))]} -w 1 -o $T/s$i.mp4 --quality delivery --quiet > $T/s$i.log 2>&1 & PIDS+=($!); done
for p in "${PIDS[@]}"; do wait $p; done
for i in 0 1 2 3; do echo "file '$T/s$i.mp4'"; done > $T/list
ffmpeg -v error -y -f concat -safe 0 -i $T/list -i assets/music/cirro_v6_music.wav -i assets/music/cirro_v6_sfx.wav -filter_complex "[1:a]volume=0.5[a];[2:a]volume=0.72[b];[a][b]amix=2:normalize=0,alimiter=limit=0.72:level=0[m]" -map 0:v -map "[m]" -c:v copy -c:a aac -b:a 256k -movflags +faststart $OUT
rm -r $T; echo done
