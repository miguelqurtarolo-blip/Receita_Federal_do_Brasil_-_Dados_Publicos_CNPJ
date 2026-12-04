#!/bin/bash
# v5 (04/12): os quadros do filme direto do Reel (720p, 30 fps), uma reamostragem só, nitidez leve (a forte da v4
# realçava os blocos da compressão do Instagram e pesava 30% a mais). 151 quadros por capítulo, todos os do vídeo.
# uso: scripts/quadros-reel.sh <reel.mp4> <pasta public/filme> <hero-grad.png opcional>
set -e
SRC=$1; DST=$2; GRAD=$3; N=151
rm -rf "$DST"; mkdir -p "$DST/retrato"
mk(){ n=$1; ss=$2; dur=$3; f=$(python3 -c "print(5.0/$dur)")
  base="transpose=1,setpts=$f*PTS,fps=30,eq=saturation=1.04"
  D=$DST/c$n; R=$DST/retrato/c$n; mkdir -p "$D" "$R"
  fx="scale=1280:720:flags=lanczos,unsharp=3:3:0.35,vignette=angle=PI/5"
  if [ "$n" = 1 ] && [ -n "$GRAD" ]; then
    ffmpeg -v error -y -ss $ss -t $dur -i "$SRC" -i "$GRAD" -an -filter_complex "[0:v]$base,$fx[v];[1:v]scale=1280:720[g];[v][g]overlay" -frames:v $N -c:v libwebp -quality 74 -compression_level 6 "$D/%04d.webp"
  else
    ffmpeg -v error -y -ss $ss -t $dur -i "$SRC" -an -vf "$base,$fx" -frames:v $N -c:v libwebp -quality 74 -compression_level 6 "$D/%04d.webp"
  fi
  ffmpeg -v error -y -ss $ss -t $dur -i "$SRC" -an -vf "$base,crop=406:720,unsharp=3:3:0.35,vignette=angle=PI/5" -frames:v $N -c:v libwebp -quality 78 -compression_level 6 "$R/%04d.webp"
  for d in "$D" "$R"; do c=$(ls "$d"/*.webp | wc -l); b=$(du -cb "$d"/*.webp | tail -1 | cut -f1); w=1280; [ "$d" = "$R" ] && w=406
    echo "{\"count\":$c,\"fps\":30,\"width\":$w,\"height\":720,\"ext\":\"webp\",\"bytes\":$b,\"cum\":null}" > "$d/manifest.json"; done
  echo "c$n $(ls "$D" | wc -l)"
}
mk 1 0.2 5.04; mk 2 30.9 4.8; mk 3 11.2 5.04; mk 4 18.2 5.04; mk 5 25.0 5.04; mk 6 44.5 5.04; mk 7 51.3 6.85; mk 8 59.0 5.04
du -sh "$DST" "$DST/retrato"
