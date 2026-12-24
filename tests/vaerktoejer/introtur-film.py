# Regner lysstyrken i hvert billede fra introtur-film.mjs, finder billeder, der pludselig er sorte (et blink), og laver et ark med
# billeder om hvert skift (ark-skift.jpg) og jævnt gennem turen (ark-tur.jpg)
import json, sys, glob, bisect
from PIL import Image, ImageStat, ImageDraw
UD = sys.argv[1]
d = json.load(open(f'{UD}/tider.json'))
filer = sorted(glob.glob(f'{UD}/f*.jpg'))
t = d['tider'][:len(filer)]
lys = [ImageStat.Stat(Image.open(f).convert('L').resize((64, 36))).mean[0] for f in filer]
s = d['skift']; st = [x[0] for x in s]
def ved(tid):
    i = max(0, bisect.bisect_right(st, tid) - 1); return s[i]
blink = [i for i in range(1, len(lys) - 1) if lys[i] < 0.4 * min(lys[i - 1], lys[i + 1]) and min(lys[i - 1], lys[i + 1]) > 4]
print('blink (sorte billeder mellem to lyse):', [(round(t[i] - t[0], 2), ved(t[i])[1:3]) for i in blink] or 'ingen')
huller = sorted(((t[i + 1] - t[i], round(t[i] - t[0], 2), ved(t[i])[1], ved(t[i])[2]) for i in range(len(t) - 1)), reverse=True)[:6]
print('længste tid uden nyt billede (s):', [(round(a, 2), *r) for a, *r in huller])
def ark(valg, ud, kol=6, b=300):
    if not valg: return
    im0 = Image.open(filer[0]); h = round(b * im0.height / im0.width)
    A = Image.new('RGB', (kol * b, ((len(valg) + kol - 1) // kol) * (h + 16)))
    dr = ImageDraw.Draw(A)
    for n, i in enumerate(valg):
        x, y = (n % kol) * b, (n // kol) * (h + 16)
        A.paste(Image.open(filer[i]).resize((b, h)), (x, y + 16)); v = ved(t[i])
        dr.text((x + 3, y + 2), f'{t[i]-t[0]:.2f}s {v[2]} {v[1]} {v[3]:.1f} lys {lys[i]:.0f}', fill=(255, 255, 255))
    A.save(f'{UD}/{ud}', quality=85)
skift = []
for i in range(1, len(s)):
    if s[i][1] == 'skifter' and s[i - 1][1] != 'skifter':
        slut = next((x[0] for x in s[i:] if x[1] == 'kører'), s[i][0])
        fra, til = s[i][0] - 0.15, slut + 1.0
        ks = [k for k in range(len(t)) if fra <= t[k] <= til]
        skift += [ks[round(j * (len(ks) - 1) / 11)] for j in range(12)] if len(ks) > 12 else ks + [ks[-1]] * (12 - len(ks)) if ks else []
ark(skift, 'ark-skift.jpg')
ark([bisect.bisect_left(t, t[0] + (t[-1] - t[0]) * j / 29.01) for j in range(30)], 'ark-tur.jpg')
print('ark:', f'{UD}/ark-skift.jpg', f'{UD}/ark-tur.jpg')
