"""Keep the ground from covering streets, roads, sidewalks and paths, all over the city.

The engine draws them flat from side to side, with a point every 24 m at most, so the ground shows through them. This
step, run by cities/trelew/bake.sh after world.sh, lays their points back on the base ground of the ground (g) and far
(f) tiles, cuts along the ground triangles only what still sinks or floats too much, and makes each tile also draw
what the pavement of its neighbours puts into it."""
import glob, os, sys
import mapbox_earcut as earcut, numpy as np, shapely
import codec, pitches

# materiales de tools/bake/bake.py en el orden en que el motor los dibuja: vereda, sendero, peatonal y calzadas de
# menor a mayor. El de peatonal también es el de las plazas; las calles se distinguen porque llevan ancho (a[2]).
ORDER = (27, 28, 17, 29, 30, 31, 32)
# carpeta: lado del tile, altura sobre el suelo y cuánto puede flotar antes de cortarlo, en metros
LEVELS = {'g': (1000, 0.09, 0.3), 'f': (4000, 0.25, 1.0)}
LAP = 1  # metros que cada tile dibuja más allá de su borde; sin eso queda una línea clara en la unión

def _ribbons(secs):
    """The triangles of the overlay, and which ones are a way: any of them, and the paved ones."""
    tris = secs['oi'].reshape(-1, 3).astype('i8')
    a = secs['oa'][tris[:, 0]]
    return tris, a[:, 2] > 0, (a[:, 2] > 0) & np.isin(a[:, 0], ORDER)

def _flat_area(t):
    a, b = t[..., 1, :2] - t[..., 0, :2], t[..., 2, :2] - t[..., 0, :2]
    return (a[..., 0] * b[..., 1] - a[..., 1] * b[..., 0]) / 2

class Ground:
    """The base ground of every tile of a folder, to ask for heights anywhere."""
    def __init__(self, tiles, size):
        self.tris = np.concatenate([pitches._triangles(s, x * size + size / 2, y * size + size / 2) for (x, y), (_, s) in tiles.items()])
        self.shapes = shapely.polygons(self.tris[:, :, :2])
        self.tree = shapely.STRtree(self.shapes)

    def height(self, x, n, k):
        """Heights of the planes of the ground triangles k at those points."""
        return pitches._plane(np.moveaxis(self.tris[k], (-2, -1), (0, 1)), x, n)

def _paved(secs, ox, on, ground, lift):
    """The paved triangles of a tile in local metres, with each point laid on the ground: (x, n, z, across, along) per
    corner, and (material, width, info) per triangle. Points with no ground under them keep their height."""
    tris, _, paved = _ribbons(secs)
    t = tris[paved]
    p, a = secs['op'].astype('f8'), secs['oa']
    x, n, z = p[:, 0] / 16 + ox, -p[:, 2] / 16 + on, p[:, 1] / 16
    used = np.unique(t)
    point, k = ground.tree.query(shapely.points(x[used], n[used]), predicate='intersects')
    point, first = np.unique(point, return_index=True)
    v = used[point]
    z[v] = np.ceil((ground.height(x[v], n[v], k[first]) + lift) * 16) / 16
    return np.stack([x[t], n[t], z[t], a[t, 1].astype('f8'), p[t, 3]], axis=2), a[t[:, 0]][:, [0, 2, 3]]

