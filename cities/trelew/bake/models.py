"""Replace the blocks of the Salón San David, the Capilla Tabernacl and the Municipalidad with shapes of their own.

Run by cities/trelew/bake.sh after world.sh: rewrites the building tiles (b, m and l), in the engine's own tile format.
What it replaces and every estimated value are in models.json. Points are local metres (x east, n north, z up)."""
import json, math, os, sys
import duckdb, mapbox_earcut as earcut, numpy as np, osmium, shapely
from shapely.geometry.polygon import orient
import codec, fixes, pitches
from geo import TILE, fwd

# estilos de tools/bake/bake.py: ladrillo, piedra, galpón (su techo es gris claro) y estructura (lisa); tintes blanco y vidrio
BRICK, STONE, GREY, PLAIN, WHITE, GLASS = 1, 3, 6, 8, 9, 2
WOOD = 2  # el estilo «brownstone»: su marrón es lo más parecido a una puerta de madera
# byte de color de cada pieza: elige el color dentro de la gama del motor. Uno por modelo, para distinguirlos
PAINT = 102  # Salón San David: ladrillo rojizo y techo gris claro
CHAPEL = 101  # la capilla: el mismo ladrillo, sin la luz de vidriera que el motor enciende de noche en algunos
CREAM = 29  # la municipalidad: el crema más cálido de la piedra (bytes bajo 64), también sin esa luz
# alto de piso y de ventana de cada material, del sombreado del motor (web/src/engine/buildings.ts)
FLOORS = {BRICK: (3.2, 0.52), STONE: (3.6, 0.55), GREY: (4.6, 0.28), WOOD: (3.4, 0.56), 'glass': (3.8, 0.9)}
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

def places(geo_dir):
    """The OpenStreetMap buildings that models.json names, as {name: [outline, ...]}, and its streets, as {name: line}."""
    specs = load().values()
    wanted = {s['name'] for s in specs if 'detections' not in s}
    asked = {n for s in specs for n in [*s.get('streets', []), *([s['street']] if 'street' in s else [])]}
    named, lines = {}, {}

    class Named(osmium.SimpleHandler):
        def way(self, w):
            name = w.tags.get('name')
            is_building, is_street = 'building' in w.tags and name in wanted, 'highway' in w.tags and name in asked
            if not (is_building or is_street): return
            x, n = fwd([p.location.lon for p in w.nodes], [p.location.lat for p in w.nodes])
            if is_building: named.setdefault(name, []).append(shapely.Polygon(np.column_stack([x, n])))
            else: lines.setdefault(name, []).append(shapely.LineString(np.column_stack([x, n])))
    Named().apply_file(os.path.join(geo_dir, 'osm', 'region.osm.pbf'), locations=True)
    return named, {name: shapely.union_all(found) for name, found in lines.items()}

def _matcher(spec, rows):
    """Find the only building of the map that covers an OpenStreetMap outline, or stop."""
    mapped = {i: g for i, (source, g) in rows.items() if source == 'OpenStreetMap'}
    ids, shapes = list(mapped), list(mapped.values())
    tree = shapely.STRtree(shapes)
    def match(target, what):
        same = [ids[k] for k in tree.query(target, predicate='intersects')
                if shapes[k].intersection(target).area >= 0.9 * max(shapes[k].area, target.area)]
        if len(same) != 1: _stop(spec, f'{what} matches {len(same)} buildings of the map, not one')
        return mapped[same[0]]
    return match

def locate(spec, rows, named):
    """The building of the map for a model found by its name in OpenStreetMap, only if it is there exactly once."""
    found = named.get(spec['name'], [])
    if len(found) != 1: _stop(spec, f'OpenStreetMap has {len(found)} buildings with this name, not one')
    return _matcher(spec, rows)(found[0], 'its outline')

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
    match = _matcher(spec, rows)
    def one(way):
        if way not in ways: _stop(spec, f'the way {way} is not in the OpenStreetMap extract')
        return match(ways[way], f'the way {way}')
    return [rows[i][1] for i in spec['detections']], one(spec['backWay']), one(spec['towerWay'])

