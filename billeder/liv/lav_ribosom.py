# Ribosomets to dele til Liv (docs/kode/liv.md, "Ribosomet"): den lille del, der holder RNA'et, og den store, der bygger kæden.
# Formen er omtrentlig og modelleret efter de kendemærker, der står i lærebøgerne, ikke efter målte atomer: hoved, næb, skulder, platform og
# fod på den lille del, midterknold, to stilke og en tunnel på den store. Ryggene på overfladen er RNA (snoede rør), knoldene er proteiner.
# Retningerne passer til hinanden: x går fra E over P til A (RNA'et læses mod højre), y fra den lille til den store del, og z ud mod den, der
# ser. Hovedet og midterknolden vender altså frem. Snittet, der åbner ribosomet, laves i browseren (js/liv/ribosom.js).
# Målestok: ca. 22 Å pr. enhed. Tunnelen og pladsen til budbringerne er gravet bredere, så kæden og budbringerne (der er tegnet større) passer.
#   ribosom.glb / ribosom-lille.glb   former: lille, stor. Punkternes farve: r = kroge (AO), g = protein
# Kør: python3 lav_ribosom.py     (kræver bpy 5.3.1, numpy og scikit-image, under et minut)
import os
import sys

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F  # noqa: E402
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Vector  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402
from skimage.measure import marching_cubes  # noqa: E402

TRIN = 0.13
# Kædens vej gennem den store del og budbringernes plads: som i js/liv/protein.js (A_TOP, P_TOP, STI_START) og js/liv/ribosom.js (KNÆ)
TUNNEL = [(0.0, 4.9, -1.8), (-0.3, 5.75, -1.65), (-0.5, 6.6, -1.4), (-0.6, 7.45, -1.2), (-0.6, 8.4, -1.1), (-0.6, 10.2, -1.0)]


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


class Felt:
    """En afstandsfunktion i et gitter: under 0 er inde i formen."""

    def __init__(self, fra, til):
        self.fra = np.array(fra, np.float32)
        akser = [np.arange(a, b, TRIN, dtype=np.float32) for a, b in zip(fra, til)]
        self.p = np.stack(np.meshgrid(*akser, indexing='ij'), -1)
        self.d = np.full(self.p.shape[:3], 9.0, np.float32)
        self.prot = np.full(self.p.shape[:3], 9.0, np.float32)

    def ægge(self, c, r):
        q = (self.p - np.array(c, np.float32)) / np.array(r, np.float32)
        return (np.linalg.norm(q, axis=-1) - 1) * min(r)

    def rør(self, a, b, r):
        a, b = np.array(a, np.float32), np.array(b, np.float32)
        ab = b - a
        t = np.clip(((self.p - a) @ ab) / (ab @ ab), 0, 1)
        return np.linalg.norm(self.p - a - t[..., None] * ab, axis=-1) - r

    def til(self, d, k=0.5):
        self.d = smin(self.d, d, k)

    def grav(self, d, k=0.25):
        self.d = -smin(-self.d, d, k)

    def slå_op(self, v, felt):
        i = np.clip(((v - self.fra) / TRIN).round().astype(int), 0, np.array(felt.shape) - 1)
        return felt[i[:, 0], i[:, 1], i[:, 2]]

    def overflade(self):
        v, f, n, _ = marching_cubes(self.d, 0.0, spacing=(TRIN,) * 3)
        return v + self.fra, f, n

    def ru(self, rng, rygge, proteiner, ned):
        """Ryggene (RNA) og knoldene (proteiner) på overfladen. ned: fladen mod den anden del får færre proteiner, som i virkeligheden."""
        v, _, n = self.overflade()
        rn = np.linalg.norm(n, axis=1, keepdims=True)
        n = n / np.maximum(rn, 1e-6)
        udad = np.where(self.slå_op(v + 0.4 * n, self.d)[:, None] > 0, n, -n)
        for i in rng.choice(len(v), rygge, replace=False):
            t = np.cross(udad[i], rng.normal(size=3))
            t /= np.linalg.norm(t)
            l = rng.uniform(0.7, 1.7)
            m = v[i] - 0.12 * udad[i]
            # En rygge bøjer lidt ned mod overfladen i enderne
            a, b = m - t * l - 0.25 * udad[i], m + t * l - 0.25 * udad[i]
            d = np.minimum(self.rør(a, m, 0.44), self.rør(m, b, 0.44))
            self.til(d, 0.16)
        valgt = 0
        for i in rng.permutation(len(v)):
            if udad[i][1] * ned > 0.35 and rng.random() > 0.12:
                continue
            r = rng.uniform(0.45, 0.85)
            d = self.ægge(v[i] + 0.1 * udad[i], r * rng.uniform(0.8, 1.25, 3))
            self.til(d, 0.14)
            self.prot = np.minimum(self.prot, d)
            valgt += 1
            if valgt >= proteiner:
                break