def _cut(tri, geom, hits, ground, lift):
    """The part geom of the triangle tri, as triangles of (x, n, z, across, along): cut along the ground triangles hits
    and laid on them, or, with no hits, flat as it was."""
    pieces = [(shapely.intersection(geom, ground.shapes[k]), k) for k in hits]
    # lo que no tiene suelo debajo (una orilla, el borde del mapa) se conserva a su altura
    pieces.append((shapely.difference(geom, shapely.union_all(ground.shapes[hits])), None))
    out = []
    for piece, k in pieces:
        for part in shapely.get_parts(piece):
            if part.geom_type != 'Polygon' or part.area < 0.005: continue
            rings = [np.asarray(r.coords)[:-1] for r in (part.exterior, *part.interiors)]
            v = np.concatenate(rings)
            t = earcut.triangulate_float64(v, np.cumsum([len(r) for r in rings]).astype('u4')).reshape(-1, 3).astype('i8')
            x, n = np.round(v[:, 0] * 16) / 16, np.round(v[:, 1] * 16) / 16
            # acotado a los valores del triángulo: en uno muy fino, redondear el punto dispararía el plano
            at = lambda values: np.clip(pitches._plane(np.column_stack([tri[:, :2], values]), x, n), values.min(), values.max())
            z = np.ceil((at(tri[:, 2]) if k is None else ground.height(x, n, k) + lift) * 16) / 16
            if k is None:
                point, under = ground.tree.query(shapely.points(x, n), predicate='dwithin', distance=0.05)
                g = ground.height(x[point], n[point], under)
                # en la orilla de un corte, lo que toca el suelo va apoyado como el resto;
                # si solo se recortó, se levanta únicamente lo que quedó bajo el suelo
                on = slice(None) if len(hits) else z[point] <= g
                z[point[on]] = np.ceil((g[on] + lift) * 16) / 16
            c = np.column_stack([x, n, z, np.round(at(tri[:, 3])), np.round(at(tri[:, 4]))])[t]
            area = _flat_area(c)
            c = np.where((area < 0)[:, None, None], c[:, ::-1], c)  # hacia arriba
            out.extend(c[area != 0])
    return out

def _off(tris, geoms, q, k, tol, ground):
    """Which triangles the ground still covers, or leaves higher than tol, somewhere inside geoms; q and k pair each
    triangle with the ground triangles under it."""
    c, w = shapely.get_coordinates(shapely.intersection(geoms[q], ground.shapes[k]), return_index=True)
    road = pitches._plane(np.moveaxis(tris[q[w], :, :3], 0, -1), c[:, 0], c[:, 1])
    above = road - ground.height(c[:, 0], c[:, 1], k[w])
    off = np.zeros(len(tris), bool)
    off[q[w][(above <= 0) | (above > tol[q[w]])]] = True
    return off

def _fit(tris, keys, keep, ground, lift, tol):
    """Cut along the ground the triangles it still covers or leaves too high, and trim all of them to the region keep."""
    if not len(tris): return tris, keys
    solid = np.abs(_flat_area(tris)) > 0.01
    shapes = shapely.polygons(tris[:, :, :2])
    clipped = ~shapely.covers(keep, shapes)
    geoms = np.where(clipped, shapely.intersection(shapes, keep), shapes)
    q, k = ground.tree.query(geoms, predicate='intersects')
    order = np.argsort(q, kind='stable')
    q, k = q[order][solid[q[order]]], k[order][solid[q[order]]]
    start, end = np.searchsorted(q, np.arange(len(tris))), np.searchsorted(q, np.arange(len(tris)), 'right')
    # al recortar, las alturas se redondean hacia arriba: eso es lo que no puede flotar de más
    split = _off(tris, geoms, q, k, tol - np.where(clipped, 1 / 16, 0), ground)
    cut, joined = {}, {}
    pending = np.flatnonzero(split)
    # unir un triángulo entero con sus vecinos cortados lo cambia: si así deja de cumplir, se corta también
    while len(pending):
        for i in pending: cut[i] = _cut(tris[i], geoms[i], k[start[i]:end[i]], ground, lift)
        shared = _points_on_edges(tris, cut)
        joined = {i: _join(tris[i], shared) for i in np.flatnonzero(solid) if i not in cut}
        changed = [i for i, new in joined.items() if len(new) > 1]
        if not changed: break
        new = np.concatenate([np.array(joined[i]).reshape(-1, 3, 5) for i in changed])
        owner = np.repeat(changed, [len(joined[i]) for i in changed])
        parts = shapely.polygons(new[:, :, :2])
        a, b = ground.tree.query(parts, predicate='intersects')
        pending = np.unique(owner[_off(new, parts, a, b, np.full(len(new), tol), ground)])
    out, key = [], []
    for i in range(len(tris)):
        if not solid[i]:  # las láminas sin área no se ven: se dejan enteras, si caen dentro
            new = [] if shapely.is_empty(geoms[i]) else [tris[i]]
        else:
            new = cut[i] if i in cut else joined.get(i, [tris[i]])
            if clipped[i] and i not in cut:
                new = [c for part in new for c in _cut(part, shapely.intersection(shapely.Polygon(part[:, :2]), keep), k[:0], ground, lift)]
        out.extend(new)
        key.extend([keys[i]] * len(new))
    return np.array(out).reshape(-1, 3, 5), np.array(key, 'u1').reshape(-1, 3)

