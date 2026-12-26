# Åbningen til filmen over Olympus Mons (prøve 2, docs/plan-olympus-film.md): hele bjerget i det første lys om morgenen.
# Bruges af lav_olympus_film.py (udsigt, aabning og klip2). Genbruger nettet, farverne og kameraet fra olympus_film_scene.py.
#
# Forskellen fra resten af filmen: Kameraet er uden for luften, landskabet er 4.100 km bredt, og Solen flytter sig.
#   Solen står, hvor den ville stå på den dag og det klokkeslæt ved 18,4° N (ingen snyd med retningen).
#   Toppen får lys før sletten, fordi den er over 20 km højere. Kuglens egen skygge i luften er regnet med.
#   Himlens lys på jorden (skumringen) skifter fra sted til sted efter, hvor højt Solen står netop dér.
import json, math, os, time
import numpy as np
from numba import njit, prange
from scipy import ndimage as nd
from olympus_film_scene import K, R, SKALA, Kort, Luft, Ramme, Skygge, _masse, _p, færdig, stråler

MIDT = (18.4, -133.6)  # nulpunktet: midt på bjerget
TOP = 95.0             # km, så højt regnes luften


def sol_retning(time_, dekl, b=MIDT[0]):
    """Solens retning (øst, nord, op) ved nulpunktet. time_: timer efter midnat i Mars-timer (et døgn = 24). dekl: Solens bredde (årstiden)."""
    H, d, f = math.radians((time_ - 12) * 15), math.radians(dekl), math.radians(b)
    return np.array([-math.cos(d) * math.sin(H), math.sin(d) * math.cos(f) - math.cos(d) * math.cos(H) * math.sin(f), math.sin(d) * math.sin(f) + math.cos(d) * math.cos(H) * math.cos(f)])


def se_mod(p, mål, kræng=0.0):  # kameraets akser (højre, op, frem), med op væk fra klodens midte
    op = p + np.array([0, 0, R]); op /= np.linalg.norm(op); f = mål - p; f /= np.linalg.norm(f)
    h = np.cross(f, op); h /= np.linalg.norm(h); o = np.cross(h, f); r = math.radians(kræng)
    return h * math.cos(r) - o * math.sin(r), o * math.cos(r) + h * math.sin(r), f


