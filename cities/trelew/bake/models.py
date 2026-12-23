"""Replace the blocks of the Salón San David with a shape of its own.

Run by cities/trelew/bake.sh after world.sh: rewrites the building tiles (b, m and l), in the engine's own tile format.
What it replaces and every estimated value are in models.json. Points are local metres (x east, n north, z up)."""
import json, math, os, sys
import duckdb, mapbox_earcut as earcut, numpy as np, osmium, shapely
from shapely.geometry.polygon import orient
import codec, fixes, pitches
from geo import TILE, fwd

# estilos de tools/bake/bake.py: ladrillo, galpón (su techo es gris claro) y estructura (lisa); tintes blanco y vidrio
BRICK, GREY, PLAIN, WHITE, GLASS = 1, 6, 8, 9, 2
PAINT = 102  # byte de color de cada pieza: elige el ladrillo rojizo y el techo gris claro dentro de la gama del motor
FAR = 4 * TILE

def load():
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models.json'), encoding='utf8') as f:
        return json.load(f)

def byte(geom):
    """The colour byte the engine gave to a building: tools/bake/bake.py draws it from the centre of its outline."""
    c = geom.centroid
    return int(((math.sin(c.x * 12.9898 + c.y * 78.233) * 43758.5453) % 1.0) * 255)

def _stop(spec, why):
    raise SystemExit(f'models.py: {spec["name"]}: {why}')

def sources(geo_dir):
    """The Overture buildings the map draws, as {id: (source, outline)}, and the OpenStreetMap ways of models.json."""
    spec = load()['salon']
    rows = duckdb.connect().execute(f"select id, ds, wkb from '{geo_dir}/overture/building.parquet'").fetchall()
    shapes = fixes._shapes([r[2] for r in rows])
    wanted, ways = {spec['backWay'], spec['towerWay']}, {}

    class Ways(osmium.SimpleHandler):
        def way(self, w):
            if w.id in wanted:
                x, n = fwd([p.location.lon for p in w.nodes], [p.location.lat for p in w.nodes])
                ways[w.id] = shapely.Polygon(np.column_stack([x, n]))
    Ways().apply_file(os.path.join(geo_dir, 'osm', 'region.osm.pbf'), locations=True)
    return {r[0]: (r[1], g) for r, g in zip(rows, shapes)}, ways

def find(spec, rows, ways):
    """The two detections, the rear block and the tower, each found by its identifier and only once."""
    for i in spec['detections']:
        if i not in rows: _stop(spec, f'the detection {i} is not in the Overture data. Check it again.')
    mapped = {i: g for i, (source, g) in rows.items() if source == 'OpenStreetMap'}
    ids, shapes = list(mapped), list(mapped.values())
    tree = shapely.STRtree(shapes)
    def one(way):
        if way not in ways: _stop(spec, f'the way {way} is not in the OpenStreetMap extract')
        target = ways[way]
        same = [ids[k] for k in tree.query(target, predicate='intersects')
                if shapes[k].intersection(target).area >= 0.9 * max(shapes[k].area, target.area)]
        if len(same) != 1: _stop(spec, f'the way {way} matches {len(same)} buildings of the map, not one')
        return mapped[same[0]]
    return [rows[i][1] for i in spec['detections']], one(spec['backWay']), one(spec['towerWay'])