def outline(spec, detections, back):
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
    path = max(walk(1), walk(-1), key=lambda p: shapely.LineString(p).length)
    # sw va como vértice: sin él, al restar el frente queda una astilla que sube hasta nw y levanta una pared sobre la torre
    whole = orient(shapely.Polygon([nw, sw, *path[::-1], se, ne]))
    front = shapely.Polygon([sw, se, ne, nw])
    rear = max(shapely.get_parts(whole.difference(front)), key=lambda g: g.area)
    return {'kind': 'salon', 'whole': whole, 'front': front, 'rear': rear,
            'nw': nw, 'ne': ne, 'sw': sw, 'se': se, 'u': u, 'v': v, 'facade': (b, a),
            **_split(nw, ne, sw, se, spec['values']['towerWidth']['value'])}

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

def _prism(back, front, hubs=()):
    """A closed prism between two rings of the same size, faces outwards. With hubs, one point inside each cap, the caps
    are cut from it: the tile rounds every corner to 1/16 m, and thin triangles then show wedges of different tones."""
    k = len(back)
    v = np.array([*back, *front, *hubs], float)
    t = []
    for i in range(k):
        j = (i + 1) % k
        t += [(i, j, k + j), (i, k + j, k + i)]
        if hubs: t += [(2 * k, j, i), (2 * k + 1, k + i, k + j)]
    if not hubs:
        for i in range(1, k - 1): t += [(0, i + 1, i), (k, k + i, k + i + 1)]
    t = np.array(t)
    a = v[t] - v[0]
    if np.einsum('ij,ij->i', a[:, 0], np.cross(a[:, 1], a[:, 2])).sum() < 0: t = t[:, ::-1]
    return v, t

def plan(kind, spec, outline, streets):
    """Where the front of a model found by name goes, and the outline it is built on."""
    return {'capilla': _chapel_plan, 'municipalidad': _hall_plan}[kind](spec, outline, streets)

def _street(spec, streets, name):
    if name not in streets: _stop(spec, f'the street {name} is not in the OpenStreetMap extract')
    return streets[name]

def _face(a, b, inside):
    """a and b in the order that leaves the outside of the building on the left of a to b."""
    along = b - a
    out = np.array((-along[1], along[0]))
    return (a, b) if out @ ((a + b) / 2 - inside) > 0 else (b, a)

def _chapel_plan(spec, outline, streets):
    """The front is the wall on the side of the box around the outline that is nearest to the street."""
    street = _street(spec, streets, spec['street'])
    box = np.asarray(outline.minimum_rotated_rectangle.exterior.coords)
    side = min(zip(box[:-1], box[1:]), key=lambda e: street.distance(shapely.Point((e[0] + e[1]) / 2)))
    ring = np.asarray(outline.exterior.coords)
    a, b = min(zip(ring[:-1], ring[1:]), key=lambda e: np.linalg.norm((e[0] + e[1]) / 2 - (side[0] + side[1]) / 2))
    a, b = _face(a, b, np.asarray(outline.centroid.coords[0]))
    return {'kind': 'capilla', 'whole': outline, 'face': (a, b), 'front': (a + b) / 2}

def _hall_plan(spec, outline, streets):
    """The corner nearest to both streets is cut: the cut is the front. OpenStreetMap draws the corner square, so the
    cut is an estimate."""
    ring = np.asarray(orient(outline).exterior.coords)[:-1]
    both = [_street(spec, streets, n) for n in spec['streets']]
    k = int(np.argmin([sum(street.distance(shapely.Point(p)) for street in both) for p in ring]))
    corner = ring[k]
    u1, u2 = (q - corner for q in (ring[k - 1], ring[(k + 1) % len(ring)]))
    u1, u2 = u1 / np.linalg.norm(u1), u2 / np.linalg.norm(u2)
    leg = spec['values']['cutFace']['value'] / np.linalg.norm(u1 - u2)
    cuts = [corner + u1 * leg, corner + u2 * leg]
    whole = shapely.Polygon([*ring[:k], *cuts, *ring[k + 1:]])
    a, b = _face(*cuts, np.asarray(outline.centroid.coords[0]))
    return {'kind': 'municipalidad', 'whole': whole, 'outline': outline, 'face': (a, b), 'front': (a + b) / 2}

