# Prøven på filmen "En fugls drøm over Olympus Mons" (docs/plan-olympus-film.md): stillbilleder og et klip fra Blender.
#
# Kør:  python lav_olympus_film.py data <mappe>                      højdekort og fotos hentes og lægges sammen (olympus_film_data.py)
#       python lav_olympus_film.py billede <mappe> <navn,navn> [bredde] [samples]    1920 bred som standard, fx 640 8 til at finde vinkler
#       python lav_olympus_film.py klip <mappe> [bredde] [samples] [fps] [sekunder]  billederne lægges i <mappe>/klip (fortsætter, hvor den slap)
#       python lav_olympus_film.py bjerg <mappe>                    hele bjerget i 100 m, kun frie data (olympus_film_bjerg.py)
#       python lav_olympus_film.py aabning-billede <mappe> [0-1] [samples]    ét billede af åbningen (0 = mørkt, 1 = lyst)
#       python lav_olympus_film.py aabning <mappe> [bredde] [samples] [fps] [sekunder]    solopgangen (olympus_film_aabning.py)
#       python lav_olympus_film.py sten-billede <mappe> [n|no] [bredde] [samples]    sten tæt på ved calderaens kant (olympus_film_sten.py)
#       python lav_olympus_film.py sten <mappe> [bredde] [samples] [fps] [sekunder]   klippet forbi stenene (i <mappe>/sten_klip)
#       python lav_olympus_film.py kant-billede <mappe> <nr,nr> [bredde] [samples]    billeder af turen ud over kanten og ned langs væggen, nr 0-263 (olympus_film_kant.py)
#       python lav_olympus_film.py kant <mappe> [bredde] [samples] [hver n'te] [mappe] [stop efter sekunder]    hele turen (fortsætter, hvor den slap)
#       python lav_olympus_film.py skraent-billede <mappe> <slette|op|side> <nr,nr> [bredde] [samples]    billeder af sletten og skrænten, nr 0-239 (olympus_film_skraent.py)
#       python lav_olympus_film.py skraent <mappe> <slette|op|side> [bredde] [samples]    klippet, 10 sekunder (i <mappe>/skraent_slette og skraent_op, fortsætter, hvor den slap)
#       python lav_olympus_film.py film <mappe> [fps] [klip|aabning|sten_klip|kant_klip] [crf]     samler klippet (ffmpeg, crf 17, højere giver en mindre fil, men striber i himlen fra ca. 20)
# Kræver en venv med: bpy==5.3.1 numpy scipy numba pillow rasterio OpenEXR scikit-image (docs/erfaringer/blender-film.md). <mappe> fylder ca. 10 GB.
#
# Højderne: CTX (20 m, USGS, CC0) hvor det findes, ellers MOLA (463 m, CC0). Prøverne brugte HRSC+MOLA (200 m, CC BY-SA 3.0 IGO) i stedet: OLYMPUS_STOR=hrsc.
# Højderne er ikke gjort større. Mars' krumning er med. Det, der er tilføjet, står i planen under "Målt og tilføjet".
import json, math, os, subprocess, sys, time
import numpy as np
from scipy import ndimage as nd
from scipy.interpolate import CubicSpline, RectBivariateSpline
from olympus_film_data import STOR
from olympus_film_scene import K, R, Kort, Luft, Ramme, Skygge, bevægelse, færdig, kamera_akser, læg_sammen, stråler

HER = os.path.dirname(os.path.abspath(__file__))
G = 8192            # det fine kort: 8193 × 8193 punkter med 20 m (164 × 164 km)
FOTO = 16384 * .006  # fotoets side i km (6 m pr. pixel)
# Hvor de sammenlagte kort begynder (nord, vest), se OMR i olympus_film_data.py
HJØRNE = {'skraent': (23.55, -139.0), 'caldera': (19.45, -134.55), 'flanke': (19.1, -139.7), 'nord': (24.3, -137.5), 'side': (20.75, -134.5)}