def outline(detections, back):
    """The outline of the hall: front and depth of the box around the two detections, the front stretched to the line of
    the west facade of the rear block, and both joined."""
    points = np.concatenate([np.asarray(g.exterior.coords) for g in detections])
    box = np.asarray(shapely.MultiPoint(points).minimum_rotated_rectangle.exterior.coords)[:4]
    u = max(box[1] - box[0], box[2] - box[1], key=np.linalg.norm)
    u = u / np.linalg.norm(u) * (1 if u[0] > 0 else -1)
    v = np.array((-u[1], u[0]))  # hacia el norte: la calle del frente
    east, north, south = (points @ u).max(), (points @ v).max(), (points @ v).min()

    ring = np.asarray(orient(back).exterior.coords)[:-1]
    a, b = sorted(ring[np.argsort(ring @ u)[:2]], key=lambda p: p @ v)  # la fachada oeste: de sur (a) a norte (b)
    cut = lambda level: a + (b - a) * (level - a @ v) / ((b - a) @ v)
    nw, sw, ne, se = cut(north), cut(south), u * east + v * north, u * east + v * south

    # la unión: recta entre las esquinas este y, desde ahí, el contorno del bloque de atrás por el lado largo
    i = int(np.argmin(np.linalg.norm(ring - se, axis=1)))
    j = int(np.argmin(np.linalg.norm(ring - b, axis=1)))
    walk = lambda step: [ring[(i + step * k) % len(ring)] for k in range((step * (j - i)) % len(ring) + 1)]
    path = max(walk(1), walk(-1), key=len)
    # sw va como vértice: sin él, al restar el frente queda una astilla que sube hasta nw y levanta una pared sobre la torre
    whole = orient(shapely.Polygon([nw, sw, *path[::-1], se, ne]))
    front = shapely.Polygon([sw, se, ne, nw])
    rear = max(shapely.get_parts(whole.difference(front)), key=lambda g: g.area)
    return {'whole': whole, 'front': front, 'rear': rear,
            'nw': nw, 'ne': ne, 'sw': sw, 'se': se, 'u': u, 'v': v, 'facade': (b, a),
            **_split(nw, ne, sw, se, load()['salon']['values']['towerWidth']['value'])}

def _split(nw, ne, sw, se, tower):
    """The front, cut in corner tower, centre and far tower."""
    along = (ne - nw) / np.linalg.norm(ne - nw)
    back = (se - sw) / np.linalg.norm(se - sw)
    a, b, c, d = nw + along * tower, ne - along * tower, sw + back * tower, se - back * tower
    return {'west': shapely.Polygon([sw, c, a, nw]), 'centre': shapely.Polygon([c, d, b, a]), 'east': shapely.Polygon([d, se, ne, b])}

def width(part, plan):
    """Metres of a part of the front along the street."""
    p = np.asarray(part.exterior.coords)[:-1]
    front = p[np.abs(p @ plan['v'] - plan['nw'] @ plan['v']) < 0.01]
    return float(np.ptp(front @ plan['u']))

def depth(part, plan):
    return float(np.ptp(np.asarray(part.exterior.coords) @ plan['v']))

def obstacles(geo_dir, out, spec, plan, rows, ways):
    """What the outline must not overlap: drawn streets and sidewalks, the tower and every other building."""
    _, back, tower = find(spec, rows, ways)
    replaced = [rows[i][1] for i in spec['detections']] + [back, tower]
    others = [g for _, g in rows.values() if g.area >= 12 and g.distance(plan['whole']) < 1 and not any(g is r for r in replaced)]
    return {'a street or sidewalk': pitches._paved(out, plan['whole']), 'the tower': [tower], 'another building': others}

def check(plan, spec, hit):
    """Stop the bake when a measure or a distance of the outline is not the expected one."""
    front, expected = float(np.linalg.norm(plan['ne'] - plan['nw'])), spec['front']
    if abs(front - expected['expected']) > expected['tolerance']:
        _stop(spec, f'the front measures {front:.1f} m, not {expected["expected"]} m')
    if depth(plan['west'], plan) <= width(plan['west'], plan): _stop(spec, 'the corner tower is not deeper than wide')
    for what, shapes in hit.items():
        if any(plan['whole'].intersection(g).area > 0.05 for g in shapes): _stop(spec, f'the outline overlaps {what}')

def _plane(point, z, direction, slope):
    """z = z at point, rising slope metres per metre towards direction, as (c, gx, gn)."""
    g = np.asarray(direction) * slope
    return (z - float(g @ point), float(g[0]), float(g[1]))