def _smooth(style, tint, top):
    """A v that the engine leaves without windows (above top) and without the shade it draws under a sill, which does
    not depend on the height. 11,25 falls half way up a floor of brick."""
    v = max(top + 1, 11.25)
    if style == PLAIN: return v
    floor, window = FLOORS['glass' if tint == GLASS else style]
    return v if (v / floor) % 1 >= 0.54 - window / 2 else (math.floor(v / floor) + 0.5) * floor

class _Pieces:
    """The pieces of a model, each as (vertices, triangles, style, tint, height, v, seen from afar). Without v, the
    engine draws its windows on the walls."""
    def __init__(self, base, hubs):
        self.found, self.base, self.low = [], base, base - 4  # como el motor: los muros siguen bajo el suelo, por el desnivel
        self.hubs = hubs  # las caras de los arcos se cortan desde su centro

    def add(self, mesh, style, top, tint=0, windows=False, v=None, far=True):
        if v is None and not windows: v = _smooth(style, tint, top)
        self.found.append((*mesh, style, tint, top, v, far))

    def flat(self, z):
        return [(self.base + z, 0.0, 0.0)]

    def slab(self, poly, z0, z1, style, tint=0, far=True):
        """A closed block over a convex outline."""
        ring = np.asarray(orient(poly).exterior.coords)[:-1]
        self.add(_prism([(*p, self.base + z0) for p in ring], [(*p, self.base + z1) for p in ring]), style, z1, tint, far=far)

    def shell(self, poly, planes, style, roof, eave, ridge, windowed):
        """Walls and roof. The walls that windowed() picks by their normal get the engine's windows on the ground floor
        only: above it, the same wall goes on smooth, without the dark rectangles of a floor that has no windows."""
        floor = FLOORS[style][0]
        def split(mesh):
            verts, tris = mesh
            normal = np.cross(verts[tris[:, 1]] - verts[tris[:, 0]], verts[tris[:, 2]] - verts[tris[:, 0]])
            steep = np.abs(normal[:, 2]) < 0.3 * np.linalg.norm(normal, axis=1)
            flat = normal[:, :2] / np.maximum(np.linalg.norm(normal[:, :2], axis=1), 1e-9)[:, None]
            return verts, tris, steep, steep & windowed(flat)
        def take(verts, tris, mask):
            used, index = np.unique(tris[mask], return_inverse=True)
            return verts[used], index.reshape(-1, 3)

        verts, tris, steep, side = split(solid(poly, planes, self.low))
        if (steep & ~side).any(): self.add(take(verts, tris, steep & ~side), style, eave)
        self.add(take(verts, tris, ~steep), roof, ridge)
        lower = split(solid(poly, self.flat(floor), self.low))
        if lower[3].any(): self.add(take(lower[0], lower[1], lower[3]), style, 4, windows=True)
        upper = split(solid(poly, planes, self.base + floor))
        # v justo bajo el piso siguiente: ni ventanas ni sombra, y casi la misma luz que el borde de abajo
        if upper[3].any(): self.add(take(upper[0], upper[1], upper[3]), style, round(0.95 * floor), v=0.95 * floor)

    def arch(self, at, a, w, z0, spring, d0, d1, style, tint, pointed=False):
        turn = lambda c, r, a0, a1: [(c + r * math.cos(t), spring + r * math.sin(t)) for t in np.linspace(a0, a1, 5)]
        if pointed:  # dos arcos de radio igual al ancho
            head, rise = turn(a - w / 2, w, 0, math.pi / 3) + turn(a + w / 2, w, 2 * math.pi / 3, math.pi)[1:], w * math.sin(math.pi / 3)
        else:
            head, rise = turn(a, w / 2, 0, math.pi / 2) + turn(a, w / 2, math.pi / 2, math.pi)[1:], w / 2
        profile = [(a - w / 2, z0), (a + w / 2, z0)] + head
        back = [(*at(s, d0), self.base + z) for s, z in profile]
        front = [(*at(s, d1), self.base + z) for s, z in profile]
        middle = self.base + (z0 + spring + rise) / 2
        hubs = ((*at(a, d0), middle), (*at(a, d1), middle)) if self.hubs else ()
        self.add(_prism(back, front, hubs), style, spring + rise, tint, far=False)

    def opening(self, at, a, w, z0, spring, pointed=False, door=False, frame=(PLAIN, WHITE)):
        # marco y, 15 cm más afuera, el vidrio: más juntos parpadean
        self.arch(at, a, w + 0.36, max(z0 - 0.18, 0), spring, -0.05, 0.15, *frame, pointed)
        self.arch(at, a, w, z0, spring, 0.15, 0.3, *((WOOD, 0) if door else (BRICK, GLASS)), pointed)