def lille():
    """Den lille del (40S): kroppen bagest med foden, hovedet forrest med næbbet mod A, platformen mod E."""
    f = Felt((-6.2, -6.2, -7.6), (6.6, 1.6, 6.2))
    f.til(f.ægge((0.1, -2.0, -2.9), (3.1, 2.15, 3.3)))          # kroppen
    f.til(f.ægge((1.0, -2.2, -5.4), (1.5, 1.4, 1.5)), 0.8)      # foden
    f.til(f.ægge((-1.3, -2.0, -5.2), (1.2, 1.2, 1.4)), 0.8)
    f.til(f.ægge((2.7, -1.4, -1.4), (1.6, 1.5, 1.5)), 0.8)      # skulderen (mod A)
    f.til(f.ægge((-2.8, -1.1, -1.2), (1.6, 1.3, 1.6)), 0.8)     # platformen (mod E)
    f.til(f.ægge((-0.1, -2.1, 2.5), (2.7, 1.9, 2.1)), 0.5)      # hovedet
    f.til(f.ægge((-0.2, -2.6, 0.2), (1.9, 1.5, 1.5)), 0.6)      # halsen
    f.til(f.rør((2.0, -1.9, 2.6), (4.3, -1.5, 2.2), 0.72), 0.7) # næbbet
    f.ru(np.random.default_rng(5), 95, 30, 1)
    # RNA'ets rende og budbringernes fod
    f.grav(f.rør((-9, -0.1, 0.0), (9, -0.1, 0.0), 0.95))
    f.grav(f.rør((-3.4, 1.3, 0.3), (3.4, 1.3, 0.3), 1.25))
    return f


def stor():
    """Den store del (60S): en rund krop med midterknolden forrest, L1-stilken mod E, P-stilken mod A og tunnelen op igennem."""
    f = Felt((-8.0, 0.6, -7.8), (8.0, 10.2, 6.4))
    f.til(f.ægge((0.0, 4.6, -1.6), (5.3, 4.0, 5.0)))
    f.til(f.ægge((-2.6, 4.2, -3.4), (3.0, 2.8, 3.0)), 0.9)
    f.til(f.ægge((2.7, 4.6, -3.0), (2.9, 3.0, 3.1)), 0.9)
    f.til(f.ægge((0.2, 3.6, 3.6), (1.7, 1.7, 1.9)), 0.7)        # midterknolden
    f.til(f.rør((-4.2, 3.1, -1.9), (-6.2, 2.5, -1.75), 0.55), 0.6)  # L1-stilken og dens hoved
    f.til(f.ægge((-6.5, 2.5, -1.8), (0.95, 0.9, 0.8)), 0.4)
    f.til(f.rør((4.4, 3.3, -1.9), (6.8, 2.5, -1.7), 0.5), 0.6)   # P-stilken
    f.grav(f.p[..., 1] - 1.55, 0.3)                              # fladen mod den lille del
    f.ru(np.random.default_rng(8), 150, 42, -1)
    # Pladsen til budbringerne: fra E til A, og op til det sted, kæden bliver sat på
    for x in np.linspace(-4.4, 2.0, 9):
        knæ = (x * 1.25, 3.7, 0.85)
        f.grav(f.rør((x, 0.4, 0.0), knæ, 0.95))
        f.grav(f.rør(knæ, (np.clip(x * 0.33, -0.9, 0.9), 4.9, -1.75), 0.8))
    for a, b in zip(TUNNEL, TUNNEL[1:]):
        f.grav(f.rør(a, b, 0.66))
    return f


def objekt(navn, v, f, trekanter):
    me = bpy.data.meshes.new(navn)
    me.from_pydata([F.P(*p) for p in v.tolist()], [], f[:, ::-1].tolist())
    o = bpy.data.objects.new(navn, me)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    m = o.modifiers.new('enklere', 'DECIMATE')
    m.ratio = trekanter / len(f)
    bpy.ops.object.modifier_apply(modifier=m.name)
    o.data.shade_smooth()
    o.data.uv_layers.new(name='uv')
    return o


def kroge(o, lang=2.2, stråler=56):
    """Hvor meget af himlen hvert punkt kan se (AO)."""
    træ = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get())
    i = np.arange(stråler) + 0.5
    r, a = np.sqrt(i / stråler), i * 2.3999632
    lokalt = np.stack([r * np.cos(a), r * np.sin(a), np.sqrt(1 - r * r)], 1)
    ud = np.zeros(len(o.data.vertices), np.float32)
    for k, p in enumerate(o.data.vertices):
        n = p.normal
        t = n.orthogonal().normalized()
        b = n.cross(t)
        fri = 0.0
        for x, y, z in lokalt:
            ramt = træ.ray_cast(p.co + n * 0.03, t * x + b * y + n * z, lang)
            fri += 1.0 if ramt[3] is None else ramt[3] / lang * 0.6
        ud[k] = fri / stråler
    return ud


F.tom()
former = {'lille': lille(), 'stor': stor()}
for udgave, tal in {'': {'lille': 9000, 'stor': 17000}, '-lille': {'lille': 4200, 'stor': 7800}}.items():
    O, ud = {}, {}
    for navn, felt in former.items():
        v, f, _ = felt.overflade()
        o = objekt(navn + udgave, v, f, tal[navn])
        o.name = navn
        ao = kroge(o, stråler=56 if not udgave else 40)
        # Tilbage til scenens egne retninger for at slå proteinerne op
        co = np.zeros(len(o.data.vertices) * 3, np.float32)
        o.data.vertices.foreach_get('co', co)
        co = co.reshape(-1, 3)
        M = np.array([F.P(1, 0, 0), F.P(0, 1, 0), F.P(0, 0, 1)], np.float32)
        c = np.ones((len(ao), 4), np.float32)
        c[:, 0] = ao
        c[:, 1] = np.clip(1 - felt.slå_op(co @ M.T, felt.prot) / 0.16, 0, 1)
        O[navn], ud[navn] = o, c
        print(f'  {navn}{udgave}: {len(o.data.polygons)} trekanter, udsyn {ao.mean():.2f}, protein {c[:, 1].mean():.2f}', flush=True)
    F.gem_glb(O, ud, [], f'{HER}/ribosom{udgave}.glb')
    for o in O.values():
        bpy.data.objects.remove(o)