def _below(f):
    """The half plane where c + gx x + gn n <= 0, as a polygon."""
    c, g = f[0], np.array(f[1:])
    size = np.linalg.norm(g)
    if size < 1e-9: return None
    p, out, side = -c * g / size ** 2, g / size, np.array((-g[1], g[0])) / size
    return shapely.Polygon([p - side * 1e4, p + side * 1e4, p + side * 1e4 - out * 1e4, p - side * 1e4 - out * 1e4])

def solid(poly, planes, z0):
    """Walls from z0 up to a roof that is, at each point, the lowest of the planes. Faces look outwards."""
    poly = orient(poly)
    height = lambda p: min(c + gx * p[0] + gn * p[1] for c, gx, gn in planes)
    verts, tris, corners = [], [], []
    for k, plane in enumerate(planes):
        region = poly
        for j, other in enumerate(planes):
            if j == k: continue
            half = _below(np.subtract(plane, other))
            if half is None:
                if plane[0] > other[0] or (plane[0] == other[0] and j < k): region = shapely.Polygon()
            else:
                region = region.intersection(half)
        for part in shapely.get_parts(region):
            if part.geom_type != 'Polygon' or part.area < 0.001: continue
            ring = np.asarray(orient(part).exterior.coords)[:-1]
            corners += list(ring)
            t = earcut.triangulate_float64(ring, np.array([len(ring)], 'u4')).reshape(-1, 3).astype('i8')
            a, b = ring[t[:, 1]] - ring[t[:, 0]], ring[t[:, 2]] - ring[t[:, 0]]
            t = np.where((a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0] < 0)[:, None], t[:, ::-1], t)
            tris += list(t + len(verts))
            verts += [(x, n, height((x, n))) for x, n in ring]
    edge = np.asarray(poly.exterior.coords)
    for p, q in zip(edge[:-1], edge[1:]):
        d = q - p
        on = {0.0, 1.0}
        for c in corners:
            s = float((c - p) @ d / (d @ d))
            if 0 < s < 1 and np.linalg.norm(p + d * s - c) < 1e-5: on.add(s)
        on = sorted(on)
        for s0, s1 in zip(on[:-1], on[1:]):
            a, b, i = p + d * s0, p + d * s1, len(verts)
            verts += [(*a, z0), (*b, z0), (*b, height(b)), (*a, height(a))]
            tris += [(i, i + 1, i + 2), (i, i + 2, i + 3)]
    return np.array(verts, float), np.array(tris)

def _prism(back, front):
    """A closed prism between two rings of the same size, faces outwards."""
    k = len(back)
    v = np.array([*back, *front], float)
    t = []
    for i in range(k):
        j = (i + 1) % k
        t += [(i, j, k + j), (i, k + j, k + i)]
    for i in range(1, k - 1): t += [(0, i + 1, i), (k, k + i, k + i + 1)]
    t = np.array(t)
    a = v[t] - v[0]
    if np.einsum('ij,ij->i', a[:, 0], np.cross(a[:, 1], a[:, 2])).sum() < 0: t = t[:, ::-1]
    return v, t