def _front(a, b):
    """Points and strips along a face: a metres from its start and d metres out of it."""
    length = float(np.linalg.norm(b - a))
    along = (b - a) / length
    out = np.array((-along[1], along[0]))
    at = lambda s, d: a + along * s + out * d
    strip = lambda a0, a1, d0, d1: shapely.Polygon([at(a0, d0), at(a1, d0), at(a1, d1), at(a0, d1)])
    return at, strip, along, out, length

def parts(plan, spec, base):
    """The pieces of a model."""
    h = {k: e['value'] for k, e in spec['values'].items()}
    # el salón queda como se aprobó
    pieces = _Pieces(base, plan['kind'] != 'salon')
    {'salon': _salon, 'capilla': _chapel, 'municipalidad': _hall}[plan['kind']](pieces, plan, h)
    return pieces.found

def _salon(pieces, plan, h):
    base, low, add, flat = pieces.base, pieces.low, pieces.add, pieces.flat
    at, strip, along, _, length = _front(plan['nw'], plan['ne'])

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

    for a in (tower / 2, length - tower / 2):
        for w, z0, spring in h['towerOpenings']:
            pieces.opening(at, a, w, z0, spring)
    for offset, w, z0, spring in h['centreOpenings']:
        pieces.opening(at, mid + offset, w, z0, spring)
    for a0, a1, z0, z1 in h['windowBars']:
        add(solid(strip(mid + a0, mid + a1, 0.3, 0.45), flat(z1), base + z0), PLAIN, z1, WHITE, far=False)

    start, end = plan['facade']
    t = (end - start) / np.linalg.norm(end - start)
    s = np.array((-t[1], t[0]))  # desde la fachada oeste hacia adentro
    ring = np.asarray(plan['rear'].exterior.coords)
    wide, long = float(((ring - start) @ s).max()), float(((ring - start) @ t).max())
    slope = (h['rearRidge'] - h['rearEave']) / (wide / 2)
    roof = [_plane(start, base + h['rearEave'], s, slope), _plane(start + s * wide, base + h['rearEave'], -s, slope),
            _plane(start + t * long, base + h['rearEave'], -t, slope)]
    pieces.shell(plan['rear'], roof, BRICK, GREY, h['rearEave'], h['rearRidge'], lambda n: np.ones(len(n), bool))

def _chapel(pieces, plan, h):
    base, add = pieces.base, pieces.add
    a, b = plan['face']
    at, _, along, _, length = _front(a, b)
    mid = length / 2
    pitch = (h['ridge'] - h['eave']) / mid
    roof = [_plane(a, base + h['eave'], along, pitch), _plane(b, base + h['eave'], -along, pitch)]
    pieces.shell(plan['whole'], roof, BRICK, GREY, h['eave'], h['ridge'], lambda n: np.zeros(len(n), bool))
    # borde blanco del hastial: una franja a lo largo de cada faldón
    for start, end in ((0, mid), (length, mid)):
        profile = [(start, h['eave'] - h['trim']), (end, h['ridge'] - h['trim']), (end, h['ridge'] + 0.05), (start, h['eave'] + 0.05)]
        add(_prism([(*at(s, -0.05), base + z) for s, z in profile], [(*at(s, 0.15), base + z) for s, z in profile]),
            PLAIN, h['ridge'], WHITE, far=False)
    pieces.opening(at, mid, *h['door'], pointed=True, door=True)
    for side in (-1, 1):
        pieces.opening(at, mid + side * h['windowOffset'], *h['window'], pointed=True)
    # los dos costados: cada uno es un frente propio, con la calle hacia afuera
    inward = np.array((along[1], -along[0]))
    ref = max(h['sideWindows']) + 1
    for start, end, place in ((b, b + inward * ref, lambda d: d), (a + inward * ref, a, lambda d: ref - d)):
        side = _front(start, end)[0]
        for d in h['sideWindows']:
            pieces.opening(side, place(d), *h['sideWindow'], pointed=True)