# sol: kompas og højde over jorden i grader. luft: støvets dybde (0,16 = en meget klar dag).
# kamera: bredde, længde, km over jorden under kameraet, kompas, vinkel op/ned, synsfelt (vandret), krængning
SCENER = {
    'skraent': dict(midt=(21.75, -137.75), foto=(21.75, -137.85), sol=(240, 11), tau=.16),
    'caldera': dict(midt=(18.3, -133.25), foto=(18.25, -133.3), sol=(282, 8), tau=.30),
    'caldera_morgen': dict(kort='caldera', midt=(18.3, -133.25), foto=(18.25, -133.3), sol=(72, 8), tau=.30),
    'flanke': dict(midt=(18.1, -137.9), foto=(18.2, -137.9), sol=(250, 9), tau=.18),
    'nord': dict(midt=(23.4, -136.25), foto=(23.28, -136.2), sol=(73, 13), tau=.14),  # sletten og skrænten i filmen (olympus_film_skraent.py)
    'side': dict(midt=(19.83, -133.49), foto=(19.83, -133.49), sol=(73, 13), tau=.30),  # op ad den lange side (samme fil)
}
BILLEDER = {
    'skraenten': ('skraent', (21.86, -137.86, 1.0, 165, 7, 72, 0)),
    'calderaen': ('caldera', (17.70, -133.62, 4.5, 33, -13, 72, 0)),
    'siden': ('flanke', (17.77, -138.43, 2.8, 212, -9, 70, 0)),
}
# Klippet: ind over calderaens sydlige kant, ned langs den 3 km høje væg og mod morgensolen.
# Punkter på ruten (sekund, bredde, længde, km over nulpunktet, kompas, vinkel, krængning)
RUTE = ('caldera_morgen', 72, [
    (0, 17.6992, -133.5522, 21.55, 46, -5, -4),
    (1.6, 17.7235, -133.5319, 21.4, 50, -10, -1),
    (3.2, 17.7498, -133.5016, 20.85, 63, -13, 8),
    (4.7, 17.7681, -133.4672, 20.2, 81, -9, 14),
    (6.0, 17.7782, -133.4348, 19.7, 95, -4, 12),
])


def ydre(D):  # MOLA (og HRSC+MOLA i midten, hvis STOR er 'hrsc'), 400 m mellem punkterne, 1.640 × 1.640 km
    f = D + '/ydre.npy'; n = 4097; px = .4
    x0, y0 = -134.0 * K - n * px / 2, 18.4 * K + n * px / 2
    if not os.path.exists(f):
        b, l = Kort(None, x0, y0, px).grader(np.arange(n), np.arange(n)); ud = None
        for navn in ('mola', 'hrsc') if STOR == 'hrsc' else ('mola',):
            z = np.load(f'{D}/{navn}.npz'); a = z['a'][0].astype(np.float32); t = z['t']
            if navn == 'hrsc':
                a = nd.gaussian_filter(a, .8)
            r = (b - t[2]) / t[3] - .5; c = (l - t[0]) / t[1] - .5
            q = nd.map_coordinates(a, np.meshgrid(r, c, indexing='ij'), order=1, mode='nearest').astype(np.float32)
            if ud is None:
                ud = q
            else:
                w = np.clip(np.minimum(np.minimum(r, a.shape[0] - 1 - r)[:, None], np.minimum(c, a.shape[1] - 1 - c)[None]) * .2 / 15, 0, 1)
                w = w * w * (3 - 2 * w); ud = ud * (1 - w) + q * w
        np.save(f, ud.astype(np.float32))
    return Kort(np.load(f), x0, y0, px)


def fint(D, navn, b, l):  # 20 m: MOLA (STOR) nederst og CTX-kortet oven på (blød kant på 3 km)
    f = f'{D}/fint_{navn}.npy'; px = .02
    x0, y0 = round(l * K / px) * px - (G / 2 + .5) * px, round(b * K / px) * px + (G / 2 + .5) * px
    if not os.path.exists(f):
        z = np.load(f'{D}/{STOR}.npz'); a = z['a'][0].astype(np.float32); t = z['t']; i = np.arange(G + 1)
        bb, ll = Kort(None, x0, y0, px).grader(i, i); r = (bb - t[2]) / t[3] - .5; c = (ll - t[0]) / t[1] - .5
        r0, c0 = int(r.min()) - 4, int(c.min()) - 4; q = a[r0:int(r.max()) + 6, c0:int(c.max()) + 6]
        h = RectBivariateSpline(np.arange(q.shape[0]), np.arange(q.shape[1]), q, kx=3, ky=3, s=0)(r - r0, c - c0).astype(np.float32)
        N, V = HJØRNE[navn]; m = np.load(f'{D}/{navn}_g.npy', mmap_mode='r')
        ri = np.round((N * K - (y0 - (i + .5) * px)) / px - .5).astype(int); ci = np.round((x0 + (i + .5) * px - V * K) / px - .5).astype(int)
        oi, oj = (ri >= 0) & (ri < m.shape[0]), (ci >= 0) & (ci < m.shape[1]); s = np.ix_(oi, oj); ri, ci = ri[oi], ci[oj]
        w = np.clip(np.minimum(np.minimum(ri, m.shape[0] - 1 - ri)[:, None], np.minimum(ci, m.shape[1] - 1 - ci)[None]) / 150, 0, 1).astype(np.float32)
        h[s] = h[s] * (1 - w) + np.asarray(m[ri[0]:ri[-1] + 1, ci[0]:ci[-1] + 1]) * w
        np.save(f, h)
    return Kort(np.load(f), x0, y0, px)