@njit(parallel=True, fastmath=True)
def _luft_ude(cam, D, dist, sol, S, halv, d, shx, shy, tau, omega, g1, amb, E, n, bred):
    """Som _luft, men også for et kamera uden for luften: Der regnes kun dér, hvor strålen er i luften, og kloden skygger."""
    H, W = dist.shape; m = S.shape[0]
    T = np.empty((H, W, 3), np.float32); L = np.empty((H, W, 3), np.float32); Ts = np.empty((H, W, 3), np.float32)
    cz = cam[2] + R; cc = cam[0] ** 2 + cam[1] ** 2 + cz ** 2
    for i in prange(H):
        for j in range(W):
            dx, dy, dz = D[i, j, 0], D[i, j, 1], D[i, j, 2]
            c = dx * sol[0] + dy * sol[1] + dz * sol[2]
            slut = dist[i, j]; rum = slut <= 0
            b = cam[0] * dx + cam[1] * dy + cz * dz; q = b * b - cc + (R + TOP) ** 2
            ind = ud = 0.0
            if q > 0:
                q = math.sqrt(q); ind = max(-b - q, 0.0); ud = max(-b + q, 0.0)
            if not rum: ud = min(ud, slut)
            od = l0 = l1 = l2 = 0.0; ds = max(ud - ind, 0.0) / n
            for k in range(n if ds > 0 else 0):
                t = ind + (k + .5) * ds
                x, y, z = cam[0] + dx * t, cam[1] + dy * t, cam[2] + dz * t
                r = math.sqrt(x * x + y * y + (z + R) ** 2); ro = math.exp(-(r - R) / SKALA) / SKALA
                mu = (x * sol[0] + y * sol[1] + (z + R) * sol[2]) / r
                a = _masse(mu) * ro * SKALA; lys = 1.0
                if mu < 0:  # kloden skygger: strålens laveste punkt på vej mod Solen
                    lys = min(max((r * math.sqrt(1 - mu * mu) - R) / 3 + .5, 0.0), 1.0)
                u = (x * shx + y * shy + halv) / d - .5; v = (-x * shy + y * shx + halv) / d - .5
                if lys > 0 and 0 <= u < m - 1 and 0 <= v < m - 1:
                    iu, iv = int(u), int(v); fu, fv = u - iu, v - iv
                    s = (S[iu, iv] * (1 - fu) + S[iu + 1, iv] * fu) * (1 - fv) + (S[iu, iv + 1] * (1 - fu) + S[iu + 1, iv + 1] * fu) * fv
                    w = min(max((z - s) / bred + .5, 0.0), 1.0); lys *= w * w * (3 - 2 * w)
                o2 = od + ro * ds * .5; dag = min(max((mu + .14) / .24, 0.0), 1.0) ** 2
                l0 += math.exp(-tau[0] * o2) * tau[0] * ro * ds * omega[0] * (_p(c, g1[0]) * lys * E * math.exp(-tau[0] * a) + dag * amb[0] * math.exp(-tau[0] * min(a, 40.) * .15))
                l1 += math.exp(-tau[1] * o2) * tau[1] * ro * ds * omega[1] * (_p(c, g1[1]) * lys * E * math.exp(-tau[1] * a) + dag * amb[1] * math.exp(-tau[1] * min(a, 40.) * .15))
                l2 += math.exp(-tau[2] * o2) * tau[2] * ro * ds * omega[2] * (_p(c, g1[2]) * lys * E * math.exp(-tau[2] * a) + dag * amb[2] * math.exp(-tau[2] * min(a, 40.) * .15))
                od += ro * ds
            if rum and c > .99998:  # solskiven, 0,35 grader bred
                w = min(max((.0034 - math.sqrt(max(2 * (1 - c), 0.0))) / .0008, 0.0), 1.0) * E * 30
                l0 += w * math.exp(-tau[0] * od); l1 += .97 * w * math.exp(-tau[1] * od); l2 += .93 * w * math.exp(-tau[2] * od)
            L[i, j, 0] = l0; L[i, j, 1] = l1; L[i, j, 2] = l2
            a = 0.0
            if not rum:
                x, y, z = cam[0] + dx * slut, cam[1] + dy * slut, cam[2] + dz * slut
                r = math.sqrt(x * x + y * y + (z + R) ** 2)
                a = _masse((x * sol[0] + y * sol[1] + (z + R) * sol[2]) / r) * math.exp(-(r - R) / SKALA)
            for q3 in range(3):
                T[i, j, q3] = 0.0 if rum else math.exp(-tau[q3] * od)
                Ts[i, j, q3] = 0.0 if rum else math.exp(-tau[q3] * a)
    return T, L, Ts


class Himmellys:
    """Hvor meget himlen lyser på jorden, når Solen står i en bestemt højde (fra nat til dag), regnet med den samme luft."""
    def __init__(s, luft, h=8.0):
        s.v = np.radians(np.array([-14, -11, -8, -6, -4, -2, 0, 2, 4, 7, 11, 18, 30, 60.])); ud = []
        n, m = 24, 48; th = (np.arange(n) + .5) / n * np.pi / 2; ph = 2 * np.pi * np.arange(m) / m
        d = np.stack([np.sin(th)[:, None] * np.cos(ph)[None], np.sin(th)[:, None] * np.sin(ph)[None], np.repeat(np.cos(th)[:, None], m, 1)], -1)
        S = np.full((2, 2), -1e4, np.float32); w = (np.cos(th) * np.sin(th))[:, None, None]
        for v in s.v:
            sol = np.array([math.cos(v), 0, math.sin(v)])
            L = _luft_ude(np.array([0, 0, h]), d.astype(np.float32), np.zeros((n, m), np.float32), sol, S, 1., 1., 1., 0., luft.tau, luft.omega, luft.g, luft.amb, luft.E, 48, 1.)[1]
            ud.append((np.minimum(L, luft.E) * w).sum((0, 1)) / w.sum() / m)
        s.E = np.array(ud)

    def __call__(s, mu):
        v = np.arcsin(np.clip(mu, -1, 1)); return np.stack([np.exp(np.interp(v, s.v, np.log(s.E[:, k] + 1e-6))) for k in range(3)], -1).astype(np.float32)


