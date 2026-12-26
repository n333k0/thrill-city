#!/bin/bash
# Two silent wide loops of the 2025 night with no words, safe behind text.   motion/cut/wide.sh
cd "$(dirname "$0")/../.."; N=motion/first/night.mp4
mk() { out=$1; shift; f=""; c=""; n=0
  for r in "$@"; do f="${f}[0:v]trim=${r%-*}:${r#*-},setpts=1.7*(PTS-STARTPTS)[v$n];"; c="${c}[v$n]"; n=$((n+1)); done
  ffmpeg -nostdin -v error -y -i $N -an -filter_complex "${f}${c}concat=n=$n:v=1,fps=30[o]" -map "[o]" -c:v libx264 -crf 25 -preset slow -pix_fmt yuv420p -threads 3 -movflags +faststart motion/out/$out.mp4
  ffmpeg -nostdin -v error -y -ss 0.5 -i motion/out/$out.mp4 -frames:v 1 -q:v 4 motion/out/$out.jpg; }
mk rides-wide 1.53-2.18 3.25-3.8 4.03-4.45 10.03-10.4
mk floor-wide 10.56-11.7 7.62-8.4 9.25-9.95