def farvekort(D):  # Viking (925 m), kun forskellene (0,5 = middel). Returnerer filen, vest, bredde, nord, højde (grader)
    z = np.load(D + '/farve.npz'); a = z['a']; t = z['t']; f = D + '/farve.png'
    if not os.path.exists(f):
        from PIL import Image
        q = np.stack([nd.gaussian_filter((k.astype(np.float32) / 255) ** 2.2, 1) for k in a], -1)
        q = np.clip((q / q[700:1250, 850:1500].mean((0, 1))) ** .75 * .5, .2, .95); Image.fromarray((q * 255).astype(np.uint8)).save(f)
    return f, t[0], a.shape[2] * t[1], t[2], -a.shape[1] * t[3]


class Scene:
    """Bygger nettet til de kameraer, der skal bruges, og tegner dem. kameraer: [(plads, akser, synsfelt)]"""

    def __init__(s, D, navn, kameraer, B, H, samples, grænse=.4):
        import bpy
        import olympus_film_blender as bl
        s.bpy, s.bl, s.D, s.B, s.H, S = bpy, bl, D, B, H, SCENER[navn]; navn = S.get('kort', navn)
        s.t0 = time.time(); s.ur('begynder')
        y, f = ydre(D), fint(D, navn, *S['midt']); s.fin = f; s.ramme = ra = Ramme(*S['midt'])
        k, v = map(math.radians, S['sol']); s.sol = np.array([math.sin(k) * math.cos(v), math.cos(k) * math.cos(v), math.sin(v)])
        s.luft = Luft(tau=S['tau']); s.skygge = Skygge(ra, y.slå, s.sol)
        kameraer = [c if not callable(c) else c(s) for c in kameraer]; s.kameraer = kameraer
        s.sc = sc = bl.ryd(); pix = min(math.radians(c[2]) for c in kameraer) / B
        alle = [(c[0], c[1][2]) for c in kameraer[::8] + kameraer[-1:]]; åb = min(math.cos(math.radians(c[2]) * .62) for c in kameraer)
        n = G + 1; fil = lambda x: os.path.join(D, x)
        bl.gem_exr(fil('n_fin.exr'), bl.normalkort(f, ra, 0, 0, n)); bl.gem_exr(fil('n_ydre.exr'), bl.normalkort(y, ra, 0, 0, 4097))
        farve, *F = farvekort(D); foto = fil(f'foto_{navn}.png')
        s.antal = 0
        for hvad, ko, g, fo in (('fin', f, G, foto), ('ydre', y, 4096, None)):
            e = .05; N = ko.h.shape[0] * ko.px
            hul = None if hvad == 'fin' else (f.y0 / K - e, (f.y0 - n * f.px) / K + e, f.x0 / K + e, (f.x0 + n * f.px) / K - e)
            P, t, b, l = bl.trekanter(ko, ra, 0, 0, g, 1, alle, pix, grænse, åb, hul)
            m = bl.materiale(hvad, fil(f'n_{hvad}.exr'), fo, farve, .0012 if fo else 0)
            o = bl.læg_net(hvad, P, t, np.stack([(l * K - ko.x0) / N, 1 - (ko.y0 - b * K) / N], 1), m); s.antal += len(t)
            bl.ekstra_uv(o, 'farve', np.stack([(l - F[0]) / F[1], 1 - (F[2] - b) / F[3]], 1), t)
            if fo:
                q = S['foto']; bl.ekstra_uv(o, 'foto', np.stack([((l - q[1]) * K + FOTO / 2) / FOTO, 1 - ((q[0] - b) * K + FOTO / 2) / FOTO], 1), t)
        s.ur(f'net med {s.antal / 1e6:.2f} mio. trekanter')
        h = s.himmel(kameraer[0][0]); bl.gem_exr(fil('himmel.exr'), np.concatenate([h, np.ones_like(h[..., :1])], -1).astype(np.float32))
        bl.lys(sc, s.sol, fil('himmel.exr'))
        sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = B, H, 100
        sc.render.compositor_device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_adaptive_sampling = False
        sc.cycles.max_bounces = sc.cycles.diffuse_bounces = 2; sc.render.use_persistent_data = True
        os.makedirs(fil('pas'), exist_ok=True); s.fil = bl.pas(sc, fil('pas') + '/')

    def ur(s, hvad):
        print(f'{time.time() - s.t0:6.1f} s  {hvad}', flush=True)

    def himmel(s, cam, B=512, H=256):  # himlen som billede hele vejen rundt: lyset i skyggerne
        ph = np.pi - 2 * np.pi * (np.arange(B) + .5) / B; th = (np.arange(H) + .5) / H * np.pi
        d = np.stack([np.sin(th)[:, None] * np.cos(ph)[None], np.sin(th)[:, None] * np.sin(ph)[None], np.repeat(np.cos(th)[:, None], B, 1)], -1)
        L = s.luft.regn(cam, d, np.zeros((H, B)), s.sol, s.skygge, 32)[1]; L[d[..., 2] < -.08] = 0
        return L

    def tegn(s, kamera, navn):
        """Returnerer lyset (ikke tonet) og hvor der er land, og sekunderne til Cycles og til luften."""
        p, akser, fov = kamera; s.bl.sæt_kamera(s.sc, p, akser, fov); s.fil.file_name = navn
        t = time.time(); s.bpy.ops.render.render(); a = time.time() - t; t = time.time()
        f = max((os.path.join(s.D, 'pas', x) for x in os.listdir(s.D + '/pas') if x.startswith(navn)), key=os.path.getmtime)
        sol, him, dy, alfa, af = s.bl.læs_pas(f); os.remove(f)
        d, l = stråler(akser, fov, s.B, s.H); s.d = d
        c, s.dist = læg_sammen(lambda d, q: s.luft.regn(p, d, q, s.sol, s.skygge), d, np.where(dy > 4000, 0, dy * l), alfa, lambda T, Ts, q: T * (sol * s.luft.E * Ts + him), af)
        return c, s.dist > 0, a, time.time() - t


