#!/bin/bash
# Samler filmen over Olympus Mons af de fem klips billeder (docs/plan-olympus-film.md, session 4).
#   olympus_film_saml.sh <mappe med klippene> <arbejdsmappe>
# Klippene ligger på grenen claude/olympus-film-billeder: git archive origin/claude/olympus-film-billeder aabning_klip \
#   skraent_klip siden_klip kant_klip | tar x -C <mappe>   (2,2 GB)
# 1) En tabsfri master i 10 bit (ca. 1,2 GB, 45 s): fire overgange på 1 s, op fra sort (0,75 s) og ned i sort (1,25 s).
# 2) 1080p og 720p med H.264. aq-mode=3 giver de mørke og glatte flader (himlen) flere bits, og sws_dither=ed spreder
#    afrundingen fra 10 til 8 bit, så der ikke kommer striber. level 4.0 og et nøglebillede hvert andet sekund, så en billig
#    tablet kan afkode den og spole hurtigt. Ca. 2-3 minutter hver på 4 kerner.
set -e
K=$1; A=$2; UD=$(dirname "$0")/film; mkdir -p "$A" "$UD"
F="-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"
ffmpeg -v error -y \
 -framerate 24 -i "$K/aabning_klip/%04d.png" -framerate 24 -i "$K/skraent_klip/slette/%04d.png" -framerate 24 -i "$K/skraent_klip/op/%04d.png" \
 -framerate 24 -i "$K/siden_klip/%04d.png" -framerate 24 -i "$K/kant_klip/%04d.png" -filter_complex "
[0]format=gbrp16le,settb=1/24[a];[1]format=gbrp16le,settb=1/24[b];[2]format=gbrp16le,settb=1/24[c];[3]format=gbrp16le,settb=1/24[d];[4]format=gbrp16le,settb=1/24[e];
[a][b]xfade=fade:1:8[ab];[ab][c]xfade=fade:1:17[abc];[abc][d]xfade=fade:1:26[abcd];[abcd][e]xfade=fade:1:34,
scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p10le,fade=in:0:18,fade=out:1050:30[v]" \
 -map "[v]" -c:v ffv1 -level 3 -slices 16 -g 1 $F "$A/master.mkv"
for s in 1920:1080 1280:720; do
  ffmpeg -v error -y -i "$A/master.mkv" -vf "scale=$s:flags=lanczos+accurate_rnd:sws_dither=ed,format=yuv420p" -c:v libx264 -preset slow -crf 21 \
    -profile:v high -level 4.0 -x264-params "aq-mode=3:aq-strength=0.9:keyint=48" $F -movflags +faststart "$UD/olympus-film-${s#*:}p.mp4"
done
ls -l "$UD"