def parts(plan, spec, base):
    """The pieces of the model, each as (vertices, triangles, style, tint, height, engine windows, seen from afar)."""
    h = {k: e['value'] for k, e in spec['values'].items()}
    nw, ne = plan['nw'], plan['ne']
    length = float(np.linalg.norm(ne - nw))
    along = (ne - nw) / length
    out = np.array((-along[1], along[0]))
    at = lambda a, d: nw + along * a + out * d  # a lo largo del frente y hacia la calle
    strip = lambda a0, a1, d0, d1: shapely.Polygon([at(a0, d0), at(a1, d0), at(a1, d1), at(a0, d1)])
    flat = lambda z: [(base + z, 0.0, 0.0)]
    low = base - 4  # como el motor: los muros siguen bajo el suelo, por el desnivel
    found = []
    def add(mesh, style, top, tint=0, windows=False, far=True):
        found.append((*mesh, style, tint, top, windows, far))

    tower = h['towerWidth']
    centre = length - 2 * tower
    mid = length / 2
    for part, a in ((plan['west'], tower / 2), (plan['east'], length - tower / 2)):
        add(solid(part, flat(h['towerWall']), low), BRICK, h['towerWall'])
        eave = orient(part.buffer(0.2, join_style='mitre'))
        ring = np.asarray(eave.exterior.coords)
        half = width(part, plan) / 2 + 0.2
        hips = []
        for p, q in zip(ring[:-1], ring[1:]):
            inward = np.array((p[1] - q[1], q[0] - p[0])) / np.linalg.norm(q - p)
            hips.append(_plane(p, base + h['towerWall'], inward, (h['towerPoint'] - h['towerWall']) / half))
        add(solid(eave, hips, base + h['towerWall'] - 0.15), GREY, h['towerPoint'])
        c = np.asarray(part.centroid.coords[0])
        square = lambda z: [(*(c + np.array(s) * 0.12), base + z) for s in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        add(_prism(square(h['towerPoint'] - 0.3), square(h['mast'])), PLAIN, h['mast'], far=False)

    add(solid(plan['centre'], flat(h['centreWall']), low), BRICK, h['centreWall'])
    pitch = (h['centreRidge'] - h['centreWall']) / (centre / 2)
    gable = [_plane(at(tower, 0), base + h['centreWall'], along, pitch), _plane(at(length - tower, 0), base + h['centreWall'], -along, pitch)]
    inner = plan['centre'].difference(strip(0, length, -0.5, 1))
    add(solid(max(shapely.get_parts(inner), key=lambda g: g.area), gable, base + h['centreWall']), GREY, h['centreRidge'])
    # remate escalonado: un tramo inclinado a cada lado, el bloque central y sus dos puntas
    block, top = centre / 4, h['centreWall']
    rise = (h['gableBlock'] - 1 - top - 0.3) / (mid - block - tower)
    for a0, a1, start, way in ((tower, mid - block, tower, along), (mid + block, length - tower, length - tower, -along)):
        add(solid(strip(a0, a1, -0.5, 0), [_plane(at(start, 0), base + top + 0.3, way, rise)], base + top), BRICK, h['gableBlock'])
    add(solid(strip(mid - block, mid + block, -0.5, 0), flat(h['gableBlock']), base + top), BRICK, h['gableBlock'])
    for a0 in (mid - block, mid + block - 0.5):
        add(solid(strip(a0, a0 + 0.5, -0.5, 0.15), flat(h['gableTop']), base + top), BRICK, h['gableTop'], far=False)

    def arch(a, w, z0, spring, d0, d1, style, tint):
        profile = [(a - w / 2, z0), (a + w / 2, z0)] + [(a + w / 2 * math.cos(t), spring + w / 2 * math.sin(t)) for t in np.linspace(0, math.pi, 9)]
        add(_prism([(*at(s, d0), base + z) for s, z in profile], [(*at(s, d1), base + z) for s, z in profile]),
            style, spring + w / 2, tint, far=False)
    def opening(a, w, z0, spring):
        # marco claro y, 15 cm más afuera, el vidrio: más juntos parpadean
        arch(a, w + 0.36, max(z0 - 0.18, 0), spring, -0.05, 0.15, PLAIN, WHITE)
        arch(a, w, z0, spring, 0.15, 0.3, BRICK, GLASS)
    for a in (tower / 2, length - tower / 2):
        opening(a, 1.0, 1.1, 2.6)
        opening(a, 1.2, 4.6, 6.3)
    for side in (-1, 1):
        opening(mid + side * 3.2, 1.2, 4.2, 5.9)
        opening(mid + side * 1.9, 1.7, 0.0, 2.4)
    opening(mid, 3.6, 4.2, 5.9)
    for a0, a1, z0, z1 in ((mid - 0.68, mid - 0.52, 4.2, 7.45), (mid + 0.52, mid + 0.68, 4.2, 7.45), (mid - 1.8, mid + 1.8, 5.8, 5.96)):
        add(solid(strip(a0, a1, 0.3, 0.45), flat(z1), base + z0), PLAIN, z1, WHITE, far=False)

    start, end = plan['facade']
    t = (end - start) / np.linalg.norm(end - start)
    s = np.array((-t[1], t[0]))  # desde la fachada oeste hacia adentro
    ring = np.asarray(plan['rear'].exterior.coords)
    wide, long = float(((ring - start) @ s).max()), float(((ring - start) @ t).max())
    slope = (h['rearRidge'] - h['rearEave']) / (wide / 2)
    roof = [_plane(start, base + h['rearEave'], s, slope), _plane(start + s * wide, base + h['rearEave'], -s, slope),
            _plane(start + t * long, base + h['rearEave'], -t, slope)]
    verts, tris = solid(plan['rear'], roof, low)
    up = np.cross(verts[tris[:, 1]] - verts[tris[:, 0]], verts[tris[:, 2]] - verts[tris[:, 0]])
    steep = np.abs(up[:, 2]) < 0.3 * np.linalg.norm(up, axis=1)
    # las ventanas del motor llegan hasta 4 m, para que no queden cortadas por el alero
    add((verts, tris[steep]), BRICK, h['rearEave'] - 1, windows=True)
    add((verts, tris[~steep]), GREY, h['rearRidge'])
    return found

def records(plan, spec, base):
    """The boxes that answer to a tap, several so that they stay close to the outline: (outline, top). Masts do not count
    as height of the building."""
    h = {k: e['value'] for k, e in spec['values'].items()}
    start, end = plan['facade']
    t = (end - start) / np.linalg.norm(end - start)
    s = np.array((-t[1], t[0]))
    d = (np.asarray(plan['rear'].exterior.coords) - start) @ t
    cuts = np.linspace(d.min(), d.max(), 5)
    slices = [plan['rear'].intersection(shapely.Polygon([start + t * a - s * 5, start + t * a + s * 40, start + t * b + s * 40, start + t * b - s * 5]))
              for a, b in zip(cuts[:-1], cuts[1:])]
    return [(plan['west'], h['towerPoint']), (plan['centre'], h['gableTop']), (plan['east'], h['towerPoint'])] + [(g, h['rearRidge']) for g in slices]

def _strip(secs, old, size, tx, ty, margin):
    """Take out of a tile the triangles of the old buildings: their colour byte and every corner on their outline."""
    p = secs['p']
    x, n = p[:, 0] / 16 + tx * size + size / 2, -p[:, 2] / 16 + ty * size + size / 2
    tris = secs['i'].astype('i8').reshape(-1, 3)
    gone, removed = np.zeros(len(tris), bool), []
    for g in old:
        mine = (secs['a'][:, 1] == byte(g)) & shapely.contains_xy(g.minimum_rotated_rectangle.buffer(margin), x, n)
        hit = mine[tris].all(axis=1)
        removed.append(int(hit.sum()))
        gone |= hit
    used, index = np.unique(tris[~gone], return_inverse=True)
    secs.update(p=p[used], a=secs['a'][used], i=pitches._indices(index, len(used)))
    return removed

def build(out, spec, plan, old):
    """Replace the old buildings, on every level of detail, with the model."""
    centre = plan['whole'].representative_point()
    tx, ty = math.floor(centre.x / TILE), math.floor(centre.y / TILE)
    for g in old:
        if (math.floor(g.centroid.x / TILE), math.floor(g.centroid.y / TILE)) != (tx, ty): _stop(spec, 'the old blocks are on different tiles')
    ground_head, ground = pitches.read_tile(f'{out}/g/{tx}_{ty}.bin')
    base_tris = pitches._triangles(ground, tx * TILE + TILE / 2, ty * TILE + TILE / 2)
    front = (plan['nw'] + plan['ne']) / 2
    hit = shapely.STRtree(shapely.polygons(base_tris[:, :, :2])).query(shapely.Point(front), predicate='intersects')
    if not len(hit): _stop(spec, 'there is no ground in front of it')
    base = float(pitches._plane(base_tris[hit[0]], *front))
    pieces = parts(plan, spec, base)

    for kind, size, margin in (('b', TILE, 0.3), ('m', TILE, 2.7), ('l', FAR, 2.7)):
        kx, ky = (tx, ty) if size == TILE else (math.floor(tx / 4), math.floor(ty / 4))
        path = f'{out}/{kind}/{kx}_{ky}.bin'
        head, secs = pitches.read_tile(path)
        removed = _strip(secs, old, size, kx, ky, margin)
        # a lo lejos el motor no guarda las construcciones chicas y bajas
        if not all(removed[k] for k, g in enumerate(old) if kind != 'l' or g.area > 320):
            _stop(spec, f'a block to replace is not in {path}')
        ox, on = kx * size + size / 2, ky * size + size / 2
        p, a, i, count = [secs['p']], [secs['a']], [secs['i'].astype('i8')], len(secs['p'])
        for verts, tris, style, tint, top, windows, far in pieces:
            if kind != 'b' and not far: continue
            z = verts[:, 2]
            # el motor pone ventanas donde v < alto: con v por encima, la pared sale lisa. 11,25 cae a media altura de piso,
            # fuera de la sombra bajo los antepechos, que no depende del alto
            v = z - base if windows else np.full(len(z), max(top + 1, 11.25))
            p.append(np.column_stack([np.round((verts[:, 0] - ox) * 16), np.round(z * 16), np.round(-(verts[:, 1] - on) * 16), np.round(v * 8)]).astype('i2'))
            a.append(np.tile(np.array((style, PAINT, round(top), tint), 'u1'), (len(verts), 1)))
            i.append(tris.reshape(-1) + count)
            count += len(verts)
        secs.update(p=np.concatenate(p), a=np.concatenate(a), i=pitches._indices(np.concatenate(i), count))
        if kind == 'b':
            box = lambda g: [round((g.bounds[0] - ox) * 4), round((g.bounds[1] - on) * 4), round((g.bounds[2] - ox) * 4), round((g.bounds[3] - on) * 4)]
            info = secs['info'].reshape(-1, 7)
            keep = np.ones(len(info), bool)
            for g in old:
                same = np.abs(info[:, :4].astype('i4') - box(g)).max(axis=1) <= 1
                if same.sum() != 1: _stop(spec, f'a block to replace has {same.sum()} records in {path}, not one')
                keep &= ~same
            head['names'] = [*head['names'], spec['name']]
            added = [[*box(g), round(base * 4), round((base + top) * 4), len(head['names']) - 1] for g, top in records(plan, spec, base)]
            secs['info'] = np.concatenate([info[keep], np.array(added)]).astype('i2').reshape(-1)
        codec.write(path, head, secs)

def draw(geo_dir, out):
    spec = load()['salon']
    rows, ways = sources(geo_dir)
    detections, back, _ = find(spec, rows, ways)
    plan = outline(detections, back)
    check(plan, spec, obstacles(geo_dir, out, spec, plan, rows, ways))
    build(out, spec, plan, [*detections, back])
    return spec['name'], float(np.linalg.norm(plan['ne'] - plan['nw'])), plan['whole'].area

if __name__ == '__main__':
    print('%s modelled: front %.1f m, %.0f m2' % draw(*sys.argv[1:3]), flush=True)
