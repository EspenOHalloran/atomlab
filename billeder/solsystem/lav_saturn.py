# Laver billederne til prototypen med Saturn, Enceladus og Titan (js/kosmos/saturn.js) ud fra originalerne.
# Hent originalerne til en mappe (navnene til venstre), og kør:  python3 lav_saturn.py <mappe med originaler> <ud-mappe>
# Mangler en original, springes den over (så kan man lave én klode ad gangen).
# Wikimedia svarer 429, hvis forespørgslen ikke har en User-Agent (fx curl -A "image-fetch/1.0", ikke projektets navn).
#
#   Solarsystemscope_texture_8k_saturn.jpg            Saturn (Solar System Scope, CC BY 4.0), via Wikimedia Commons.
#       Trods navnet er billedet kun 4096 x 2048, så Saturn får ikke et 8k-kort:
#       https://upload.wikimedia.org/wikipedia/commons/1/1e/Solarsystemscope_texture_8k_saturn.jpg
#   Solarsystemscope_texture_8k_saturn_ring_alpha.png Saturns ringe (Solar System Scope, CC BY 4.0), via Wikimedia Commons:
#       https://upload.wikimedia.org/wikipedia/commons/2/29/Solarsystemscope_texture_8k_saturn_ring_alpha.png
#   Enceladus_Cassini_mosaic_global_110m.tif          Enceladus (NASA/JPL/Space Science Institute, Cassini, via USGS):
#       https://planetarymaps.usgs.gov/mosaic/Enceladus_Cassini_mosaic_global_110m.tif
#   Titan_ISS_P19658_Mosaic_Global_4km.tif            Titans overflade i nær-infrarødt lys (NASA/JPL/SSI, PIA19658, via USGS):
#       https://planetarymaps.usgs.gov/mosaic/Titan_ISS_P19658_Mosaic_Global_4km.tif
#   MI_170630_DLR_basemap.tif                         Mimas (NASA/JPL/SSI, lavet af DLR), pakket ud af zip-filen fra USGS:
#       https://planetarymaps.usgs.gov/mosaic/Mimas/Cassini_DLR_Mimas.zip  (Cassini_DLR/MI_170630_DLR_basemap.tif)
#   Tethys_Cassini_mosaic_global_293m.tif             Tethys (NASA/JPL/SSI, via USGS):
#       https://planetarymaps.usgs.gov/mosaic/Tethys_Cassini_mosaic_global_293m.tif
#   Dione_Cassini_Voyager_mosaic_global_154m.tif      Dione (NASA/JPL/SSI og Voyager, via USGS):
#       https://planetarymaps.usgs.gov/mosaic/Dione_Cassini_Voyager_mosaic_global_154m.tif
#   Rhea_Cassini_Voyager_mosaic_global_417m.tif       Rhea (NASA/JPL/SSI og Voyager, via USGS):
#       https://planetarymaps.usgs.gov/mosaic/Rhea_Cassini_Voyager_mosaic_global_417m.tif
#   PIA18436.jpg                                      Iapetus i farver (NASA/JPL-Caltech/SSI/Lunar and Planetary Institute, 2014):
#       https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia18/pia18436/PIA18436.jpg
#       USGS' kort (Iapetus_Cassini_Voyager_mosaic_global_783m.tif) bruges ikke: Lysstyrken er jævnet ud, så den
#       mørke og den lyse side næsten ser ens ud.
#
# Kortene vendes, så længdegrad 0° (siden, der vender mod Saturn) står midt i billedet, ligesom på Jordens kort.
# Ringbilledet passer ikke helt med de rigtige afstande (Cassini-delingen er for smal). Derfor bruges kun farverne,
# og de lægges stykke for stykke på de rigtige grænser (D, C, B, Cassini-delingen, A og F) fra js/data/ringe.js.
import sys
import os
import numpy as np
from PIL import Image, ImageFilter

Image.MAX_IMAGE_PIXELS = None
ind, ud = sys.argv[1], sys.argv[2]
os.makedirs(ud, exist_ok=True)