def _edge(a, b):
    return (tuple(a[:3]), tuple(b[:3])) if tuple(a[:3]) < tuple(b[:3]) else (tuple(b[:3]), tuple(a[:3]))

def _points_on_edges(tris, cut):
    """The points that cutting left on each side of the cut triangles, as {side: points}."""
    found = {}
    for i, pieces in cut.items():
        if not pieces: continue
        points = np.unique(np.concatenate(pieces), axis=0)
        for j in range(3):
            a, b = tris[i][j], tris[i][(j + 1) % 3]
            d = b[:2] - a[:2]
            t = (points[:, :2] - a[:2]) @ d / (d @ d)
            off = np.hypot(*(points[:, :2] - a[:2] - t[:, None] * d).T)
            on = (off < 0.05) & (np.hypot(*(points[:, :2] - a[:2]).T) > 0.07) & (np.hypot(*(points[:, :2] - b[:2]).T) > 0.07) & (t > 0) & (t < 1)
            if on.any(): found.setdefault(_edge(a, b), []).extend(points[on])
    return found

def _join(tri, shared):
    """A whole triangle, with the points its cut neighbours have on its sides: without them a slit of ground shows."""
    ring, extra = [], False
    for j in range(3):
        a, b = tri[j], tri[(j + 1) % 3]
        ring.append(a)
        points = shared.get(_edge(a, b))
        if points:
            points = np.unique(np.array(points), axis=0)
            ring.extend(points[np.argsort((points[:, :2] - a[:2]) @ (b[:2] - a[:2]))])
            extra = True
    if not extra: return [tri]
    ring = np.array(ring)
    t = earcut.triangulate_float64(ring[:, :2].copy(), np.array([len(ring)], 'u4')).reshape(-1, 3).astype('i8')
    c = ring[t]
    area = _flat_area(c)
    return list(np.where((area < 0)[:, None, None], c[:, ::-1], c)[area != 0])

def _cover(tris, keys):
    """The ground covered by the pavement of a tile, by material."""
    return {mat: shapely.union_all(shapely.polygons(tris[keys[:, 0] == mat][:, :, :2])).buffer(0.01) for mat in np.unique(keys[:, 0])}

def _missing(tris, keys, cover, grown):
    """The triangles of a neighbour that, inside grown, the pavement of the same material of this tile does not cover."""
    keep = np.ones(len(tris), bool)
    inside = shapely.intersection(shapely.polygons(tris[:, :, :2]), grown)
    for mat, ours in cover.items():
        same = keys[:, 0] == mat
        keep[same] = ~shapely.covers(ours, inside[same])
    return tris[keep], keys[keep]

def _rows(tris, keys, ox, on):
    """Corners as the tile stores them: four position values and four attributes."""
    x, n, z, across, along = np.moveaxis(tris, 2, 0)
    mat, width, info = (np.repeat(keys[:, i:i + 1], 3, axis=1) for i in range(3))
    return np.stack([np.round((x - ox) * 16), np.round(z * 16), -np.round((n - on) * 16), along, mat, across, width, info], axis=2).astype('i4')

