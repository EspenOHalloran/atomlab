#!/bin/bash
# Samler filmen over Olympus Mons af de syv klips billeder (docs/plan-olympus-film.md, session 4 og 7).
#   olympus_film_saml.sh <mappe med klippene> <arbejdsmappe>
# Klippene ligger på grenen claude/olympus-film-billeder: git archive origin/claude/olympus-film-billeder aabning_klip profil_klip \
#   skraent_klip siden_klip kant_klip slut_klip | tar x -C <mappe>   (ca. 3 GB)
# 1) En tabsfri master i 10 bit (67 s): seks overgange på 1 s, op fra sort (0,75 s) og ned i sort (1,25 s).
# 2) 1080p med H.264, én fil til alle enheder. aq-mode=3 giver de mørke og glatte flader (himlen) flere bits, og sws_dither=ed spreder
#    afrundingen fra 10 til 8 bit, så der ikke kommer striber. level 4.0 og et nøglebillede hvert andet sekund, så en billig
#    tablet kan afkode den og spole hurtigt.
set -e
K=$1; A=$2; UD=$(dirname "$0")/film; mkdir -p "$A" "$UD"
F="-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"
ind=(); for k in aabning_klip profil_klip skraent_klip/slette skraent_klip/op siden_klip kant_klip slut_klip; do ind+=(-framerate 24 -i "$K/$k/%04d.png"); done
g=format=gbrp16le,settb=1/24
ffmpeg -v error -y "${ind[@]}" -filter_complex "
[0]$g[a];[1]$g[b];[2]$g[c];[3]$g[d];[4]$g[e];[5]$g[f];[6]$g[h];
[a][b]xfade=fade:1:8[x1];[x1][c]xfade=fade:1:18[x2];[x2][d]xfade=fade:1:27[x3];[x3][e]xfade=fade:1:36[x4];[x4][f]xfade=fade:1:44[x5];[x5][h]xfade=fade:1:54,
scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p10le,fade=in:0:18,fade=out:1578:30[v]" \
 -map "[v]" -c:v ffv1 -level 3 -slices 16 -g 1 $F "$A/master.mkv"
ffmpeg -v error -y -i "$A/master.mkv" -vf "scale=1920:1080:flags=lanczos+accurate_rnd:sws_dither=ed,format=yuv420p" -c:v libx264 -preset slow -crf 21 \
  -profile:v high -level 4.0 -x264-params "aq-mode=3:aq-strength=0.9:keyint=48" $F -movflags +faststart "$UD/olympus-film-1080p.mp4"
ls -l "$UD"
