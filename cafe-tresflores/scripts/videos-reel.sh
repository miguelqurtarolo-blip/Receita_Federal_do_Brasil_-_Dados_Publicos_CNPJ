#!/bin/bash
# v6 (04/12): cada capítulo vira um vídeo curto que toca sozinho (H.264, sem som), em vez de quadros presos à rolagem.
# Deitados 1280x720 e em pé 406x720 (recorte do meio), direto do Reel 720p. O c1 sai dos quadros já prontos em
# fonte-c1/ (eles têm o degradê do hero, que é o mesmo quadro 0 da foto do hero).
# uso: scripts/videos-reel.sh <reel.mp4>   (rodar dentro de cafe-tresflores)
set -e
SRC=$1; D=public/video; R=public/video/retrato; mkdir -p $D $R
enc="-c:v libx264 -preset slow -crf 20 -profile:v high -pix_fmt yuv420p -g 30 -movflags +faststart -an"
ffmpeg -v error -y -framerate 30 -i fonte-c1/deitado/%04d.webp $enc $D/c1.mp4
ffmpeg -v error -y -framerate 30 -i fonte-c1/retrato/%04d.webp $enc $R/c1.mp4
mk(){ n=$1; ss=$2; dur=$3; f=$(python3 -c "print(5.0/$dur)")
  base="transpose=1,setpts=$f*PTS,fps=30,eq=saturation=1.04"
  ffmpeg -v error -y -ss $ss -t $dur -i "$SRC" -vf "$base,scale=1280:720:flags=lanczos,vignette=angle=PI/5" -frames:v 150 $enc $D/c$n.mp4
  ffmpeg -v error -y -ss $ss -t $dur -i "$SRC" -vf "$base,crop=406:720,vignette=angle=PI/5" -frames:v 150 $enc $R/c$n.mp4
}
# trechos do Reel (início e duração em s), cada um dentro de uma tomada só (o c7 parava antes no corte das 56,17 s)
mk 2 30.9 4.8; mk 3 11.2 5.04; mk 4 18.2 5.04; mk 5 25.0 5.04; mk 6 44.5 5.04; mk 7 51.3 4.8; mk 8 59.0 5.04
du -sh $D $R