def _offset(ring, distance):
    """Each corner of a convex ring, moved out by distance (in when negative) with mitred joins."""
    edges = np.roll(ring, -1, axis=0) - ring
    out = np.column_stack([edges[:, 1], -edges[:, 0]]) / np.linalg.norm(edges, axis=1)[:, None]
    before = np.roll(out, 1, axis=0)
    return ring + (before + out) / (1 + np.einsum('ij,ij->i', before, out))[:, None] * distance

def _hall(pieces, plan, h):
    base, add, slab = pieces.base, pieces.add, pieces.slab
    at, strip, _, out, length = _front(*plan['face'])
    mid, floor, cornice = length / 2, h['floor'], h['cornice']
    pieces.shell(plan['whole'], pieces.flat(cornice), STONE, STONE, cornice, cornice, lambda n: n @ out < 0.95)

    ring = np.asarray(orient(plan['whole']).exterior.coords)[:-1]
    for distance, z0, z1 in ((0.15, cornice - 0.3, cornice), (-0.35, cornice, h['parapet'])):
        moved = _offset(ring, distance)
        for k in range(len(ring)):
            j = (k + 1) % len(ring)
            slab(shapely.Polygon([ring[k], ring[j], moved[j], moved[k]]), z0, z1, PLAIN, WHITE)
    square = lambda s, d, half: strip(s - half, s + half, d - half, d + half)
    slab(square(mid, -0.2, 0.08), h['parapet'] - 0.3, h['mast'], PLAIN, far=False)

    # lo que avanza delante del corte queda dentro del contorno de OpenStreetMap
    within = lambda poly: poly.intersection(plan['outline'])
    bottom, top, depth = h['gallery']
    slab(within(strip(-length, 2 * length, -0.1, depth + 0.1)), -4, floor, STONE, far=False)
    width, start, end = h['stairs']
    tread = (end - start) / 3
    for k in range(3):
        slab(strip(mid - width / 2, mid + width / 2, start + k * tread, start + (k + 1) * tread), -4, floor * (3 - k) / 4, PLAIN, far=False)
    # los laterales inclinados de la escalinata
    for s0 in (mid - width / 2 - 0.2, mid + width / 2):
        profile = [(start - 0.05, -4), (end + 0.05, -4), (end + 0.05, floor / 4 + 0.15), (start - 0.05, floor + 0.35)]
        add(_prism([(*at(s0, d), base + z) for d, z in profile], [(*at(s0 + 0.2, d), base + z) for d, z in profile]),
            PLAIN, floor + 0.35, far=False)
    for c in h['columns']:
        slab(square(mid + c, depth - 0.35, 0.32), -4, floor + h['pedestal'], PLAIN, WHITE, far=False)
        slab(square(mid + c, depth - 0.35, 0.22), floor + h['pedestal'], bottom, PLAIN, WHITE, far=False)
    # el dintel recto que une las columnas
    slab(within(strip(-length, 2 * length, -0.1, depth)), bottom, top, PLAIN, WHITE, far=False)

    half, reach, deck, rail = h['balcony']
    curve = [(mid + half * math.cos(t), depth - 0.1 + (reach - depth + 0.1) * math.sin(t)) for t in np.linspace(0, math.pi, 9)]
    edge = [(mid + half, 0), *curve, (mid - half, 0)]
    slab(shapely.Polygon([at(s, d) for s, d in edge]), top, deck, PLAIN, WHITE, far=False)
    for p, q in zip(edge[:-1], edge[1:]):
        p, q = at(*p), at(*q)
        inside = np.array((p[1] - q[1], q[0] - p[0])) / np.linalg.norm(q - p) * 0.12
        if inside @ (at(mid, depth / 2) - p) < 0: inside = -inside
        slab(shapely.Polygon([p, q, q + inside, p + inside]), deck, rail, PLAIN, WHITE, far=False)
    # las dos ménsulas, sobre las columnas del medio
    inner = min(abs(c) for c in h['columns'])
    for side in (-1, 1):
        slab(strip(mid + side * inner - 0.14, mid + side * inner + 0.14, depth, depth + 0.55), top - 0.6, top, PLAIN, WHITE, far=False)

    for offset, w, spring in h['openings']:
        pieces.opening(at, mid + offset, w, floor, spring, frame=(WOOD, 0))