def findes(fil):
    if os.path.exists(os.path.join(ind, fil)):
        return True
    print('springer over (mangler):', fil)
    return False


def gem_jpg(im, navn, kvalitet=88, otte_k=False):
    # 8k kun, hvor originalen har mindst 8192 pixel hele vejen rundt (se docs/plan-saturn-kvalitet.md, S1)
    størrelser = (('8k', 8192),) * otte_k + (('4k', 4096), ('2k', 2048))
    for størrelse, b in størrelser:
        im.resize((b, b // 2), Image.LANCZOS).save(os.path.join(ud, f'{navn}-{størrelse}.jpg'), quality=kvalitet, optimize=True, progressive=True)


# Saturn: midten af kortet er allerede længdegrad 0
if findes('Solarsystemscope_texture_8k_saturn.jpg'):
    gem_jpg(Image.open(os.path.join(ind, 'Solarsystemscope_texture_8k_saturn.jpg')).convert('RGB'), 'saturn')

# Enceladus: midten er 0° (kortets venstre kant er 180°). Kortet er 14401 x 7201: Den sidste søjle er den første
# igen, og den sidste række (sydpolen) er tom, så begge skæres væk.
if findes('Enceladus_Cassini_mosaic_global_110m.tif'):
    im = Image.open(os.path.join(ind, 'Enceladus_Cassini_mosaic_global_110m.tif')).convert('L')
    gem_jpg(im.crop((0, 0, im.size[0] // 2 * 2, im.size[0] // 2)), 'enceladus', otte_k=True)

# Mimas, Tethys, Dione og Rhea: midten er 0° (se GeoTIFF-felterne), og øst er til højre som på de andre.
# Mimas' kort (ca. 5.800 pixel rundt i originalen) bliver ikke skarpere af 8k.
for navn, fil, otte_k in (('mimas', 'MI_170630_DLR_basemap.tif', False), ('tethys', 'Tethys_Cassini_mosaic_global_293m.tif', True),
                          ('dione', 'Dione_Cassini_Voyager_mosaic_global_154m.tif', True), ('rhea', 'Rhea_Cassini_Voyager_mosaic_global_417m.tif', True)):
    if not findes(fil):
        continue
    im = Image.open(os.path.join(ind, fil)).convert('L')
    fak = im.size[0] // (8192 if otte_k else 4096)
    if fak > 1:
        im = im.reduce(fak)  # de store kort gøres først mindre i hele trin (sparer hukommelse og tid)
    gem_jpg(im, navn, kvalitet=85, otte_k=otte_k)

# Iapetus: Kortets venstre kant er 0°, så det rulles en halv omgang. Længden passer med USGS' kort i IAU's system inden for
# 0,4° (krydskorrelation), og Engelier og Turgis ligger, hvor NASA skriver. De nederste ca. 9 rækker er tomme og fyldes med
# den sidste gode række. Farverne i kortet er stærkere, end øjet ser dem (infrarødt og ultraviolet er med). Derfor gemmes kortet
# i gråtoner, og farven for sig i et lille, udjævnet kort (farve delt med lysstyrke) med 60 % af farven tilbage, delt med TONE.
if findes('PIA18436.jpg'):
    im = Image.open(os.path.join(ind, 'PIA18436.jpg')).convert('RGB')
    a = np.asarray(im)
    a = np.roll(a, a.shape[1] // 2, axis=1).copy()
    a[-12:] = a[-13]
    a[0] = a[1]
    im = Image.fromarray(a)
    gem_jpg(im.convert('L'), 'iapetus', kvalitet=85)  # (ikke 8k, selv om kilden kan: budgettet for Saturn på pc)
    TONE = 1.25  # (står også i js/kosmos/saturn.js)
    lille = np.asarray(im.resize((360, 180), Image.BOX), np.float64)
    tre = Image.fromarray(np.clip(np.hstack([lille] * 3), 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7))
    c = np.asarray(tre, np.float64)[:, 360:720]
    lum = c @ [0.299, 0.587, 0.114]
    tone = 1 + 0.6 * (c / lum[..., None] - 1)
    Image.fromarray(np.clip(tone / TONE * 255, 0, 255).round().astype(np.uint8)).save(os.path.join(ud, 'iapetus-tone.jpg'), quality=92, subsampling=0)
    print('iapetus: tone i den mørke side', tone[90, 90].round(2), 'og i den lyse', tone[90, 270].round(2))

# Titan: midten er 180°, så kortet rulles en halv omgang
if findes('Titan_ISS_P19658_Mosaic_Global_4km.tif'):
    t = np.asarray(Image.open(os.path.join(ind, 'Titan_ISS_P19658_Mosaic_Global_4km.tif')).convert('L'))
    gem_jpg(Image.fromarray(np.roll(t, t.shape[1] // 2, axis=1)), 'titan')

# Ringenes farver: fra pixel i ringbilledet til km fra Saturns centrum, stykke for stykke.
# Ankerpunkterne er fundet i billedet (hvor tætheden springer): C-ringens inderkant, B-ringens inder- og yderkant,
# A-ringens inder- og yderkant og F-ringen.
if not findes('Solarsystemscope_texture_8k_saturn_ring_alpha.png'):
    sys.exit(print('ok (uden ringene)'))
ring = np.asarray(Image.open(os.path.join(ind, 'Solarsystemscope_texture_8k_saturn_ring_alpha.png')).convert('RGBA')).astype(float) / 255
farve = ring[:, :, :3].mean(axis=0)
ANKER_PX = [460, 2340, 5505, 5850, 7700, 8110]
ANKER_KM = [74490, 91975, 117570, 122170, 136775, 140200]
RING_IND, RING_UD, N = 66900, 141000, 2048
km = RING_IND + (np.arange(N) + 0.5) / N * (RING_UD - RING_IND)
px = np.interp(km, ANKER_KM, ANKER_PX)
rgb = np.stack([np.interp(px, np.arange(len(farve)), farve[:, i]) for i in range(3)], axis=1)
# Kun farvetonen bruges. Lysstyrken og de tynde ringe kommer fra Cassinis måling af tætheden (js/data/ringe.js,
# lav_ringe.py). Billedets egne striber passer ikke med de målte, så tonen glattes inden for hver ring (S2, oktober 2026).
lys = rgb.mean(axis=1, keepdims=True)
tone = 0.5 + 0.5 * rgb / np.maximum(lys, 1e-3)  # kun halvdelen af farvetonen, så ringene ikke bliver for farvede
tone[km < ANKER_KM[1]] = 0.8 + 0.2 * tone[km < ANKER_KM[1]]  # C-ringen er blålig i billedet, men gråbrun i virkeligheden
GLAT = 61  # punkter (ca. 2.200 km)
for a, b in zip([0] + ANKER_KM, ANKER_KM + [RING_UD]):
    m = (km >= a) & (km < b)
    w = min(GLAT, m.sum() - 1 + m.sum() % 2)  # ulige og ikke bredere end ringen (F-ringen er smal)
    if w < 3:
        continue
    vægt = np.convolve(np.ones(m.sum()), np.ones(w), mode='same')
    for i in range(3):
        tone[m, i] = np.convolve(tone[m, i], np.ones(w), mode='same') / vægt
ud_rgb = np.clip(tone * 0.62, 0, 1)
ud_rgb[km < ANKER_KM[0]] = ud_rgb[km >= ANKER_KM[0]][0]  # D-ringen findes ikke i billedet
ud_rgb[km > ANKER_KM[4]] = 0.55  # ringbilledets yderkant er blålig, så F-ringen er grå
Image.fromarray(np.round(ud_rgb[None, :, :] * 255).astype(np.uint8), 'RGB').save(os.path.join(ud, 'saturn-ringe.png'), optimize=True)
print('ok')