def _write(path, head, secs, paved_rows):
    """Put the paved triangles back in their place in the draw order, sharing the points that are equal."""
    tris, way, paved = _ribbons(secs)
    old = np.concatenate([secs['op'].astype('i4'), secs['oa'].astype('i4')], axis=1)[tris]
    first = int(np.argmax(way)) if way.any() else len(tris)  # después de las superficies, antes de rieles y pistas
    rows = np.concatenate([old[:first][~paved[:first]], paved_rows, old[first:][~paved[first:]]]).reshape(-1, 8)
    _, seen, index = np.unique(rows, axis=0, return_index=True, return_inverse=True)
    order = np.argsort(seen)
    rank = np.empty(len(order), 'i8'); rank[order] = np.arange(len(order))
    points = rows[seen[order]]
    secs.update(op=points[:, :4].astype('i2'), oa=points[:, 4:].astype('u1'), oi=pitches._indices(rank[index.reshape(-1)], len(points)))
    codec.write(path, head, secs)

def lay(out):
    """Relay the pavement of the tiles of a baked city."""
    for kind, (size, lift, tol) in LEVELS.items():
        tiles = {tuple(map(int, os.path.basename(f).split('.')[0].split('_'))): pitches.read_tile(f[:-3])
                 for f in sorted(glob.glob(f'{out}/{kind}/*.bin.gz'))}
        ground = Ground(tiles, size)
        centre = lambda t: (t[0] * size + size / 2, t[1] * size + size / 2)
        paved = {t: _paved(s, *centre(t), ground, lift) for t, (_, s) in tiles.items() if 'op' in s}
        box = lambda x, y, m=0: shapely.box(x * size - m, y * size - m, (x + 1) * size + m, (y + 1) * size + m)
        for t, (head, secs) in tiles.items():
            tx, ty = t
            around = [(x, y) for x in (tx - 1, tx, tx + 1) for y in (ty - 1, ty, ty + 1) if (x, y) != t and (x, y) in tiles]
            grown = box(tx, ty, LAP)
            # lo propio que pasa del borde se le deja al vecino, si lo hay; lo que no tiene vecino se conserva
            own = shapely.difference(box(tx, ty, size), shapely.difference(shapely.union_all([box(*n) for n in around]), grown))
            parts, cover = [], _cover(*paved[t]) if t in paved else {}
            for other in [*around, t]:
                if other not in paved: continue
                tris, keys = paved[other]
                if other != t:
                    lo, hi = tris[:, :, :2].min(axis=1), tris[:, :, :2].max(axis=1)
                    near = np.all((hi > grown.bounds[:2]) & (lo < grown.bounds[2:]), axis=1)
                    tris, keys = tris[near], keys[near]
                    # lo que el pavimento propio del mismo material ya tapa no se repite: pesa y no se ve
                    tris, keys = _missing(tris, keys, cover, grown)
                parts.append(_fit(tris, keys, own if other == t else grown, ground, lift, tol))
            if not any(len(p) for p, _ in parts): continue
            tris, keys = np.concatenate([p for p, _ in parts]), np.concatenate([k for _, k in parts])
            # por material y, dentro de cada uno, primero lo del vecino: las líneas propias quedan arriba
            by = np.argsort([ORDER.index(m) for m in keys[:, 0]], kind='stable')
            if 'op' not in secs: secs.update(op=np.zeros((0, 4), 'i2'), oa=np.zeros((0, 4), 'u1'), oi=np.zeros(0, 'u2'))
            _write(f'{out}/{kind}/{tx}_{ty}.bin', head, secs, _rows(tris[by], keys[by], *centre(t)))

if __name__ == '__main__':
    lay(sys.argv[2])
    print('pavement laid on the ground', flush=True)