def stå(b, l, h, kompas, vinkel, fov, kræng):  # et kamera h km over jorden under det
    def lav(s):
        g = float(s.fin.slå(b, l)); print(f'jorden under kameraet: {g:.2f} km')
        return np.array(s.ramme.p(b, l, g + h)), kamera_akser(kompas, vinkel, kræng), fov
    return lav


def rute(antal, fps):
    navn, fov, P = RUTE; P = np.array(P, float); c = CubicSpline(P[:, 0], P[:, 1:], bc_type='natural')
    ud = []
    for i in range(antal):
        q = c(i / fps)

        def lav(s, q=q, i=i):
            g = float(s.fin.slå(q[0], q[1]))
            if i % 12 == 0:
                print(f'billede {i}: {q[2] - g:.2f} km over jorden')
            assert q[2] - g > .15, f'for tæt på jorden i billede {i}'
            return np.array(s.ramme.p(q[0], q[1], q[2])), kamera_akser(q[3], q[4], q[5]), fov
        ud.append(lav)
    return navn, ud


def main():
    from PIL import Image
    hvad, D = sys.argv[1], os.path.abspath(sys.argv[2]); arg = sys.argv[3:]
    if hvad == 'data':
        import olympus_film_data; olympus_film_data.alt(D)
    elif hvad == 'bjerg':
        import olympus_film_bjerg as bj, olympus_film_data as da; os.makedirs(D, exist_ok=True); da.grundkort(D, 'mola'); da.bredt(D); bj.lav(D); bj.form(D)
    elif hvad == 'billede':
        B = int(arg[1]) if len(arg) > 1 else 1920; spp = int(arg[2]) if len(arg) > 2 else 64
        for n in arg[0].split(','):
            scene, k = BILLEDER[n]; s = Scene(D, scene, [stå(*k)], B, B * 9 // 16, spp, .3)
            c, land, a, b = s.tegn(s.kameraer[0], n); np.savez(f'{D}/{n}_lys.npz', c=c.astype(np.float16), land=land)
            Image.fromarray(færdig(c, land)).save(f'{D}/{n}.png'); s.ur(f'{n}: {B} × {B * 9 // 16}, {spp} samples, Cycles {a:.1f} s, luften {b:.1f} s')
    elif hvad == 'klip':
        B, spp, fps, sek = (int(arg[i]) if len(arg) > i else x for i, x in enumerate((1920, 12, 24, 6)))
        H = B * 10 // 16; ud = f'{D}/klip'; os.makedirs(ud, exist_ok=True)
        navn, k = rute(fps * sek, fps); s = Scene(D, navn, k, B, H, spp, .5); e = None; tid = []
        for i, kam in enumerate(s.kameraer):
            f = f'{ud}/{i:04d}.png'
            if os.path.exists(f):
                continue
            c, land, a, b = s.tegn(kam, 'k'); tid.append((a, b))
            nabo = s.kameraer[i + 1] if i + 1 < len(s.kameraer) else s.kameraer[i - 1]  # lukketiden er et halvt billede
            c = bevægelse(c, s.d, s.dist, kam, nabo, .5 if i + 1 < len(s.kameraer) else -.5)
            if e is None:  # den samme eksponering i hele klippet
                m = len(s.kameraer) // 2; e = json.load(open(f'{ud}/e.json')) if os.path.exists(f'{ud}/e.json') else .20 / float(np.percentile((c @ np.array([.2126, .7152, .0722]))[land], 75))
                json.dump(e, open(f'{ud}/e.json', 'w'))
            Image.fromarray(færdig(c, land, e=e)).save(f + '.tmp', 'PNG', compress_level=2); os.replace(f + '.tmp', f)  # aldrig et halvt billede
            if i % 6 == 0:
                s.ur(f'billede {i}: Cycles {a:.1f} s, luften {b:.1f} s')
        t = np.array(tid); json.dump(dict(bredde=B, hoejde=H, samples=spp, billeder=len(t), cycles=t[1:, 0].mean(), luft=t[1:, 1].mean(), foerste=t[0].sum()), open(f'{ud}/tid.json', 'w'))
        s.ur(f'færdig: {len(t)} billeder, i snit {t[1:].sum(1).mean():.1f} s')
    elif hvad in ('aabning', 'aabning-billede'):
        import olympus_film_aabning as å
        å.aabning(D, *map(int, arg)) if hvad == 'aabning' else å.aabning(D, 1920, int(arg[1]) if len(arg) > 1 else 48, kun=float(arg[0]) if arg else .85)
    elif hvad == 'sten-billede':
        import olympus_film_sten as st; st.billede(D, arg[0] if arg else 'n', *map(int, arg[1:3]))
    elif hvad == 'sten':
        import olympus_film_sten as st; st.klip(D, *map(int, arg))
    elif hvad == 'kant-billede':
        import olympus_film_kant as ka; ka.billede(D, [int(v) for v in arg[0].split(',')], *map(int, arg[1:3]))
    elif hvad == 'kant':
        import olympus_film_kant as ka; ka.klip(D, *(int(v) if v.isdigit() else v for v in arg))
    elif hvad == 'skraent-billede':
        import olympus_film_skraent as sk; sk.klip(D, arg[0], *map(int, arg[2:4] or (1920,)), kun=[int(v) for v in arg[1].split(',')])
    elif hvad == 'skraent':
        import olympus_film_skraent as sk; sk.klip(D, arg[0], *map(int, arg[1:]))
    elif hvad == 'film':
        fps = arg[0] if arg else '24'; mappe = arg[1] if len(arg) > 1 else 'klip'  # klip, aabning, sten_klip eller kant_klip
        for navn, filter in (('1920x1080', 'crop=iw:iw*9/16:0:ih*0.06,scale=1920:1080:flags=lanczos'), ('1280x800', 'scale=1280:800:flags=lanczos')) if mappe == 'klip' else (('1920x1080', 'scale=1920:1080:flags=lanczos'),):
            u = f'{D}/olympus-{mappe}-{navn}.mp4'
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', fps, '-i', f'{D}/{mappe}/%04d.png', '-vf', filter + ':out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'slow', '-crf', arg[2] if len(arg) > 2 else '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', u], check=True)
            print(u, f'{os.path.getsize(u) / 1e6:.2f} MB')


if __name__ == '__main__':
    main()