def udsnit(D, navn, n, px, glat=0.0):
    """Et kvadratisk kort (n × n punkter, px km) om nulpunktet fra en af de hentede filer."""
    x0, y0 = MIDT[1] * K - n * px / 2, MIDT[0] * K + n * px / 2; f = f'{D}/u_{navn}_{n}_{px}.npy'
    if not os.path.exists(f):
        z = np.load(f'{D}/{navn}.npz'); a = z['a'][0].astype(np.float32); t = z['t']
        if glat: a = nd.gaussian_filter(a, glat)
        b, l = Kort(None, x0, y0, px).grader(np.arange(n), np.arange(n)); r, c = (b - t[2]) / t[3] - .5, (l - t[0]) / t[1] - .5
        np.save(f, np.concatenate([nd.map_coordinates(a, np.meshgrid(q, c, indexing='ij'), order=3 if px < .4 else 1, mode='nearest', output=np.float32) for q in np.array_split(r, 8)]))
    return Kort(np.load(f), x0, y0, px)


class Aabning:
    """kameraer: [(plads, akser, synsfelt)]. hele: kortet over hele bjerget (Kort). tau: støvets dybde."""
    def __init__(s, D, hele, kameraer, B, H, samples, grænse=.5, tau=.22, foto=None, mat=None, halv=1300.0, d=.8):
        import bpy
        import olympus_film_blender as bl
        s.bpy, s.bl, s.D, s.B, s.H, s.t0 = bpy, bl, D, B, H, time.time(); s.halv, s.dd = halv, d
        s.ramme = ra = Ramme(*MIDT); s.luft = Luft(tau=tau); s.him = Himmellys(s.luft); s.y = y = udsnit(D, 'mola_vid', 4097, 1.0); s.hele = hele
        s.sc = sc = bl.ryd(); pix = min(math.radians(c[2]) for c in kameraer) / B
        alle = [(c[0], c[1][2]) for c in kameraer]; åb = min(math.cos(math.radians(c[2]) * .62) for c in kameraer)
        fil = lambda x: os.path.join(D, x); farve, *F = farvekort_vid(D); s.antal = 0
        for hvad, ko in (('bjerg', hele), ('vid', y)):
            n = ko.h.shape[0]; e = .03; N = n * ko.px; f = f'n_{hvad}_{id(ko) if hvad == "bjerg" else 0}.exr'
            hul = None if hvad == 'bjerg' else (hele.y0 / K - e, (hele.y0 - hele.h.shape[0] * hele.px) / K + e, hele.x0 / K + e, (hele.x0 + hele.h.shape[1] * hele.px) / K - e)
            bl.gem_exr(fil(f), bl.normalkort(ko, ra, 0, 0, n)); P, t, b, l = bl.trekanter(ko, ra, 0, 0, n - 1, 1, alle, pix, grænse, åb, hul)
            m = bl.materiale(hvad, fil(f), None, farve, 0, **(mat or {})); o = bl.læg_net(hvad, P, t, np.stack([(l * K - ko.x0) / N, 1 - (ko.y0 - b * K) / N], 1), m); s.antal += len(t)
            bl.ekstra_uv(o, 'farve', np.stack([(l - F[0]) / F[1], 1 - (F[2] - b) / F[3]], 1), t)
            if foto and hvad == 'bjerg':
                foto(s, o, m, b, l, t)
        s.ur(f'net med {s.antal / 1e6:.2f} mio. trekanter'); s.lys_klar = False
        sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = B, H, 100
        sc.render.compositor_device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_adaptive_sampling = False
        sc.cycles.max_bounces = sc.cycles.diffuse_bounces = 1; sc.render.use_persistent_data = True
        os.makedirs(fil('pas'), exist_ok=True)

    def ur(s, hvad):
        print(f'{time.time() - s.t0:6.1f} s  {hvad}', flush=True)

    def sæt_sol(s, sol):
        """Flytter Solen: ny skygge i luften, ny himmel (retningen af skumringslyset) og ny lampe."""
        from mathutils import Vector
        s.sol = np.asarray(sol, float); s.skygge = Skygge(s.ramme, s.y.slå, s.sol, s.halv, s.dd); bl = s.bl; fil = os.path.join(s.D, 'himmel_ude.exr')
        B, H = 256, 128; ph = np.pi - 2 * np.pi * (np.arange(B) + .5) / B; th = (np.arange(H) + .5) / H * np.pi
        d = np.stack([np.sin(th)[:, None] * np.cos(ph)[None], np.sin(th)[:, None] * np.sin(ph)[None], np.repeat(np.cos(th)[:, None], B, 1)], -1)
        L = np.minimum(s.regn(np.array([0, 0, 24.]), d, np.zeros((H, B)), 48)[1], s.luft.E); L[d[..., 2] < -.09] = 0
        w = np.maximum(d[..., 2], 0) * np.sin(th)[:, None]; L /= np.maximum((L * w[..., None]).sum((0, 1)) / w.sum(), 1e-9)  # kun retningen; styrken kommer fra Himmellys
        bl.gem_exr(fil, np.concatenate([L, np.ones_like(L[..., :1])], -1).astype(np.float32))
        if not s.lys_klar:
            bl.lys(s.sc, s.sol, fil); s.fil = bl.pas(s.sc, os.path.join(s.D, 'pas') + '/'); s.lys_klar = True
        else:
            s.bpy.data.objects['sol'].rotation_euler = Vector(-s.sol).to_track_quat('-Z', 'Y').to_euler()
            for i in s.bpy.data.images:
                if i.filepath.endswith('himmel_ude.exr'): i.reload()

    def regn(s, cam, d, dist, n=64):
        l, k = s.luft, s.skygge
        return _luft_ude(np.asarray(cam, float), d.astype(np.float32), dist.astype(np.float32), s.sol, k.S, k.halv, k.d, k.sh[0], k.sh[1], l.tau, l.omega, l.g, l.amb, l.E, n, .8)

    def tegn(s, kamera, navn='a'):
        p, akser, fov = kamera; s.bl.sæt_kamera(s.sc, p, akser, fov); s.fil.file_name = navn; t = time.time(); s.bpy.ops.render.render(); a = time.time() - t; t = time.time()
        f = max((os.path.join(s.D, 'pas', x) for x in os.listdir(s.D + '/pas') if x.startswith(navn)), key=os.path.getmtime)
        sol, him, dy = s.bl.læs_pas(f); os.remove(f); d, l = stråler(akser, fov, s.B, s.H); dist = np.where(dy > 4900, 0, dy * l); s.d, s.dist = d, dist
        T, L, Ts = s.regn(p, d, dist, 96); q = np.asarray(p) + d * dist[..., None] + np.array([0, 0, R]); mu = (q @ s.sol) / np.linalg.norm(q, axis=-1)
        return T * (sol * s.luft.E * Ts + him * s.him(mu)) + L, dist > 0, a, time.time() - t


def farvekort_vid(D):  # som farvekort i lav_olympus_film.py, men for det store område
    z = np.load(D + '/farve_vid.npz'); a = z['a']; t = z['t']; f = D + '/farve_vid.png'
    if not os.path.exists(f):
        from PIL import Image
        q = np.stack([nd.gaussian_filter((k.astype(np.float32) / 255) ** 2.2, 1) for k in a], -1); h, w = a.shape[1:]
        m = q[int(.42 * h):int(.62 * h), int(.38 * w):int(.62 * w)].mean((0, 1))
        Image.fromarray((np.clip((q / m) ** .75 * .5, .15, .95) * 255).astype(np.uint8)).save(f)
    return f, t[0], a.shape[2] * t[1], t[2], -a.shape[1] * t[3]
