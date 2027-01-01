#!/bin/bash
# Gemmer billederne fra en lang regning på grenen claude/olympus-film-billeder (merges aldrig), så de ikke går tabt, hvis maskinen lukker.
# Kør:  setsid nohup billeder/solsystem/olympus_film_gem.sh <mappe med billeder> <navn på grenen, fx siden_klip> <antal i alt> <regningens proces-id> <mappe til worktree> > gem.log 2>&1 &
# Har en anden session lige gemt på grenen, hentes det først. BESKED_SLUT (miljøvariabel) er de sidste linjer i beskederne.
# Gemmer for hver ca. 40 nye billeder og en sidste gang, når regningen er slut.
M=$1; N=$2; A=$3; P=$4; W=$5; GREN=claude/olympus-film-billeder; cd "$(dirname "$0")/../.." || exit 1
[ -d "$W" ] || { git fetch -q origin $GREN && git worktree add -f -B $GREN "$W" origin/$GREN > /dev/null 2>&1; }
mkdir -p "$W/$N"
gem() {
  cd "$W" || exit 1; cp -u "$M"/[0-9]*.png "$W/$N/" 2>/dev/null; cp -u "$M"/*.json "$M"/kam.npz "$W/$N/" 2>/dev/null; git add "$N"; k=$(ls "$W/$N"/*.png | wc -l)
  git commit -qm "Olympus-filmen: billeder til $N ($k af $A)${BESKED_SLUT:+

$BESKED_SLUT}" ; for i in 1 2 3 4; do git push -q origin HEAD:$GREN && break; sleep $((2 ** i)); git pull -q --rebase origin $GREN; done; echo "$(date +%T) gemt $k"
}
s=0
while kill -0 "$P" 2>/dev/null; do n=$(ls "$M"/[0-9]*.png 2>/dev/null | wc -l); if [ $((n - s)) -ge 40 ]; then gem; s=$n; fi; sleep 20; done
gem