def _slices(outline, start, along, count=4):
    """The outline cut across a direction, so that the boxes that answer to a tap stay close to it."""
    across = np.array((-along[1], along[0]))
    d = (np.asarray(outline.exterior.coords) - start) @ along
    cuts = np.linspace(d.min(), d.max(), count + 1)
    band = lambda a, b: shapely.Polygon([start + along * a - across * 60, start + along * a + across * 60,
                                         start + along * b + across * 60, start + along * b - across * 60])
    return [outline.intersection(band(a, b)) for a, b in zip(cuts[:-1], cuts[1:])]

def records(plan, spec, base):
    """The boxes that answer to a tap, several so that they stay close to the outline: (outline, top). Masts do not count
    as height of the building."""
    h = {k: e['value'] for k, e in spec['values'].items()}
    if plan['kind'] != 'salon':
        a, b = plan['face']
        inward = np.array((b[1] - a[1], a[0] - b[0])) / np.linalg.norm(b - a)
        top = h['ridge'] if plan['kind'] == 'capilla' else h['parapet']
        return [(g, top) for g in _slices(plan['whole'], a, inward)]
    start, end = plan['facade']
    t = (end - start) / np.linalg.norm(end - start)
    return [(plan['west'], h['towerPoint']), (plan['centre'], h['gableTop']), (plan['east'], h['towerPoint'])] + [
        (g, h['rearRidge']) for g in _slices(plan['rear'], start, t)]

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
    paint = {'salon': PAINT, 'capilla': CHAPEL, 'municipalidad': CREAM}[plan['kind']]
    centre = plan['whole'].representative_point()
    tx, ty = math.floor(centre.x / TILE), math.floor(centre.y / TILE)
    for g in old:
        if (math.floor(g.centroid.x / TILE), math.floor(g.centroid.y / TILE)) != (tx, ty): _stop(spec, 'the old blocks are on different tiles')
    ground_head, ground = pitches.read_tile(f'{out}/g/{tx}_{ty}.bin')
    base_tris = pitches._triangles(ground, tx * TILE + TILE / 2, ty * TILE + TILE / 2)
    front = plan['front'] if plan['kind'] != 'salon' else (plan['nw'] + plan['ne']) / 2
    hit = shapely.STRtree(shapely.polygons(base_tris[:, :, :2])).query(shapely.Point(front), predicate='intersects')
    if not len(hit): _stop(spec, 'there is no ground in front of it')
    base = float(pitches._plane(base_tris[hit[0]], *front))
    pieces = parts(plan, spec, base)

    # margen para reconocer el bloque viejo: de cerca el motor sigue el contorno (lo simplifica 0,35 m); en m y l usa
    # una versión más gruesa, simplificada hasta 2,5 m (tools/bake/bake.py, emit_mid)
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
        for verts, tris, style, tint, top, v, far in pieces:
            # si a lo lejos no estaba el bloque viejo, tampoco va el modelo
            if (kind != 'b' and not far) or (kind == 'l' and not sum(removed)): continue
            z = verts[:, 2]
            v = z - base if v is None else np.full(len(z), v)  # el motor pone ventanas donde v < alto
            p.append(np.column_stack([np.round((verts[:, 0] - ox) * 16), np.round(z * 16), np.round(-(verts[:, 1] - on) * 16), np.round(v * 8)]).astype('i2'))
            a.append(np.tile(np.array((style, paint, round(top), tint), 'u1'), (len(verts), 1)))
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
    specs = load()
    rows, ways = sources(geo_dir)
    named, streets = places(geo_dir)
    spec = specs['salon']
    detections, back, _ = find(spec, rows, ways)
    front = outline(spec, detections, back)
    check(front, spec, obstacles(geo_dir, out, spec, front, rows, ways))
    models = [(spec, front, [*detections, back])]
    # se ubican todos antes de escribir nada
    for kind in ('capilla', 'municipalidad'):
        block = locate(specs[kind], rows, named)
        models.append((specs[kind], plan(kind, specs[kind], block, streets), [block]))
    for spec, shape, old in models:
        build(out, spec, shape, old)
    return ', '.join(f'{spec["name"]} ({shape["whole"].area:.0f} m2)' for spec, shape, _ in models)

if __name__ == '__main__':
    print('modelled:', draw(*sys.argv[1:3]), flush=True)
