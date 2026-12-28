"""Replace the blocks of the Salón San David, the Capilla Tabernacl, the Municipalidad, the Banco Nación, the Glorieta,
the Museo de Artes Visuales, the Museo Regional and the Dirección de Turismo with shapes of their own, and part of a
block with the Catedral María Auxiliadora. Also the grandstands of the Huracán and Racing stadiums, the Centro
Astronómico and the Centro de Encuentro Trelew Laguna, and the dinosaur sculpture by the lagoon, which replaces nothing.

Run by cities/trelew/bake.sh after world.sh: rewrites the building tiles (b, m and l), in the engine's own tile format.
What it replaces and every estimated value are in models.json. Points are local metres (x east, n north, z up)."""
import json, math, os, sys
from collections import namedtuple
import duckdb, mapbox_earcut as earcut, numpy as np, osmium, shapely
from shapely.geometry.polygon import orient
import codec, fixes, green, pitches
from geo import TILE, fwd

# estilos de tools/bake/bake.py: ladrillo, piedra, galpón (su techo es gris claro) y estructura (lisa); tintes blanco y vidrio
BRICK, STONE, GREY, PLAIN, WHITE, GLASS = 1, 3, 6, 8, 9, 2
WOOD = 2  # el estilo «brownstone»: su marrón es lo más parecido a una puerta de madera
BROWNSTONE = WOOD  # el mismo marrón, para el ladrillo rojizo
# «wood»: el único claro sin manchas en los remates planos ni luz propia de noche. El 10 es el techo rojo del motor
WALL, RED, MAROON = 0, 10, 11
# byte de color de cada pieza: elige el color dentro de la gama del motor. Uno por modelo, para distinguirlos
PAINT = 102  # Salón San David: ladrillo rojizo y techo gris claro
CHAPEL = 101  # la capilla: el mismo ladrillo, sin la luz de vidriera que el motor enciende de noche en algunos
CREAM = 29  # la municipalidad: el crema más cálido de la piedra (bytes bajo 64), también sin esa luz
BANK = 75  # el banco: blanco a media luz, y gris claro en el techo del fondo
GAZEBO = 8  # la glorieta: el crema amarillento de la madera
ARTS = 43  # el museo de artes visuales: el crema de la piedra, sin el brillo de local comercial que el motor da de noche
REGION = 141  # el museo regional: va en blanco
TOURISM = 42  # la dirección de turismo: el mismo crema que artes visuales, también sin brillo de noche
CHURCH = 37  # la catedral: va en blanco y, donde no lleva tinte, sale el marrón claro del borde de su hastial
STAND = 58  # las gradas: van en blanco; donde el tinte solo pinta el techo, sus caras salen crema
ASTRO = 216  # el centro astronómico: con este byte, techo gris claro, pilares del rojo más oscuro y cúpula gris azulada
MEETING = 28  # el centro de encuentro, sin luces de local; estas piezas llevan otro byte:
WARM_STONE = 150  # con el estilo «brownstone», piedra de un marrón cálido
LIGHT_CREAM = 150  # con el estilo 3, un crema más claro, para que el anillo se lea en sombra
PINK, BLUE, GREEN = 13, 14, 15  # tintes que pintan solo la pared
ROOF_BLACK = 16  # pinta solo el techo, casi negro
RUST = 17  # óxido parejo, en techos y paredes
SCULPTURE = 200  # la escultura: el tinte fija su color; el byte solo sirve para reconocer sus piezas
# secciones de las piezas de la escultura, como (a lo ancho, a lo alto): llenan justo su medio ancho y su medio alto
HEXAGON = ((1, 0), (0.5, 1), (-0.5, 1), (-1, 0), (-0.5, -1), (0.5, -1))
SQUARE = ((1, 1), (-1, 1), (-1, -1), (1, -1))
METAL = 5  # el estilo vidriado: sin ventanas, su gris azulado es lo más parecido a una cúpula plateada
FRAME = 0.15  # metros de marco alrededor de cada vidrio de los museos y de turismo
PAINTS = {'salon': PAINT, 'capilla': CHAPEL, 'municipalidad': CREAM, 'banco': BANK, 'glorieta': GAZEBO, 'artes': ARTS,
          'regional': REGION, 'turismo': TOURISM, 'catedral': CHURCH, 'grada': STAND, 'centro': ASTRO,
          'encuentro': MEETING, 'dinosaur': SCULPTURE}
# alto de piso y de ventana de cada material, del sombreado del motor (web/src/engine/buildings.ts)
FLOORS = {WALL: (2.9, 0.42), BRICK: (3.2, 0.52), STONE: (3.6, 0.55), GREY: (4.6, 0.28), WOOD: (3.4, 0.56), 'glass': (3.8, 0.9)}
FAR = 4 * TILE
# los niveles de detalle del motor, como (carpeta, lado del tile, margen para reconocer un edificio): de cerca el motor sigue
# el contorno (lo simplifica 0,35 m); en m y l usa una versión más gruesa, simplificada hasta 2,5 m (tools/bake/bake.py, emit_mid)
LEVELS = (('b', TILE, 0.3), ('m', TILE, 2.7), ('l', FAR, 2.7))

def load():
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models.json'), encoding='utf8') as f:
        return json.load(f)

def byte(geom):
    """The colour byte the engine gave to a building: tools/bake/bake.py draws it from the centre of its outline."""
    c = geom.centroid
    return int(((math.sin(c.x * 12.9898 + c.y * 78.233) * 43758.5453) % 1.0) * 255)

def _stop(spec, why):
    raise SystemExit(f'models.py: {spec["name"]}: {why}')

def places(geo_dir, extract=None):
    """The OpenStreetMap buildings that models.json names, as {name: [outline, ...]}, and its streets, as {name: line},
    from the extract of the bake or another one."""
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
    Named().apply_file(extract or os.path.join(geo_dir, 'osm', 'region.osm.pbf'), locations=True)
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

def at_point(spec, rows, ways):
    """The only building of the map that covers the OpenStreetMap point of a model, or stop."""
    if spec['point'] not in ways: _stop(spec, f'the point {spec["point"]} is not in the OpenStreetMap extract')
    found = [g for _, g in rows.values() if g.area >= 12 and g.covers(ways[spec['point']])]
    if len(found) != 1: _stop(spec, f'the point is in {len(found)} buildings of the map, not one')
    return found[0]

def sources(geo_dir):
    """The Overture buildings the map draws, as {id: (source, outline)}, and the OpenStreetMap ways and points of
    models.json, as {id: polygon or point}."""
    specs = load()
    spec, gazebo = specs['salon'], specs['glorieta']
    points = {s['point'] for s in specs.values() if 'point' in s}
    rows = duckdb.connect().execute(f"select id, ds, wkb from '{geo_dir}/overture/building.parquet'").fetchall()
    shapes = fixes._shapes([r[2] for r in rows])
    wanted, ways = {spec['backWay'], spec['towerWay'], gazebo['pathWay'], gazebo['plazaWay']}, {}
    wanted |= {s[k] for s in specs.values() for k in ('way', 'pitchWay') if k in s}

    class Ways(osmium.SimpleHandler):
        def node(self, n):
            if n.id in points:
                x, y = fwd([n.location.lon], [n.location.lat])
                ways[n.id] = shapely.Point(x[0], y[0])

        def way(self, w):
            if w.id in wanted:
                x, n = fwd([p.location.lon for p in w.nodes], [p.location.lat for p in w.nodes])
                ways[w.id] = shapely.Polygon(np.column_stack([x, n]))
    Ways().apply_file(os.path.join(geo_dir, 'osm', 'region.osm.pbf'), locations=True)
    return {r[0]: (r[1], g) for r, g in zip(rows, shapes)}, ways

def by_way(spec, rows, ways):
    """The only building of the map that covers the OpenStreetMap way of a model, or stop."""
    if spec['way'] not in ways: _stop(spec, f'the way {spec["way"]} is not in the OpenStreetMap extract')
    return _matcher(spec, rows)(ways[spec['way']], f'the way {spec["way"]}')

def stand(spec, rows, ways):
    """The building of the map for a grandstand; its pitch must be in the extract too."""
    if spec['pitchWay'] not in ways: _stop(spec, f'the way {spec["pitchWay"]} is not in the OpenStreetMap extract')
    return by_way(spec, rows, ways)

def detection(spec, rows, i):
    """The outline of a detection of the map, or stop."""
    if i not in rows: _stop(spec, f'the detection {i} is not in the Overture data. Check it again.')
    return rows[i][1]

def find(spec, rows, ways):
    """The two detections, the rear block and the tower, each found by its identifier and only once."""
    detections = [detection(spec, rows, i) for i in spec['detections']]
    match = _matcher(spec, rows)
    def one(way):
        if way not in ways: _stop(spec, f'the way {way} is not in the OpenStreetMap extract')
        return match(ways[way], f'the way {way}')
    return detections, one(spec['backWay']), one(spec['towerWay'])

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

def width(part, shape):
    """Metres of a part of the front along the street."""
    p = np.asarray(part.exterior.coords)[:-1]
    front = p[np.abs(p @ shape['v'] - shape['nw'] @ shape['v']) < 0.01]
    return float(np.ptp(front @ shape['u']))

def depth(part, shape):
    return float(np.ptp(np.asarray(part.exterior.coords) @ shape['v']))

def blockers(out, outline, rows, replaced, own={}):
    """What an outline must not overlap, for clear_of: drawn streets and sidewalks, the shapes of own and every building
    that the model does not replace."""
    others = [g for _, g in rows.values() if g.area >= 12 and g.distance(outline) < 1 and not any(g is r for r in replaced)]
    return {'a street or sidewalk': pitches._paved(out, outline), **own, 'another building': others}

def ground_blockers(out, outline, rows, layers):
    """Like blockers, for an outline set on open ground, which replaces no building: also everything where the map bars an
    estimated tree (water, ways, lawns and more)."""
    return {**blockers(out, outline, rows, []), 'ground the map already uses': green.blockers(layers, [], [])}

def obstacles(geo_dir, out, spec, shape, rows, ways):
    """What the outline of the hall must not overlap: besides the above, the tower."""
    _, back, tower = find(spec, rows, ways)
    replaced = [rows[i][1] for i in spec['detections']] + [back, tower]
    return blockers(out, shape['whole'], rows, replaced, {'the tower': [tower]})

def check(shape, spec, hit):
    """Stop the bake when a measure or a distance of the outline is not the expected one."""
    front, expected = float(np.linalg.norm(shape['ne'] - shape['nw'])), spec['front']
    if abs(front - expected['expected']) > expected['tolerance']:
        _stop(spec, f'the front measures {front:.1f} m, not {expected["expected"]} m')
    if depth(shape['west'], shape) <= width(shape['west'], shape): _stop(spec, 'the corner tower is not deeper than wide')
    clear_of(spec, shape['whole'], hit)

def clear_of(spec, outline, hit):
    """Stop the bake when the outline overlaps one of the shapes of hit, {what: [shape, ...]}."""
    for what, shapes in hit.items():
        if any(outline.intersection(g).area > 0.05 for g in shapes): _stop(spec, f'the outline overlaps {what}')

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

def _level(planes):
    """A function that gives the height of a roof at a point: the lowest of its planes."""
    return lambda p: min(c + gx * p[0] + gn * p[1] for c, gx, gn in planes)

def _edges(poly):
    ring = np.asarray(orient(poly).exterior.coords)
    return list(zip(ring[:-1], ring[1:]))

def _walls(edges, z0, heights, corners=(), end=0.001, near=0.01, least=0.01):
    """Upright faces along edges [(p, q)], from z0 up to heights(point), split at the corners of the roof above: those
    within near metres of an edge and further than end (a fraction of it) from its ends. Pieces lower than least are
    left out."""
    verts, tris = [], []
    for p, q in edges:
        d = q - p
        on = {0.0, 1.0}
        for c in corners:
            s = float((c - p) @ d / (d @ d))
            if end < s < 1 - end and np.linalg.norm(p + d * s - c) < near: on.add(s)
        on = sorted(on)
        for s0, s1 in zip(on[:-1], on[1:]):
            a, b, i = p + d * s0, p + d * s1, len(verts)
            za, zb = heights(a), heights(b)
            if max(za, zb) - z0 < least: continue
            verts += [(*a, z0), (*b, z0), (*b, zb), (*a, za)]
            tris += [(i, i + 1, i + 2), (i, i + 2, i + 3)]
    return np.array(verts, float), np.array(tris)

def _hips(poly, z, slope):
    """The planes of a hipped roof: from every side of a convex outline, at height z, rising inwards."""
    return [_plane(p, z, np.array((p[1] - q[1], q[0] - p[0])) / np.linalg.norm(q - p), slope) for p, q in _edges(poly)]

def solid(poly, planes, z0):
    """Walls from z0 up to a roof that is, at each point, the lowest of the planes. Faces look outwards."""
    poly = orient(poly)
    height = _level(planes)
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
    # sin descartar ningún tramo y con un margen más fino que el de _walls: los tres primeros modelos se aprobaron así
    walls, sides = _walls(_edges(poly), z0, height, corners, end=0, near=1e-5, least=-math.inf)
    tris += list(sides + len(verts))
    verts += list(walls)
    return np.array(verts, float), np.array(tris)

def _prism(back, front, hubs=()):
    """A closed prism between two rings of the same size, faces outwards. With hubs, one point inside each cap, the caps
    are cut from it: the tile rounds every corner to 1/16 m, and thin triangles then show wedges of different tones."""
    if not hubs: return _loft([back, front])
    k = len(back)
    v = np.array([*back, *front, *hubs], float)
    t = []
    for i in range(k):
        j = (i + 1) % k
        t += [(i, j, k + j), (i, k + j, k + i), (2 * k, j, i), (2 * k + 1, k + i, k + j)]
    return _outward(v, np.array(t))

def _outward(v, t):
    """A closed mesh with its faces turned outwards."""
    a = v[t] - v[0]
    if np.einsum('ij,ij->i', a[:, 0], np.cross(a[:, 1], a[:, 2])).sum() < 0: t = t[:, ::-1]
    return v, t

def _loft(rings):
    """A closed mesh through rings of the same size, capped at both ends."""
    n, k = len(rings), len(rings[0])
    v = np.concatenate(rings).astype(float)
    t = []
    for r in range(n - 1):
        for i in range(k):
            a, b = r * k + i, r * k + (i + 1) % k
            t += [(a, b, b + k), (a, b + k, a + k)]
    last = (n - 1) * k
    for i in range(1, k - 1): t += [(0, i + 1, i), (last, last + i, last + i + 1)]
    return _outward(v, np.array(t))

def _limb(stations, section):
    """A tube through stations [s, w, z, half height, half width] in the frame of the animal, each ring square to the
    path as seen from its side."""
    at = np.asarray(stations, float)
    rings = []
    for i, (s, w, z, high, wide) in enumerate(at):
        d = at[min(i + 1, len(at) - 1)] - at[max(i - 1, 0)]
        along = np.array((d[0], d[2])) / math.hypot(d[0], d[2])
        up = np.array((-along[1], along[0]))
        rings.append(np.array([(s + up[0] * v * high, w + u * wide, z + up[1] * v * high) for u, v in section]))
    return _loft(rings)

def _leg(h, side, femur_angle, shin_angle):
    """A leg and its foot. side: 1 left, -1 right. Both legs have the same bones: the angles, in degrees from hanging
    straight down, put one ahead; the metatarsus takes the angle that leaves the ball of the foot on the ground."""
    s, w, z = h['hip']
    femur, shin, metatarsus = h['bones']
    hip = np.array((s, z))
    swing = lambda length, degrees: length * np.array((math.sin(math.radians(degrees)), -math.cos(math.radians(degrees))))
    knee = hip + swing(femur, femur_angle)
    ankle = knee + swing(shin, -shin_angle)
    ground = 1.8 * h['foot'][0][1]  # la pata termina dentro del pie, sin asomar por debajo
    ball = ankle + swing(metatarsus, math.degrees(math.acos((ankle[1] - ground) / metatarsus)))
    joints = [hip, (hip + knee) / 2, knee, (knee + ankle) / 2, ankle, ball]
    leg = _limb([(p[0], side * w, p[1], *size) for p, size in zip(joints, h['leg'])], SQUARE)
    foot = _limb([(ball[0] + ds, side * w, up, high, wide) for ds, up, high, wide in h['foot']], SQUARE)
    return leg, foot

def dinosaur_parts(spec):
    """The meshes of the sculpture, by name, in the frame of the animal: s towards its head, w to its left and z up from
    the soles of its feet. An own, simplified design after the anatomy of a Carnotaurus."""
    h = {key: e['value'] for key, e in spec['values'].items()}
    length, width, height, sag = h['base']
    bottom = -height - 4  # como los muros: sigue bajo el suelo, por el desnivel
    rings = []
    for s in np.linspace(-length / 2, length / 2, 7):
        middle = sag / 2 - sag * (2 * s / length) ** 2
        rings.append(np.array([(s, middle + u * width / 2, z) for u, z in ((1, 0), (-1, 0), (-1, bottom), (1, bottom))]))
    parts = {'base': _loft(rings)}
    for name in ('tail', 'trunk', 'neck', 'head'):
        parts[name] = _limb([(s, 0, z, high, wide) for s, z, high, wide in h[name]], HEXAGON)
    parts['jaw'] = _limb([(s, 0, z, high, wide) for s, z, high, wide in h['jaw']], SQUARE)
    for side, label, stride in zip((1, -1), ('Left', 'Right'), h['stride']):
        parts['leg' + label], parts['foot' + label] = _leg(h, side, *stride)
        for name in ('horn', 'arm'):
            parts[name + label] = _limb([(s, side * w, z, high, wide) for s, w, z, high, wide in h[name]], SQUARE)
    return parts

def plan(kind, spec, block, around):
    """Where the front of a model found by name goes, and the outline it is built on. around: what the model is placed by,
    its streets by name, for the Glorieta the ways of its square by identifier and, for a grandstand, its pitch."""
    by_kind = {'capilla': _chapel_plan, 'municipalidad': _hall_plan, 'banco': _bank_plan, 'glorieta': _bandstand_plan,
               'artes': _artes_plan, 'regional': _regional_plan, 'turismo': _tourism_plan, 'catedral': _cathedral_plan, 'grada': _stand_plan,
               'centro': _astro_plan, 'encuentro': _meeting_plan, 'dinosaur': _dinosaur_plan}
    return by_kind[kind](spec, block, around)

def detected(spec, rows):
    """The detections of the map that a model replaces, as {part: outline or [outline, ...]}, only if all are there."""
    return {part: [detection(spec, rows, i) for i in v] if isinstance(v, list) else detection(spec, rows, v)
            for part, v in spec['detections'].items()}

def flat_blocks(blocks):
    return [g for v in blocks.values() for g in (v if isinstance(v, list) else [v])]

def _meeting_plan(spec, blocks, around):
    """The Centro de Encuentro: a curved body from the blue block to the pink cylinder, which no source draws. It runs
    flush along the east side of the blue block and, from its south-east corner, bends in one curve."""
    h = {key: e['value'] for key, e in spec['values'].items()}
    blue, half = blocks['blue'], h['bodyWidth'] / 2
    east = [f for f in _faces(blue) if f.out[0] > 0.7]
    if not east: _stop(spec, 'no side of the blue block looks east')
    side = max(east, key=lambda f: f.length)
    south, north = sorted((side.at(0, 0), side.at(side.length, 0)), key=lambda c: c[1])
    down = (south - north) / np.linalg.norm(south - north)
    left = lambda t: np.column_stack([-t[:, 1], t[:, 0]]) / np.linalg.norm(t, axis=1)[:, None]  # hacia el este
    corner = south + left(down[None])[0] * half

    # una curva de Bézier: sale de la esquina sin quiebre y gira de a poco, cada vez más, hasta el cilindro rosa
    ring = np.asarray(blocks['pink'].exterior.coords)
    end = ring[ring[:, 0].argmax()]
    bearing = math.radians(h['curveEnd'])
    reach = float(np.linalg.norm(end - corner))
    first, last = h['curveHandles']
    c = [corner, corner + down * reach * first, end - np.array((math.sin(bearing), math.cos(bearing))) * reach * last, end]
    t = np.linspace(0, 1, 25)[:, None]
    curve = (1 - t) ** 3 * c[0] + 3 * (1 - t) ** 2 * t * c[1] + 3 * (1 - t) * t ** 2 * c[2] + t ** 3 * c[3]
    slope = 3 * (1 - t) ** 2 * (c[1] - c[0]) + 6 * (1 - t) * t * (c[2] - c[1]) + 3 * t ** 2 * (c[3] - c[2])
    start = corner - down * h['straight']
    lead = np.linspace(start, corner, 9)[:-1]
    axis = np.vstack([lead, curve])
    heading = np.vstack([np.tile(down, (len(lead), 1)), slope])
    heading = heading / np.linalg.norm(heading, axis=1)[:, None]
    across = left(heading)
    west = axis - across * half
    body = shapely.Polygon([*(axis + across * half), *west[::-1]])
    walked = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(axis, axis=0), axis=1))])
    fraction = walked / walked[-1]
    north_crown, south_crown = h['bodyHeights']
    crowns = north_crown - (north_crown - south_crown) * np.clip((fraction - 0.4) / 0.6, 0, 1)

    # el tramo verde: cada detección, estirada hasta la cara oeste del cuerpo curvo
    face = shapely.LineString(west)
    hulls = [shapely.MultiPoint([*g.exterior.coords, *(face.interpolate(face.project(shapely.Point(p))) for p in g.exterior.coords)]).convex_hull
             for g in blocks['green']]
    green = [g for g in shapely.get_parts(shapely.union_all(hulls).difference(body).difference(blue)) if g.area > 1]

    pink = blocks['pink'].centroid.buffer(math.sqrt(blocks['pink'].area / math.pi), 8)
    cylinder_diameter, ring_diameter = h['greenCylinder'][1], h['ring'][0]
    cylinder = blocks['greenCylinder'].centroid.buffer(cylinder_diameter / 2, 6)
    k = int(np.argmin(np.abs(fraction - h['ringAlong'])))
    # 10 cm dentro del cuerpo: así se tocan aunque el círculo sea un polígono
    ring_shape = shapely.Point(axis[k] + across[k] * (half + ring_diameter / 2 - 0.1)).buffer(ring_diameter / 2, 6)
    ahead, side, thick = heading[-1], across[-1] * (half + 0.5), h['southWall'][1]
    wall = shapely.Polygon([end + side - ahead * 0.1, end + side + ahead * thick, end - side + ahead * thick,
                            end - side - ahead * 0.1]).difference(pink)

    parts = {'blue': blue, 'body': body, 'green': green, 'pink': pink, 'greenCylinder': cylinder, 'ring': ring_shape, 'southWall': wall}
    solids = [(blue, h['blueHeight']), (body, north_crown), *[(g, h['greenHeight']) for g in green], (pink, h['pinkHeight']),
              (cylinder, h['greenCylinder'][0]), (ring_shape, h['ring'][1]), (wall, h['southWall'][0])]
    whole = shapely.union_all([g for g, _ in solids])
    return {'kind': 'encuentro', 'whole': whole, 'front': np.asarray(pink.centroid.coords[0]), 'parts': parts, 'solids': solids,
            'axis': axis, 'across': across, 'crowns': crowns}

def _street(spec, streets, name):
    if name not in streets: _stop(spec, f'the street {name} is not in the OpenStreetMap extract')
    return streets[name]

def _face(a, b, inside):
    """a and b in the order that leaves the outside of the building on the left of a to b."""
    along = b - a
    out = np.array((-along[1], along[0]))
    return (a, b) if out @ ((a + b) / 2 - inside) > 0 else (b, a)

def _dinosaur_plan(spec, block, around):
    """The sculpture stands on the point of models.json, its head towards its bearing. It replaces no block."""
    x, n = fwd([spec['position']['lon']], [spec['position']['lat']])
    centre = np.array((x[0], n[0]))
    bearing = math.radians(spec['frontBearing']['value'])
    ahead = np.array((math.sin(bearing), math.cos(bearing)))
    frame = np.array((ahead, (-ahead[1], ahead[0])))  # hacia la cabeza y hacia la izquierda del animal
    lift = spec['values']['base']['value'][2]

    def place(points):
        """Points of the frame of the animal, as (east, north, height over the foot of the base)."""
        return np.column_stack([centre + points[:, :2] @ frame, points[:, 2] + lift])

    parts = dinosaur_parts(spec)
    seen = lambda name: shapely.MultiPoint(place(parts[name][0])[:, :2]).convex_hull
    base = parts['base'][0]
    top = base[base[:, 2] == 0]  # cada anillo aporta sus dos esquinas de arriba
    ring = np.concatenate([top[0::2], top[1::2][::-1]])
    whole = shapely.union_all([shapely.Polygon(place(ring)[:, :2]), *[seen(name) for name in parts if name != 'base']])
    return {'kind': 'dinosaur', 'whole': whole, 'front': centre, 'parts': parts, 'place': place,
            'clear': (whole, 0.3)}  # ninguna copa la toca

def _chapel_plan(spec, block, streets):
    """The front is the wall on the side of the box around the outline that is nearest to the street."""
    street = _street(spec, streets, spec['street'])
    box = np.asarray(block.minimum_rotated_rectangle.exterior.coords)
    side = min(zip(box[:-1], box[1:]), key=lambda e: street.distance(shapely.Point((e[0] + e[1]) / 2)))
    ring = np.asarray(block.exterior.coords)
    a, b = min(zip(ring[:-1], ring[1:]), key=lambda e: np.linalg.norm((e[0] + e[1]) / 2 - (side[0] + side[1]) / 2))
    a, b = _face(a, b, np.asarray(block.centroid.coords[0]))
    return {'kind': 'capilla', 'whole': block, 'face': (a, b), 'front': (a + b) / 2}

def _hall_plan(spec, block, streets):
    """The corner nearest to both streets is cut: the cut is the front. OpenStreetMap draws the corner square, so the
    cut is an estimate."""
    ring = np.asarray(orient(block).exterior.coords)[:-1]
    both = [_street(spec, streets, n) for n in spec['streets']]
    k = int(np.argmin([sum(street.distance(shapely.Point(p)) for street in both) for p in ring]))
    corner = ring[k]
    u1, u2 = (q - corner for q in (ring[k - 1], ring[(k + 1) % len(ring)]))
    u1, u2 = u1 / np.linalg.norm(u1), u2 / np.linalg.norm(u2)
    leg = spec['values']['cutFace']['value'] / np.linalg.norm(u1 - u2)
    cuts = [corner + u1 * leg, corner + u2 * leg]
    whole = shapely.Polygon([*ring[:k], *cuts, *ring[k + 1:]])
    a, b = _face(*cuts, np.asarray(block.centroid.coords[0]))
    return {'kind': 'municipalidad', 'whole': whole, 'outline': block, 'face': (a, b), 'front': (a + b) / 2}

def _bank_plan(spec, block, streets):
    """The front is the cut corner that OpenStreetMap already draws between the two streets. u runs along 25 de Mayo
    from its far end to the corner and v goes into the block; the bodies under each roof are cut with those."""
    ring = np.asarray(orient(block).exterior.coords)[:-1]
    k = len(ring)
    mayo, fontana = (_street(spec, streets, n) for n in spec['streets'])
    middle = lambda i: shapely.Point((ring[i % k] + ring[(i + 1) % k]) / 2)
    cut = min(range(k), key=lambda i: mayo.distance(middle(i)) + fontana.distance(middle(i)))
    # las dos fachadas, cada una de la ochava hacia su otro extremo
    sides = [(ring[cut], ring[cut - 1]), (ring[(cut + 1) % k], ring[(cut + 2) % k])]
    if mayo.distance(middle(cut - 1)) > mayo.distance(middle(cut + 1)): sides.reverse()
    (corner, start), side = sides
    eu = (corner - start) / np.linalg.norm(corner - start)
    ev = np.array((-eu[1], eu[0]))
    if ev @ (np.asarray(block.centroid.coords[0]) - start) < 0: ev = -ev
    h = {key: e['value'] for key, e in spec['values'].items()}
    rect = lambda u0, u1, v0, v1: shapely.Polygon([start + eu * u + ev * v for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))])
    length, depth = (float(((ring - start) @ e).max()) for e in (eu, ev))
    largest = lambda g: max(shapely.get_parts(g), key=lambda p: p.area)
    main = largest(block.intersection(rect(h['mainFrom'], length + 10, -10, h['mainDepth'])))
    wing = largest(block.intersection(rect(h['wingFrom'], length + 10, -10, depth + 10)))
    corner_body = largest(shapely.union_all([main, wing], grid_size=0.001))
    small = largest(block.intersection(rect(-10, h['smallWidth'], -10, h['smallDepth'])))
    rear = largest(block.difference(shapely.union_all([corner_body, small]).buffer(0.001, join_style='mitre')))
    a, b = _face(ring[cut], ring[(cut + 1) % k], np.asarray(block.centroid.coords[0]))
    return {'kind': 'banco', 'whole': block, 'face': (a, b), 'front': (a + b) / 2, 'start': start, 'eu': eu, 'ev': ev,
            'length': length, 'roofs': [main, wing], 'main': corner_body, 'small': small, 'rear': rear,
            'mayo': (corner, start), 'fontana': side}

def _circle(points, tolerance=0.25):
    """Centre, radius and number of points of the circle most of them lie on: the farthest one is left out until all are
    within tolerance metres."""
    while True:
        a = np.column_stack([2 * points, np.ones(len(points))])
        cx, cn, k = np.linalg.lstsq(a, (points ** 2).sum(axis=1), rcond=None)[0]
        centre, radius = np.array((cx, cn)), math.sqrt(k + cx * cx + cn * cn)
        off = np.abs(np.linalg.norm(points - centre, axis=1) - radius)
        if off.max() <= tolerance or len(points) <= 8: return centre, radius, len(points)
        points = np.delete(points, off.argmax(), axis=0)

def _octagon(centre, radius, bearing):
    """A regular octagon with one side facing the compass bearing. Its first side is that one."""
    first = 90 - bearing - 22.5
    return shapely.Polygon([centre + radius * np.array((math.cos(t), math.sin(t))) for t in np.radians(first + 45 * np.arange(8))])

def _bandstand_plan(spec, block, ways):
    """The Glorieta goes in the middle of the circle that the paths of the square draw, not where OpenStreetMap has its
    block, which is some metres off. Its front is the side of the stairs."""
    for key in ('pathWay', 'plazaWay'):
        if spec[key] not in ways: _stop(spec, f'the way {spec[key]} is not in the OpenStreetMap extract')
    path = np.asarray(ways[spec['pathWay']].exterior.coords)[:-1]
    centre, radius, used = _circle(path)
    if used < len(path) / 2: _stop(spec, 'the paths do not draw a circle')
    off = float(np.linalg.norm(centre - np.asarray(ways[spec['plazaWay']].centroid.coords[0])))
    if off > 1: _stop(spec, f'the centre of the paths is {off:.1f} m from the middle of the square')
    h = {key: e['value'] for key, e in spec['values'].items()}
    bearing = spec['frontBearing']['value']
    reach = max(h['platformRadius'], h['roofRadius'], h['platformRadius'] * math.cos(math.pi / 8) + h['stairs'][1])
    if reach > radius: _stop(spec, f'it reaches {reach:.1f} m, outside the circle of the paths ({radius:.1f} m)')
    towards = np.array((math.sin(math.radians(bearing)), math.cos(math.radians(bearing))))
    return {'kind': 'glorieta', 'whole': _octagon(centre, h['platformRadius'], bearing), 'front': centre, 'centre': centre,
            'bearing': bearing, 'circle': radius,
            # sin copas sobre ella ni sobre la franja de delante de la escalera
            'clear': (shapely.LineString([centre, centre + towards * spec['openFront']]),
                      max(h['platformRadius'], h['roofRadius']))}

def _museum_plan(spec, block):
    """The face of a museum, from left to right as seen from the front, on the line of its most protruding wall, and the
    walls of the outline that look that way, as (from, to, out, ends): metres along the face and out of it, and the two
    corners."""
    bearing = math.radians(spec['frontBearing']['value'])
    out = np.array((math.sin(bearing), math.cos(bearing)))
    right = np.array((-out[1], out[0]))
    ring = np.asarray(orient(block).exterior.coords)
    s, d = ring @ right, ring @ out
    left, edge = s.min(), d.max()
    fronts = []
    for p, q in zip(ring[:-1], ring[1:]):
        side = q - p
        if (side[1] * out[0] - side[0] * out[1]) / np.linalg.norm(side) < 0.9: continue
        p, q = sorted((p, q), key=lambda c: c @ right)
        fronts.append((float(p @ right - left), float(q @ right - left), float((p + q) @ out / 2 - edge), (p, q)))
    if len(fronts) < 3: _stop(spec, f'the outline has {len(fronts)} fronts facing that side, not three or more')
    a = right * left + out * edge
    b = a + right * float(np.ptp(s))
    face = _front(a, b, (a + b) / 2 - out)
    # 'face' va al revés, como en los otros modelos: con el exterior a la izquierda
    return {'whole': block, 'face': (b, a), 'front': (a + b) / 2, 'facade': face,
            'fronts': sorted(fronts, key=lambda f: f[0]),
            'clear': _open(spec, block, face, 0, face.length)}

def _open(spec, block, face, s0, s1):
    """No crowns over the building, nor over the strip from s0 to s1 ahead of its face."""
    return shapely.union_all([block, face.strip(s0, s1, -4, spec['openFront'])]), 0.3

def _setback(spec, block, out):
    """The walls behind a gallery: the outline without its depth on the side that out points to."""
    back = shapely.transform(block, lambda c: c - out * spec['values']['gallery']['value'][0])
    return max(shapely.get_parts(block.intersection(back)), key=lambda g: g.area).simplify(0.05)

def _artes_plan(spec, block, around):
    """The trees are kept off the width of the main gable only, the first one from the left."""
    shape = _museum_plan(spec, block)
    face = shape['facade']
    main = shape['fronts'][0]
    return {**shape, 'kind': 'artes', 'walls': _setback(spec, block, face.out), 'clear': _open(spec, block, face, *main[:2]),
            # delante del cuerpo retirado y del segundo hastial
            'ahead': face.strip(main[1], face.length, -4, 60)}

def _tourism_plan(spec, block, streets):
    """A single front, on the side of its street, with the trees kept off its middle."""
    a, b = _chapel_plan(spec, block, streets)['face']
    face = _front(a, b)
    half = spec['openWidth'] / 2
    return {'kind': 'turismo', 'whole': block, 'face': (a, b), 'front': (a + b) / 2, 'facade': face,
            'fronts': [(0.0, face.length, 0.0, (a, b))], 'walls': _setback(spec, block, face.out),
            'clear': _open(spec, block, face, face.length / 2 - half, face.length / 2 + half),
            'ahead': face.strip(0, face.length, -4, 60)}

def _regional_plan(spec, block, around):
    """The most protruding front is the porch: it is left open, back to the wall on its left."""
    shape = _museum_plan(spec, block)
    fronts = shape['fronts']
    k = max(range(len(fronts)), key=lambda i: fronts[i][2])
    if not 0 < k < len(fronts) - 1: _stop(spec, 'the porch does not stand between two of the fronts')
    (s0, s1), wall = fronts[k][:2], fronts[k - 1][2]
    walls = max(shapely.get_parts(block.difference(shape['facade'].strip(s0, s1, wall, 1))), key=lambda g: g.area)
    return {**shape, 'kind': 'regional', 'walls': walls.simplify(0.05), 'porch': k}

def _cathedral_plan(spec, block, around):
    """The cathedral is the west wing of a block with a courtyard: its front and west side are sides of the outline, its
    east side is the west edge of the courtyard, and two straight cuts, both estimates, close it at each end."""
    if len(block.interiors) != 1: _stop(spec, 'the block does not have one courtyard')
    ring = np.asarray(orient(block).exterior.coords)[:-1]
    n = len(ring)
    k = int(ring[:, 0].argmin())  # la esquina oeste del frente
    step = max((-1, 1), key=lambda d: np.linalg.norm(ring[(k + d) % n] - ring[k]))
    west, front, south, beyond = (ring[(k + i * step) % n] for i in (0, -1, 1, 2))
    for what, end, rule in (('front', front, spec['front']), ('west side', south, spec['side'])):
        length = float(np.linalg.norm(end - west))
        if abs(length - rule['expected']) > rule['tolerance']:
            _stop(spec, f'the {what} measures {length:.1f} m, not {rule["expected"]} m')

    cross = lambda u, v: u[0] * v[1] - u[1] * v[0]
    into = (south - west) / np.linalg.norm(south - west)
    # el borde oeste del patio: de los que corren como el costado oeste, el más cercano a él
    yard = [e for e in _edges(shapely.Polygon(block.interiors[0]))
            if abs((e[1] - e[0]) @ into) > 0.9 * np.linalg.norm(e[1] - e[0])]
    if not yard: _stop(spec, 'no side of the courtyard runs along the west side')
    near, far = sorted(min(yard, key=lambda e: abs(cross(into, (e[0] + e[1]) / 2 - west))), key=lambda p: p @ into)
    corner = near + (far - near) * cross(south - near, beyond - south) / cross(far - near, beyond - south)
    wing = shapely.Polygon([front, west, south, corner, far, near])
    if not wing.is_valid or not block.buffer(0.05).covers(wing): _stop(spec, 'the cuts do not close a wing of the block')
    rest = max(shapely.get_parts(block.difference(wing)), key=lambda g: g.area)
    if rest.interiors: _stop(spec, 'the wing does not reach the courtyard')

    inside = np.asarray(wing.centroid.coords[0])
    face = _front(west, front, inside)
    # a metros del frente desde su esquina oeste y hacia el fondo, siguiendo el costado oeste
    spot = lambda s, d: face.at(s, 0) + into * d
    h = {key: e['value'] for key, e in spec['values'].items()}
    side, width = h['tower'], face.length
    tower = shapely.Polygon([spot(width - side, 0), spot(width, 0), spot(width, side), spot(width - side, side)])
    if not wing.buffer(0.05).covers(tower): _stop(spec, 'the tower does not fit in the wing')
    return {'kind': 'catedral', 'whole': wing, 'rest': rest, 'face': (west, front), 'front': (west + front) / 2,
            'facade': face, 'spot': spot, 'into': into, 'tower': tower}

def _stand_plan(spec, block, pitch):
    """A grandstand: a runs along it and w away from its pitch, both in metres from its centre. w0 is its front: the
    first line that crosses at least half of it, so that a cabin sticking out does not count."""
    centre = np.asarray(block.centroid.coords[0])
    toward = np.asarray(shapely.shortest_line(block.centroid, pitch).coords[1]) - centre
    box = np.asarray(block.minimum_rotated_rectangle.exterior.coords)
    sides = [np.array((b[1] - a[1], a[0] - b[0])) / np.linalg.norm(b - a) for a, b in zip(box[:-1], box[1:])]
    into = -max([*sides, *(-s for s in sides)], key=lambda s: float(s @ toward))
    u = np.array((into[1], -into[0]))
    at = lambda a, w: centre + u * a + into * w
    strip = lambda a0, a1, w0, w1: shapely.Polygon([at(a0, w0), at(a1, w0), at(a1, w1), at(a0, w1)])
    ring = np.asarray(block.exterior.coords) - centre
    a0, a1, back = float((ring @ u).min()), float((ring @ u).max()), float((ring @ into).max())
    w0 = next(w for w in sorted(ring @ into)
              if block.intersection(shapely.LineString([at(a0 - 1, w + 0.05), at(a1 + 1, w + 0.05)])).length >= (a1 - a0) / 2)
    return {'kind': 'grada', 'whole': block, 'front': at((a0 + a1) / 2, w0), 'at': at, 'strip': strip, 'into': into,
            'along': u, 'a': (a0, a1), 'w': (float(w0), back)}

def _stand(pieces, shape, h):
    """White steps that rise away from the pitch. Under a roof of red and white stripes on columns or, without one, with
    a red band along the top, tilted so that the engine takes it for a roof and it shows from the pitch too."""
    base, low, add, flat = pieces.base, pieces.low, pieces.add, pieces.flat
    at, strip, into, whole = shape['at'], shape['strip'], shape['into'], shape['whole']
    (a0, a1), (w0, back) = shape['a'], shape['w']
    roofed = 'roofBack' in h
    band = 0 if roofed else h['stripe'] * math.sin(math.pi / 4)
    steps, seats = h['steps'], h['height'] - band
    tread = (back - w0) / steps
    for k in range(steps):
        cut = strip(a0 - 1, a1 + 1, w0 + k * tread if k else w0 - 50, w0 + (k + 1) * tread if k < steps - 1 else back + 1)
        top = seats * (k + 1) / steps
        for part in shapely.get_parts(whole.intersection(cut)):
            if part.geom_type == 'Polygon' and part.area > 0.01: add(solid(part, flat(top), low), WALL, top, WHITE)

    if not roofed:
        centre = at(0, 0)
        for p, q in _edges(whole):
            out = np.array((q[1] - p[1], p[0] - q[0])) / np.linalg.norm(q - p)
            if out @ into < 0.7 or ((p + q) / 2 - centre) @ into < (w0 + back) / 2: continue
            foot, peak, heel = ([(*(e - out * d), base + z) for e in (p, q)] for d, z in ((band, seats), (0, h['height']), (0, seats)))
            v = np.array([*foot, *peak, *heel], float)
            add((v, np.array([(0, 1, 3), (0, 3, 2)])), WALL, h['height'], RED)
            add((v, np.array([(4, 5, 3), (4, 3, 2), (0, 2, 4), (1, 5, 3)])), WALL, h['height'], WHITE)
        return

    height = lambda p: base + h['roofFront'] + (h['roofBack'] - h['roofFront']) * ((p - at(0, 0)) @ into - w0) / (back - w0)
    area = whole.intersection(strip(a0 - 1, a1 + 1, w0, back + 1)).convex_hull
    wide = (a1 - a0) / h['stripes']
    for k in range(h['stripes']):
        part = area.intersection(strip(a0 + k * wide if k else a0 - 1, a0 + (k + 1) * wide if k < h['stripes'] - 1 else a1 + 1, w0 - 1, back + 2))
        ring = np.asarray(orient(part).exterior.coords)[:-1]
        add(_prism([(*p, height(p) - 0.2) for p in ring], [(*p, height(p)) for p in ring]), WALL, h['roofBack'], WHITE if k % 2 else RED)
    inner, half = area.buffer(-0.35), h['column'] / 2
    for k in range(h['stripes'] + 1):
        for w in (w0 + 0.4, back - 0.4):
            spot = np.asarray(shapely.shortest_line(shapely.Point(at(a0 + k * wide, w)), inner).coords[1])
            square = [spot + np.array(s) * half for s in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            z = float(height(spot)) - 0.15
            add(_prism([(*p, base) for p in square], [(*p, z) for p in square]), WALL, z - base, WHITE)

def _astro_plan(spec, block, around):
    """The Centro Astronómico: its front is the longest side of the outline that looks towards frontBearing, the side away
    from the lake. s runs along it, to the right of who looks at it, and d out of it, both from the middle of the outline."""
    bearing = math.radians(spec['frontBearing']['value'])
    towards = np.array((math.sin(bearing), math.cos(bearing)))
    sides = [(q - p, np.array((q[1] - p[1], p[0] - q[0])) / np.linalg.norm(q - p)) for p, q in _edges(block)]
    facing = [(along, out) for along, out in sides if out @ towards > math.cos(math.pi / 4)]
    if not facing: _stop(spec, 'no side of the outline looks towards the front')
    out = max(facing, key=lambda side: np.linalg.norm(side[0]))[1]
    centre = np.asarray(block.centroid.coords[0])
    face = _front(centre, centre + np.array((-out[1], out[0])), centre - out)
    peak = float(((np.asarray(block.exterior.coords) - centre) @ face.out).max())
    half, outer = spec['values']['curve']['value'][0], spec['values']['wing']['value']
    ring = [(float((p - centre) @ face.along), float((p - centre) @ face.out)) for p, _ in _edges(block)]
    walls = {side: _wall(spec, ring, side * (half + outer) / 2) for side in (-1, 1)}
    return {'kind': 'centro', 'whole': block, 'front': face.at(0, peak), 'facade': face, 'peak': peak, 'walls': walls}

def _wall(spec, ring, s):
    """The side of the outline furthest out at s, from its (s, d) points, as the line d(s)."""
    lines = [(s0, d0, (d1 - d0) / (s1 - s0)) for (s0, d0), (s1, d1) in zip(ring, ring[1:] + ring[:1]) if min(s0, s1) <= s <= max(s0, s1) and s0 != s1]
    if not lines: _stop(spec, 'the outline has no wall behind one of the wings')
    s0, d0, slope = max(lines, key=lambda line: line[1] + line[2] * (s - line[0]))
    return lambda at: d0 + slope * (at - s0)

def _block(pieces, poly, z0, z1, walls=(WALL, WHITE), roof=(GREY, 0)):
    """Walls from z0 to z1 and a flat roof, each as (style, tint): white and light grey unless told."""
    verts, tris = solid(poly, pieces.flat(z1), pieces.base + z0)
    normals = _normals(verts, tris)
    top = np.abs(normals[:, 2]) > 0.7 * np.linalg.norm(normals, axis=1)
    for mask, (style, tint) in ((~top, walls), (top, roof)):
        pieces.add(_take(verts, tris, mask), style, z1, tint)

def _normals(verts, tris):
    """The normal of each triangle, not made unit."""
    return np.cross(verts[tris[:, 1]] - verts[tris[:, 0]], verts[tris[:, 2]] - verts[tris[:, 0]])

def _take(verts, tris, mask):
    """The mesh of the triangles under mask, with only their vertices."""
    used, index = np.unique(tris[mask], return_inverse=True)
    return verts[used], index.reshape(-1, 3)

def _astro(pieces, shape, h):
    """A curved white front with two bands of dark windows over a glazed entrance, a wing with brick pilasters at each
    side, the silver dome to the right and a low drum on the other side. What the photo does not show stays plain."""
    base, add, slab = pieces.base, pieces.add, pieces.slab
    face, peak, roof = shape['facade'], shape['peak'], h['roof']
    at = face.at

    half, sag = h['curve']
    radius = (half ** 2 + sag ** 2) / (2 * sag)
    door, door_top = h['door']
    reach, depth, under, over = h['canopy']
    breaks = [-half, -reach, -door, -door / 2, 0, door / 2, door, reach, half]
    def arc(s, out=0.0):
        """A point of the curve at s, moved out metres along its radius."""
        turn = math.asin(s / radius)
        return at((radius + out) * math.sin(turn), peak - radius + (radius + out) * math.cos(turn))
    curve = [arc(s) for s in breaks]
    beyond = shapely.Polygon([*curve, at(half, peak + 50), at(-half, peak + 50)])
    body = max(shapely.get_parts(shape['whole'].difference(beyond)), key=lambda g: g.area)
    _block(pieces, body, -4, roof)

    def along(limit, out0, out1, z0, z1, style, tint, far=True):
        """A strip that follows the curve, from out0 to out1 metres out of it, between -limit and limit."""
        for s0, s1 in zip(breaks[:-1], breaks[1:]):
            if max(abs(s0), abs(s1)) > limit: continue
            slab(shapely.Polygon([arc(s0, out0), arc(s1, out0), arc(s1, out1), arc(s0, out1)]), z0, z1, style, tint, far)
    def post(s, out, side, z0, z1, far=False):
        p = arc(s, out)
        slab(shapely.box(*(p - side / 2), *(p + side / 2)), z0, z1, WALL, WHITE, far)

    for z0, z1 in h['bands']:
        along(half, -0.05, 0.15, z0, z1, BRICK, GLASS)
        for s in breaks[1:-1]: post(s, 0.15, 0.18, z0, z1)
    along(half, -0.05, *h['ledge'], WALL, WHITE)
    along(door, -0.05, 0.15, 0, door_top, BRICK, GLASS)
    for s in breaks[2:-2]: post(s, 0.15, 0.15, 0, door_top)
    along(reach, -0.1, depth, under, over, WALL, WHITE)
    for s in (-reach + 0.5, reach - 0.5): post(s, depth - 0.2, 0.3, -4, under)

    outer = h['wing']
    inner_wide, outer_wide, proud = h['pilasters']
    for side in (-1, 1):
        wall = shape['walls'][side]
        def strip(s0, s1, d0, d1):
            """From s0 to s1 on this side, and d0 to d1 metres out of its own wall, which is not square to the front."""
            a, b = sorted((side * s0, side * s1))
            return shapely.Polygon([at(a, wall(a) + d0), at(b, wall(b) + d0), at(b, wall(b) + d1), at(a, wall(a) + d1)])
        slab(strip(half, outer - outer_wide, -4, 0.05), -4, roof + 0.15, WALL, WHITE)
        # ladrillo: la pilastra junto a la curva, que avanza más, y la de la punta
        slab(strip(half, half + inner_wide, -4, proud), -4, roof + 0.3, BROWNSTONE)
        slab(strip(outer - outer_wide, outer, -4, 0.35), -4, roof + 0.3, BROWNSTONE)
        s0, s1 = half + inner_wide + 0.3, outer - outer_wide - 0.3
        for z0, z1 in h['wingWindows']:
            slab(strip(s0, s1, 0, 0.2), z0, z1, BRICK, GLASS)
            slab(strip((s0 + s1) / 2 - 0.08, (s0 + s1) / 2 + 0.08, 0, 0.3), z0, z1, WALL, WHITE, far=False)

    def disc(s, d, r):
        return shapely.Polygon([at(s + r * math.cos(t), d + r * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 17)[:-1]])
    s, d, r = h['drum']
    _block(pieces, disc(s, d, r), roof - 0.1, h['drumTop'])

    # la cúpula: media esfera sobre un zócalo bajo
    s, d = h['domeAt']
    r = h['domeDiameter'] / 2
    spring = h['domeTop'] - r
    _block(pieces, disc(s, d, r + 0.25), roof - 0.1, spring)
    rings = [np.asarray(disc(s, d, r * math.cos(t)).exterior.coords)[:-1] for t in np.linspace(0, math.pi / 2, 6)[:-1]]
    verts = [(*p, base + spring + r * math.sin(t)) for ring, t in zip(rings, np.linspace(0, math.pi / 2, 6)) for p in ring]
    verts.append((*at(s, d), base + h['domeTop']))
    n, tip = len(rings[0]), len(verts) - 1
    tris = []
    for k in range(len(rings)):
        for i in range(n):
            a, b = k * n + i, k * n + (i + 1) % n
            tris += [(a, b, b + n), (a, b + n, a + n)] if k < len(rings) - 1 else [(a, b, tip)]
    add((np.array(verts), np.array(tris)), METAL, h['domeTop'], v=h['domeTop'] + 1)

def _sheet(pieces, shape, face, s0, s1, z0, z1, tint):
    """A thin upright piece 4 cm ahead of a face, left out where another volume would bury it. A solid one, not a single
    face: those turn up to a few degrees to fit the tile and, this long, one end would sink into the wall."""
    spots = [shapely.Point(face.at(s, 0.04)) for s in np.linspace(s0, s1, 5)]
    if any(top > z0 + 0.01 and g.distance(p) < 0.01 for g, top in shape['solids'] for p in spots): return
    pieces.slab(face.strip(s0, s1, 0.04, 0.16), z0, z1, WALL, tint, far=False)

def _tube(pieces, poly, width, z0, z1, floor, style, tint):
    """A round wall from z0 to z1, open above: its rim and, down to floor, its inner face."""
    inner = poly.buffer(-width)
    pieces.add(_cap([(poly.difference(inner), pieces.flat(z1))])[0], style, z1, tint)
    for ring, foot in ((poly, z0), (inner, floor)):
        pieces.add(_walls(_edges(ring), pieces.base + foot, lambda p: pieces.base + z1), style, z1, tint)

def _faces(poly):
    """Each side of an outline, as a face that looks out."""
    centre = np.asarray(poly.centroid.coords[0])
    return [_front(p, q, centre) for p, q in _edges(poly)]

def _vault(pieces, shape, h):
    """The curved body: a dark vaulted roof that goes down towards the street, over glazed walls with white posts."""
    base, low, add = pieces.base, pieces.low, pieces.add
    half, rise = h['bodyWidth'] / 2, h['vault']
    radius = (half ** 2 + rise ** 2) / (2 * rise)
    ws = np.linspace(-half, half, 7)
    axis, across, crowns = shape['axis'], shape['across'], shape['crowns']
    roof = np.array([[(*(p + n * w), base + crown - radius + math.sqrt(radius ** 2 - w ** 2)) for w in ws]
                     for p, n, crown in zip(axis, across, crowns)])
    def ribbon(a, b, style, tint, top):
        """Quads between two rows of points."""
        k = len(a)
        tris = [t for i in range(k - 1) for t in ((i, i + 1, k + i + 1), (i, k + i + 1, k + i))]
        add((np.vstack([a, b]), np.array(tris)), style, top, tint)
    for i in range(len(ws) - 1):
        ribbon(roof[:, i], roof[:, i + 1], GREY, ROOF_BLACK, float(crowns.max()))
    foot = lambda row: np.column_stack([row[:, :2], np.full(len(row), low)])
    eave = float(crowns.max() - rise)
    for edge in (roof[:, 0], roof[:, -1], roof[0], roof[-1]):
        ribbon(foot(edge), edge, WALL, GLASS, eave)

    # parantes y borde blanco bajo el alero, sobre las dos caras
    for side in (-1, 1):
        line = axis + across * side * half
        for i, (p, q) in enumerate(zip(line[:-1], line[1:])):
            if np.linalg.norm(q - p) < 0.5: continue
            face = _front(p, q, axis[i])
            top = float(min(crowns[i], crowns[i + 1]) - rise)
            _sheet(pieces, shape, face, 0, face.length, top - 0.35, top, WHITE)
            if i % 2 == 0: _sheet(pieces, shape, face, 0.1, 0.4, 0, top - 0.35, WHITE)

def _meeting(pieces, shape, h):
    """A blue block, a curved body with a green section, a pink cylinder on a stone base, a loose green one, a low cream
    ring and a stone wall at the south end."""
    base, add = pieces.base, pieces.add
    parts = shape['parts']
    _block(pieces, parts['blue'], -4, h['blueHeight'], (WALL, BLUE), (GREY, WHITE))
    _vault(pieces, shape, h)

    for g in parts['green']:
        _block(pieces, g, -4, h['greenHeight'], (WALL, GREEN))
        for face in _faces(g):
            if face.out[0] > 0: continue  # solo hacia afuera, al oeste
            for s in np.arange(0.5, face.length - 1.6, 2.4):
                for z0, z1 in h['greenWindows']:
                    _sheet(pieces, shape, face, s, s + 1.6, z0, z1, GLASS)

    pink, stone, floor, top = parts['pink'], h['pinkBase'], h['pinkRoof'], h['pinkHeight']
    plinth = pink.buffer(0.15)
    first = len(pieces.found)
    add(_walls(_edges(plinth), pieces.low, lambda p: base + stone), BROWNSTONE, stone)
    add(_cap([(plinth.difference(pink), pieces.flat(stone))])[0], BROWNSTONE, stone)
    pieces.painted(WARM_STONE, first)
    _tube(pieces, pink, h['parapet'], stone, top, floor, GREY, PINK)
    add(_cap([(pink.buffer(-h['parapet']), pieces.flat(floor))])[0], GREY, floor, ROOF_BLACK)
    for face in _faces(pink):
        if face.out[1] > -0.2: continue  # las ventanas miran a la calle
        for z0, z1 in h['pinkWindows']:
            _sheet(pieces, shape, face, face.length / 2 - 0.4, face.length / 2 + 0.4, z0, z1, GLASS)

    _block(pieces, parts['greenCylinder'], -4, h['greenCylinder'][0], (WALL, GREEN), (GREY, WHITE))

    ring, height = parts['ring'], h['ring'][1]
    inside = height - 0.6
    first = len(pieces.found)
    _tube(pieces, ring, 0.4, -4, height, inside, STONE, 0)
    pieces.painted(LIGHT_CREAM, first)
    add(_cap([(ring.buffer(-0.4), pieces.flat(inside))])[0], GREY, inside, WHITE)
    for face in _faces(ring)[::2]:
        _sheet(pieces, shape, face, face.length / 2 - 0.35, face.length / 2 + 0.35, *h['ringSlots'], GLASS)

    first = len(pieces.found)
    for g in shapely.get_parts(parts['southWall']):
        _block(pieces, g, -4, h['southWall'][0], (BROWNSTONE, 0))
    pieces.painted(WARM_STONE, first)

def _dinosaur(pieces, shape, h):
    """The stone base and, over it, the figure in rust. Horns, jaw and arms are too small to be seen from afar."""
    def put(name, style, tint, far=True):
        verts, tris = shape['parts'][name]
        world = shape['place'](verts) + (0, 0, pieces.base)
        pieces.add((world, tris), style, float(world[:, 2].max() - pieces.base), tint, far=far)

    put('base', BROWNSTONE, 0)
    pieces.painted(WARM_STONE, 0)
    for name in shape['parts']:
        if name != 'base': put(name, WALL, RUST, far=not name.startswith(('jaw', 'horn', 'arm')))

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

    def painted(self, byte, since):
        """Give the pieces added after the first `since` ones a colour byte of their own, not the one of the model."""
        self.found[since:] = [(*piece, byte) for piece in self.found[since:]]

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
            normal = _normals(verts, tris)
            steep = np.abs(normal[:, 2]) < 0.3 * np.linalg.norm(normal, axis=1)
            flat = normal[:, :2] / np.maximum(np.linalg.norm(normal[:, :2], axis=1), 1e-9)[:, None]
            return verts, tris, steep, steep & windowed(flat)

        verts, tris, steep, side = split(solid(poly, planes, self.low))
        if (steep & ~side).any(): self.add(_take(verts, tris, steep & ~side), style, eave)
        self.add(_take(verts, tris, ~steep), roof, ridge)
        lower = split(solid(poly, self.flat(floor), self.low))
        if lower[3].any(): self.add(_take(lower[0], lower[1], lower[3]), style, 4, windows=True)
        upper = split(solid(poly, planes, self.base + floor))
        # v justo bajo el piso siguiente: ni ventanas ni sombra, y casi la misma luz que el borde de abajo
        if upper[3].any(): self.add(_take(upper[0], upper[1], upper[3]), style, round(0.95 * floor), v=0.95 * floor)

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

_Face = namedtuple('_Face', 'at strip along out length')

def _front(a, b, inside=None):
    """A face from a to b: points and strips along it, s metres from a and d metres out of it. Out is on the left of a to
    b; with a point inside the building, it is the side away from that point."""
    length = float(np.linalg.norm(b - a))
    along = (b - a) / length
    out = np.array((-along[1], along[0]))
    if inside is not None and out @ ((a + b) / 2 - inside) < 0: out = -out
    at = lambda s, d: a + along * s + out * d
    strip = lambda a0, a1, d0, d1: shapely.Polygon([at(a0, d0), at(a1, d0), at(a1, d1), at(a0, d1)])
    return _Face(at, strip, along, out, length)

def parts(shape, spec, base):
    """The pieces of a model."""
    h = {k: e['value'] for k, e in spec['values'].items()}
    # el salón queda como se aprobó
    pieces = _Pieces(base, shape['kind'] != 'salon')
    by_kind = {'salon': _salon, 'capilla': _chapel, 'municipalidad': _hall, 'banco': _bank, 'glorieta': _bandstand,
               'artes': _artes, 'regional': _regional, 'turismo': _tourism, 'catedral': _cathedral, 'grada': _stand,
               'centro': _astro, 'encuentro': _meeting, 'dinosaur': _dinosaur}
    by_kind[shape['kind']](pieces, shape, h)
    return pieces.found

def _slopes(facade, base, along, s, w, eave, apex):
    """The two slopes of a gable w metres wide, centred s metres along the face, whose direction is along."""
    rise = (apex - eave) / (w / 2)
    return [_plane(facade.at(s - w / 2, 0), base + eave, along, rise),
            _plane(facade.at(s + w / 2, 0), base + eave, -along, rise)]

def _gable(facade, base, along, s, w, eave, apex, deep, within):
    """The roof of a gable on a face, as (domain, planes): it goes deep metres back and closes there with a slope, so no
    wall is left hanging."""
    back = _plane(facade.at(s, -deep), base + eave, facade.out, (apex - eave) / (w / 2))
    domain = facade.strip(s - w / 2, s + w / 2, 0, -deep)
    return domain.intersection(within), [*_slopes(facade, base, along, s, w, eave, apex), back]

def _over(roofs, least):
    """A function that gives the height of the walls under several roofs: that of the highest one over the point."""
    def top(p):
        point = shapely.Point(p)
        return max([_level(planes)(p) for domain, planes in roofs if domain.distance(point) < 0.005] or [least])
    return top

def _extrude(pieces, facade, profile, d0, d1, style, top, tint=0, far=True):
    """A flat shape of (s, z) points on a face, given the thickness from d0 to d1 metres out of it."""
    pieces.add(_prism([(*facade.at(s, d0), pieces.base + z) for s, z in profile],
                      [(*facade.at(s, d1), pieces.base + z) for s, z in profile]), style, top, tint, far=far)

def _verge(pieces, facade, ends, peak, eave, apex, below, above, proud, style, tint=WHITE):
    """The white edge of a gable: a band along each slope, from its end up to the peak, reaching proud metres out of
    the face, from below metres under the line of the roof to above metres over it."""
    for end in ends:
        profile = [(end, eave - below), (peak, apex - below), (peak, apex + above), (end, eave + above)]
        _extrude(pieces, facade, profile, -0.05, proud, style, apex, tint, far=False)

def _stairs(pieces, facade, mid, width, start, end, floor, steps):
    """Steps down from a floor, from start to end metres out of the face."""
    tread = (end - start) / steps
    for k in range(steps):
        pieces.slab(facade.strip(mid - width / 2, mid + width / 2, start + k * tread, start + (k + 1) * tread),
                    -4, floor * (steps - k) / (steps + 1), PLAIN, far=False)

def _salon(pieces, shape, h):
    base, low, add, flat = pieces.base, pieces.low, pieces.add, pieces.flat
    at, strip, along, _, length = _front(shape['nw'], shape['ne'])

    tower = h['towerWidth']
    centre = length - 2 * tower
    mid = length / 2
    for part, a in ((shape['west'], tower / 2), (shape['east'], length - tower / 2)):
        add(solid(part, flat(h['towerWall']), low), BRICK, h['towerWall'])
        eave = orient(part.buffer(0.2, join_style='mitre'))
        half = width(part, shape) / 2 + 0.2
        hips = _hips(eave, base + h['towerWall'], (h['towerPoint'] - h['towerWall']) / half)
        add(solid(eave, hips, base + h['towerWall'] - 0.15), GREY, h['towerPoint'])
        c = np.asarray(part.centroid.coords[0])
        square = lambda z: [(*(c + np.array(s) * 0.12), base + z) for s in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        add(_prism(square(h['towerPoint'] - 0.3), square(h['mast'])), PLAIN, h['mast'], far=False)

    add(solid(shape['centre'], flat(h['centreWall']), low), BRICK, h['centreWall'])
    pitch = (h['centreRidge'] - h['centreWall']) / (centre / 2)
    gable = [_plane(at(tower, 0), base + h['centreWall'], along, pitch), _plane(at(length - tower, 0), base + h['centreWall'], -along, pitch)]
    inner = shape['centre'].difference(strip(0, length, -0.5, 1))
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

    start, end = shape['facade']
    t = (end - start) / np.linalg.norm(end - start)
    s = np.array((-t[1], t[0]))  # desde la fachada oeste hacia adentro
    ring = np.asarray(shape['rear'].exterior.coords)
    wide, long = float(((ring - start) @ s).max()), float(((ring - start) @ t).max())
    slope = (h['rearRidge'] - h['rearEave']) / (wide / 2)
    roof = [_plane(start, base + h['rearEave'], s, slope), _plane(start + s * wide, base + h['rearEave'], -s, slope),
            _plane(start + t * long, base + h['rearEave'], -t, slope)]
    pieces.shell(shape['rear'], roof, BRICK, GREY, h['rearEave'], h['rearRidge'], lambda n: np.ones(len(n), bool))

def _chapel(pieces, shape, h):
    base, add = pieces.base, pieces.add
    a, b = shape['face']
    face = _front(a, b)
    at, _, along, _, length = face
    mid = length / 2
    pitch = (h['ridge'] - h['eave']) / mid
    roof = [_plane(a, base + h['eave'], along, pitch), _plane(b, base + h['eave'], -along, pitch)]
    pieces.shell(shape['whole'], roof, BRICK, GREY, h['eave'], h['ridge'], lambda n: np.zeros(len(n), bool))
    _verge(pieces, face, (0, length), mid, h['eave'], h['ridge'], h['trim'], 0.05, 0.15, PLAIN)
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

def _hall(pieces, shape, h):
    base, add, slab = pieces.base, pieces.add, pieces.slab
    face = _front(*shape['face'])
    at, strip, _, out, length = face
    mid, floor, cornice = length / 2, h['floor'], h['cornice']
    pieces.shell(shape['whole'], pieces.flat(cornice), STONE, STONE, cornice, cornice, lambda n: n @ out < 0.95)

    ring = np.asarray(orient(shape['whole']).exterior.coords)[:-1]
    for distance, z0, z1 in ((0.15, cornice - 0.3, cornice), (-0.35, cornice, h['parapet'])):
        moved = _offset(ring, distance)
        for k in range(len(ring)):
            j = (k + 1) % len(ring)
            slab(shapely.Polygon([ring[k], ring[j], moved[j], moved[k]]), z0, z1, PLAIN, WHITE)
    square = lambda s, d, half: strip(s - half, s + half, d - half, d + half)
    slab(square(mid, -0.2, 0.08), h['parapet'] - 0.3, h['mast'], PLAIN, far=False)

    # lo que avanza delante del corte queda dentro del contorno de OpenStreetMap
    within = lambda poly: poly.intersection(shape['outline'])
    bottom, top, depth = h['gallery']
    slab(within(strip(-length, 2 * length, -0.1, depth + 0.1)), -4, floor, STONE, far=False)
    width, start, end = h['stairs']
    _stairs(pieces, face, mid, width, start, end, floor, 3)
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

def _cap(roofs):
    """The top faces of several roofs that cross each other, as (vertices, triangles): where they overlap only the
    highest one is drawn, so the slopes meet in clean valleys with nothing hidden or doubled. roofs: (domain, planes)."""
    verts, tris, corners = [], [], []
    for i, (domain, planes) in enumerate(roofs):
        for k, plane in enumerate(planes):
            region = domain
            for m, other in enumerate(planes):
                half = _below(np.subtract(plane, other)) if m != k else None
                if half is not None: region = region.intersection(half)
            for j, (other_domain, others) in enumerate(roofs):
                if j == i: continue
                covered = region.intersection(other_domain)
                for other in others:
                    gap = np.subtract(plane, other)
                    half = _below(gap)
                    if half is not None: covered = covered.intersection(half)
                    # planos paralelos: tapa el más alto y, si son el mismo, el primero de la lista
                    elif gap[0] > 1e-9 or (abs(gap[0]) <= 1e-9 and j > i): covered = shapely.Polygon()
                region = region.difference(covered)
            for part in shapely.get_parts(region):
                if part.geom_type != 'Polygon' or part.area < 0.02: continue
                part = orient(part)
                rings = [np.asarray(r.coords)[:-1] for r in (part.exterior, *part.interiors)]
                flat = np.concatenate(rings)
                t = earcut.triangulate_float64(flat, np.cumsum([len(r) for r in rings]).astype('u4')).reshape(-1, 3).astype('i8')
                tris += list(t + len(verts))
                verts += [(x, n, plane[0] + plane[1] * x + plane[2] * n) for x, n in flat]
                corners += list(flat)
    return (np.array(verts, float), np.array(tris)), corners

def _panel(pieces, facade, ring, centre, d, style, tint, top):
    """A single upright face, without sides, so that nothing of it is painted as roof over the glass. It lies on the
    line of tile corners (steps of 1/16 m) closest to the direction of the wall, at most a few degrees off it: so all
    its triangles stay in one plane. Rounded corner by corner, they tilt and show as wedges of different tones."""
    along = facade.at(1, 0) - facade.at(0, 0)
    step = max(((p, q) for p in range(-3, 4) for q in range(-3, 4) if p or q),
               key=lambda v: (round(float(np.dot(v, along)) / math.hypot(*v), 6), -math.hypot(*v)))
    step = np.array(step) / 16
    origin = np.round(facade.at(centre[0], d) * 16) / 16
    on = lambda s: origin + step * round((s - centre[0]) / float(np.linalg.norm(step)))
    verts = np.array([(*on(s), pieces.base + z) for s, z in [*ring, centre]])
    n = len(ring)
    pieces.add((verts, np.array([(n, i, (i + 1) % n) for i in range(n)])), style, top, tint, far=False)

def _window(pieces, facade, s, w, z0, spring):
    """The glass of an arched window of the bank."""
    head = [(s + w / 2 * math.cos(t), spring + w / 2 * math.sin(t)) for t in np.linspace(0, math.pi, 9)]
    _panel(pieces, facade, [(s - w / 2, z0), (s + w / 2, z0), *head], (s, spring), 0.15, WALL, GLASS, spring + w / 2)

def _disc(pieces, facade, s, z, radius, d, tint):
    ring = [(s + radius * math.cos(t), z + radius * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 17)[:-1]]
    _panel(pieces, facade, ring, (s, z), d, WALL, tint, z + radius)

def _bank(pieces, shape, h):
    base, low, add, slab = pieces.base, pieces.low, pieces.add, pieces.slab
    eave, ridge = h['eave'], h['ridge']
    centre = np.asarray(shape['whole'].centroid.coords[0])

    def beam(facade, s0, s1, d0, d1, z0, z1):
        slab(facade.strip(s0, s1, d0, d1), z0, z1, WALL, WHITE, far=False)

    face = _front(*shape['face'], centre)
    mayo, fontana = _front(*shape['mayo'], centre), _front(*shape['fontana'], centre)

    # los techos: A, dos cuerpos a cuatro aguas que se cruzan, más los frontones; B, uno chico aparte
    slope = (ridge - eave) / (h['mainDepth'] / 2)
    roofs = [(part, _hips(part, base + eave, slope)) for part in shape['roofs']]
    entrance = h['entranceGable']
    gables = [(face, face.length / 2 + entrance[0], entrance[1], entrance[2])]
    gables += [(mayo, *g) for g in h['mayoGables']] + [(fontana, *g) for g in h['fontanaGables']]
    for facade, s, w, apex in gables:
        # no es facade.along: difiere por redondeo, y con ese cambian los triángulos del techo que se aprobó
        along = facade.at(1, 0) - facade.at(0, 0)
        roofs.append(_gable(facade, base, along, s, w, eave, apex, h['gableDepth'], shape['main']))

    mesh, corners = _cap(roofs)
    add(mesh, GREY, ridge, RED)
    top = _over(roofs, base + eave)
    add(_walls(_edges(shape['main']), low, lambda p: base + eave), WALL, eave, WHITE)
    add(_walls(_edges(shape['main']), base + eave, top, corners), WALL, ridge, WHITE)

    rise = (h['smallRidge'] - h['smallEave']) / (min(h['smallWidth'], h['smallDepth']) / 2)
    add(_cap([(shape['small'], _hips(shape['small'], base + h['smallEave'], rise))])[0], GREY, h['smallRidge'], RED)
    add(_walls(_edges(shape['small']), low, lambda p: base + h['smallEave']), WALL, h['smallEave'], WHITE)

    # el fondo: techo plano gris y muros solo sobre el contorno, para no repetir los de A y B
    rear = h['rearHeight']
    add(_cap([(shape['rear'], pieces.flat(rear))])[0], GREY, rear)
    border = shape['whole'].exterior
    outer = [(p, q) for p, q in _edges(shape['rear']) if border.distance(shapely.Point((p + q) / 2)) < 0.05]
    add(_walls(outer, low, lambda p: base + rear), WALL, rear, WHITE)

    # cornisa bajo el alero, sobre las dos calles y la ochava
    for facade, s0, s1 in ((face, 0, face.length), (mayo, 0, mayo.length - h['mainFrom']), (fontana, 0, fontana.length)):
        beam(facade, s0, s1, -0.05, 0.25, eave - 0.35, eave)

    # frontones: borde blanco sobre los dos faldones y una ventana redonda
    for facade, s, w, apex in gables:
        _verge(pieces, facade, (s - w / 2, s + w / 2), s, eave, apex, 0.3, 0.1, 0.3, WALL)
        _disc(pieces, facade, s, eave + 0.4 * (apex - eave), 0.55, 0.15, GLASS)

    # entrada: puerta, vidrio en arco encima y dos columnas con su dintel
    middle = face.length / 2
    width, spring = h['door']
    _panel(pieces, face, [(middle - width / 2, 0), (middle + width / 2, 0), (middle + width / 2, spring), (middle - width / 2, spring)],
          (middle, spring / 2), 0.15, WOOD, 0, spring)
    _window(pieces, face, middle, width, spring + 0.25, spring + 0.6)
    at = face.at
    for c in h['columns']:
        hub = at(middle + c, 0.55)
        shaft = shapely.Polygon([hub + 0.35 * np.array((math.cos(t), math.sin(t))) for t in np.linspace(0, 2 * math.pi, 9)[:-1]])
        slab(shaft, -4, h['columnTop'], PLAIN, far=False)  # más apagadas que el muro, para que se lean
    reach = max(abs(c) for c in h['columns']) + 0.45
    beam(face, middle - reach, middle + reach, -0.05, 0.95, h['columnTop'], eave)

    w, sill, spring = h['window']
    for facade, places in ((mayo, h['mayoWindows']), (fontana, h['fontanaWindows'])):
        for s in places:
            _window(pieces, facade, s, w, sill, spring)
    small = _front(shape['start'], shape['start'] + shape['eu'] * h['smallWidth'], centre)
    w, sill, spring = h['smallWindow']
    for s in h['smallWindows']:
        _window(pieces, small, s, w, sill, spring)

    _tower(pieces, shape, h)

def _square(shape, h, side):
    """A square of the tower, its sides parallel to the two streets."""
    from_fontana, from_mayo = h['towerAt']
    c = shape['start'] + shape['eu'] * (shape['length'] - from_fontana) + shape['ev'] * from_mayo
    u, v = shape['eu'] * side / 2, shape['ev'] * side / 2
    return shapely.Polygon([c - u - v, c + u - v, c + u + v, c - u + v])

def _tower(pieces, shape, h):
    base, add, slab = pieces.base, pieces.add, pieces.slab
    deck, clock_top, belfry_top, top = h['balcony'], h['clockTop'], h['belfryTop'], h['towerTop']
    side, shaft, body, belfry = h['towerSide'], h['towerSide'] - 0.8, h['towerSide'] - 1.2, h['towerSide'] - 2.8
    square = lambda width: _square(shape, h, width)

    def faces(width):
        """The four sides of a square of the tower, each as a face. Out is away from the tower, not from the bank."""
        middle = np.asarray(square(width).centroid.coords[0])
        for p, q in _edges(square(width)):
            yield _front(p, q, middle)

    def roof(width, z0, z1, flat):
        """A hipped cap: from the eave at z0 towards a point at z1, cut at flat."""
        planes = _hips(square(width), base + z0, (z1 - z0) / (width / 2))
        add(_cap([(square(width), [*planes, *pieces.flat(flat)])])[0], GREY, flat, RED)

    slab(square(shaft), h['eave'] - 1, deck, WALL, WHITE)
    for facade in faces(shaft):
        for s in (-0.9, 0.9):
            _window(pieces, facade, facade.length / 2 + s, 0.8, deck - 2.4, deck - 1.2)
    slab(square(side + 1), deck, deck + 0.3, WALL, WHITE)
    # baranda: postes y pasamanos
    for facade in faces(side + 0.9):
        at, length = facade.at, facade.length
        for k in range(4):
            s = length * k / 4
            slab(shapely.Polygon([at(s, -0.08), at(s + 0.16, -0.08), at(s + 0.16, 0.08), at(s, 0.08)]),
                 deck + 0.3, deck + 1.1, WALL, WHITE, far=False)
        slab(shapely.Polygon([at(0, -0.08), at(length, -0.08), at(length, 0.08), at(0, 0.08)]),
             deck + 0.95, deck + 1.1, WALL, WHITE, far=False)
    slab(square(body), deck + 0.3, clock_top, WALL, WHITE)
    radius, height = h['clock']
    for facade in faces(body):
        _disc(pieces, facade, facade.length / 2, height, radius + 0.25, 0.2, GLASS)
        _disc(pieces, facade, facade.length / 2, height, radius, 0.3, WHITE)
    slab(square(body + 0.8), clock_top - 0.3, clock_top, WALL, WHITE)
    roof(body + 0.9, clock_top, clock_top + 1.8, clock_top + 0.9)
    slab(square(belfry), clock_top + 0.9, belfry_top, WALL, WHITE)
    for facade in faces(belfry):
        _window(pieces, facade, facade.length / 2, 0.9, clock_top + 1.3, belfry_top - 0.8)
    roof(belfry + 0.7, belfry_top, top, top)

def _railing(pieces, facade, a0, a1, floor, height, tint=0):
    """A simple railing along a face, from a0 to a1: handrail, lower rail and balusters about a metre apart."""
    for z0, z1 in ((floor + 0.2, floor + 0.32), (floor + height - 0.14, floor + height)):
        pieces.slab(facade.strip(a0, a1, -0.06, 0.06), z0, z1, WALL, tint, far=False)
    count = max(1, round(a1 - a0))
    for i in range(1, count + 1):
        s = a0 + (a1 - a0) * i / (count + 1)
        pieces.slab(facade.strip(s - 0.06, s + 0.06, -0.05, 0.05), floor, floor + height, WALL, tint, far=False)

def _bandstand(pieces, shape, h):
    base, add, slab = pieces.base, pieces.add, pieces.slab
    centre = shape['centre']
    octagon = lambda radius: _octagon(centre, radius, shape['bearing'])
    floor, eave, lantern_base, lantern_eave = h['floor'], h['eave'], h['lanternBase'], h['lanternEave']

    # plataforma, escalera y sus dos pilares
    slab(octagon(h['platformRadius']), -4, floor, PLAIN)
    front = _front(*_edges(octagon(h['platformRadius']))[0], centre)
    middle = front.length / 2
    width, depth = h['stairs']
    _stairs(pieces, front, middle, width, 0, depth, floor, h['steps'])
    for s0 in (middle - width / 2 - 0.35, middle + width / 2):
        slab(front.strip(s0, s0 + 0.35, 0, 0.45), -4, floor + 0.15, PLAIN, far=False)

    # los postes, en los vértices, y la viga que los une
    beam = eave - 0.4
    posts = np.asarray(octagon(h['postRadius']).exterior.coords)[:-1]
    side = h['postSide'] / 2
    for p in posts:
        out = (p - centre) / np.linalg.norm(p - centre)
        across = np.array((-out[1], out[0]))
        slab(shapely.Polygon([p + side * (a * out + b * across) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]),
             floor, beam, WALL)
    ring = np.asarray(orient(octagon(h['postRadius'] + 0.1)).exterior.coords)[:-1]
    inner = _offset(ring, -0.2)
    for k in range(8):
        j = (k + 1) % 8
        slab(shapely.Polygon([ring[k], ring[j], inner[j], inner[k]]), beam, eave, WALL, far=False)

    # baranda simple: pasamanos, travesaño y balaustres; al frente deja libre la escalera
    for k, (p, q) in enumerate(_edges(octagon(h['postRadius']))):
        rail = _front(p, q, centre)
        spans = [(side, rail.length - side)]
        if k == 0:
            spans = [(side, rail.length / 2 - width / 2), (rail.length / 2 + width / 2, rail.length - side)]
        for a0, a1 in spans:
            _railing(pieces, rail, a0, a1, floor, h['railing'])
            if k == 0:  # los dos postes de la entrada
                s = a1 if a0 == side else a0
                slab(rail.strip(s - 0.09, s + 0.09, -0.09, 0.09), floor, floor + h['railing'] + 0.1, WALL, far=False)

    # techo principal, rojo, hasta el pie del cuerpo de arriba, cruzado con el del frontón
    apothem = math.cos(math.pi / 8)
    eaves = octagon(h['roofRadius'])
    slope = (lantern_base - eave) / ((h['roofRadius'] - h['lanternRadius']) * apothem)
    gable = _front(*_edges(eaves)[0], centre)
    half, apex = gable.length / 2, h['gableApex']
    planes = _slopes(gable, base, gable.along, half, gable.length, eave, apex)
    domain = gable.strip(0, gable.length, -((apex - eave) / slope + 0.5), 0)
    mesh, _ = _cap([(eaves, [*_hips(eaves, base + eave, slope), *pieces.flat(lantern_base)]), (domain, planes)])
    add(mesh, WALL, lantern_base, RED)
    add(_walls([(gable.at(0, 0), gable.at(gable.length, 0))], base + eave, _level(planes), [gable.at(half, 0)]), WALL, apex)
    _verge(pieces, gable, (0, gable.length), half, eave, apex, 0.12, 0.08, 0.12, PLAIN)

    # cuerpo superior, claro y más angosto, y la aguja en dos quiebres
    slab(octagon(h['lanternRadius']), lantern_base - 0.1, lantern_eave, WALL)
    low, waist, waist_z = h['spire']
    for r0, z0, r1, z1 in ((low, lantern_eave, waist, waist_z), (waist, waist_z, 0, h['spireTop'])):
        poly = octagon(r0)
        planes = _hips(poly, base + z0, (z1 - z0) / ((r0 - r1) * apothem))
        cut = pieces.flat(z1) if r1 else []  # el primer quiebre se corta; el de arriba termina en punta
        add(_cap([(poly, [*planes, *cut])])[0], WALL, z1, RED)
    mast = shapely.box(*(centre - 0.07), *(centre + 0.07))
    slab(mast, h['spireTop'] - 0.2, h['mast'], PLAIN, WHITE, far=False)

def _under_roofs(pieces, shape, roofs, eave, tint):
    """The roof and the walls of a museum or of the tourism office, smooth: their windows are their own."""
    base, low, add = pieces.base, pieces.low, pieces.add
    mesh, corners = _cap(roofs)
    add(mesh, GREY, float(mesh[0][:, 2].max()) - base, MAROON)
    smooth = 0.95 * FLOORS[STONE][0]  # como en shell: ni ventanas ni sombra
    add(_walls(_edges(shape['walls']), low, _over(roofs, base + eave), corners), STONE, round(smooth), tint, v=smooth)

def _pane(pieces, wall, s, w, z0, spring, d=0.0, rise=0, frame=WHITE, leaf=(WALL, GLASS)):
    """A window or door on a wall d metres out of a face: its frame and, ahead of it, the glass or leaf. Rectangular, or
    with a segmental arch that rises above the spring line."""
    for grow, ahead, style, tint in ((FRAME, 0.12, PLAIN, frame), (0, 0.27, *leaf)):
        half, top = w / 2 + grow, spring + grow
        head = [(s + half, top), (s - half, top)]
        if rise:
            radius = (half ** 2 + rise ** 2) / (2 * rise)
            turn = math.asin(half / radius)
            head = [(s + radius * math.sin(t), top + rise - radius + radius * math.cos(t)) for t in np.linspace(turn, -turn, 9)]
        _panel(pieces, wall, [(s - half, z0 - grow), (s + half, z0 - grow), *head], (s, (z0 + spring) / 2), d + ahead,
               style, tint, top + rise)

def _other_windows(pieces, shape, w, z0, spring, taken, rise=0, frame=WHITE):
    """The same window, evenly spaced, on every wall long enough that taken(facing, s, d) does not rule out: how much it
    faces the front, and where its middle is."""
    face = shape['facade']
    for p, q in _edges(shape['walls']):
        wall = _front(q, p)  # el contorno gira al revés que las agujas: así el exterior queda afuera
        middle = (p + q) / 2 - face.at(0, 0)
        if wall.length < w + 1.2 or taken(wall.out @ face.out, middle @ face.along, middle @ face.out): continue
        count = max(1, int(wall.length // 3.5))
        for k in range(count):
            _pane(pieces, wall, wall.length * (k + 0.5) / count, w, z0, spring, rise=rise, frame=frame)

def _gallery(pieces, shape, h):
    """A low gallery ahead of each front, with a window in every bay between its posts, a door in the middle bay of the
    first front, and windows on the other walls."""
    base, slab = pieces.base, pieces.slab
    face, walls, fronts = shape['facade'], shape['walls'], shape['fronts']
    depth, low, high = h['gallery']
    spacing, side = h['posts']
    w, z0, spring = h['window']
    centre = np.asarray(walls.centroid.coords[0])

    # piso, techo bajo, borde blanco, postes con riostras y baranda
    floor = h['floor']
    for k, (s0, s1, d, ends) in enumerate(fronts):
        slab(face.strip(s0, s1, d - depth, d), -4, floor, PLAIN)
        ring = lambda s: [(*face.at(s, d + out), base + z) for out, z in ((0, low), (-depth, high), (-depth, high + 0.15), (0, low + 0.15))]
        pieces.add(_prism(ring(s0), ring(s1)), WALL, high + 0.15, MAROON)  # casi plano: en otros materiales el motor lo mancha o lo agrisa
        slab(face.strip(s0, s1, d, d + 0.1), low - 0.15, low + 0.15, PLAIN, WHITE)
        rail = _front(face.at(0, d - 0.15), face.at(face.length, d - 0.15), centre)
        wall = _front(*(p - face.out * depth for p in ends), centre)
        bays = math.ceil((s1 - s0 - 0.4) / spacing)
        if k == 0: bays += 1 - bays % 2  # con la puerta al centro, los tramos son impares: si no, cae un poste delante
        posts = np.linspace(s0 + 0.2, s1 - 0.2, bays + 1)
        for s in posts:
            slab(rail.strip(s - side / 2, s + side / 2, -side / 2, side / 2), floor, low, PLAIN, WHITE)
        for bay, (a, b) in enumerate(zip(posts[:-1], posts[1:])):
            door = k == 0 and bay == bays // 2
            if not door: _railing(pieces, rail, a + side / 2, b - side / 2, floor, h['railing'], WHITE)
            for p, way in ((a, 1), (b, -1)):
                brace = [(p, low - 0.6), (p + way * 0.55, low), (p + way * 0.4, low), (p, low - 0.45)]
                _extrude(pieces, rail, brace, -0.05, 0.05, PLAIN, low, WHITE, far=False)
            middle = float((rail.at((a + b) / 2, 0) - wall.at(0, 0)) @ wall.along)
            if not door:
                _pane(pieces, wall, middle, w, z0, spring)
                continue
            width, height = h['door']
            box = [(middle - width / 2, floor), (middle + width / 2, floor), (middle + width / 2, floor + height), (middle - width / 2, floor + height)]
            _panel(pieces, wall, box, (middle, floor + height / 2), 0.12, WOOD, 0, floor + height)

    # sin ventanas detrás de una galería: ni en los frentes ni en los costados que quedan bajo su techo
    under = lambda s, d: any(s0 - 0.2 <= s <= s1 + 0.2 and at - depth <= d <= at for s0, s1, at, _ in fronts)
    _other_windows(pieces, shape, w, z0, spring, lambda facing, s, d: facing > 0.9 or under(s, d))

def _artes(pieces, shape, h):
    base = pieces.base
    face, walls, fronts, eave = shape['facade'], shape['walls'], shape['fronts'], h['eave']
    depth = h['gallery'][0]
    centre = np.asarray(walls.centroid.coords[0])

    # dos alas con hastial al frente y, entre ellas, el cuerpo largo con la cumbrera a lo largo
    wings, roofs = [], []
    for (s0, s1, _, ends), apex in ((fronts[0], h['ridge']), (fronts[-1], h['wingRidge'])):
        # sobre la línea real de la pared: unos centímetros al costado y la punta del hastial queda sin cerrar
        wall = _front(*(p - face.out * depth for p in ends), centre)
        wings.append((wall, apex))
        domain = face.strip(s0, s1, -60, 1).intersection(walls)
        roofs.append((domain, _slopes(wall, base, wall.along, wall.length / 2, wall.length, eave, apex)))
    m0, m1, d, _ = fronts[len(fronts) // 2]
    front = d - depth
    middle = walls.intersection(face.strip(m0 + 0.5, m1 - 0.5, -60, 1))
    back = float(min((np.asarray(p) - face.at(0, 0)) @ face.out for p in middle.exterior.coords))
    slope = (h['longRidge'] - eave) / ((front - back) / 2)
    ends = [(s0 + s1) / 2 for s0, s1, *_ in (fronts[0], fronts[-1])]
    roofs.append((face.strip(*ends, back, front).intersection(walls),
                  [_plane(face.at(0, front), base + eave, -face.out, slope), _plane(face.at(0, back), base + eave, face.out, slope)]))
    _under_roofs(pieces, shape, roofs, eave, 0)
    for wall, apex in wings:
        _verge(pieces, wall, (0, wall.length), wall.length / 2, eave, apex, h['trim'], 0.08, 0.2, PLAIN)

    _gallery(pieces, shape, h)

def _tourism(pieces, shape, h):
    """Like the Museo de Artes Visuales, much smaller: a hipped roof with a gable on the front and a low gallery."""
    base = pieces.base
    face, walls, eave, apex = shape['facade'], shape['walls'], h['eave'], h['gableApex']
    _, short = sorted(np.linalg.norm(np.diff(walls.minimum_rotated_rectangle.exterior.coords[:3], axis=0), axis=1))[::-1]
    hips = _hips(walls, base + eave, (h['ridge'] - eave) / (short / 2))
    (_, _, _, ends), = shape['fronts']
    wall = _front(*(p - face.out * h['gallery'][0] for p in ends), np.asarray(walls.centroid.coords[0]))
    w, mid = h['gableWidth'], wall.length / 2
    gable = _gable(wall, base, wall.along, mid, w, eave, apex, h['gableDepth'], walls)
    _under_roofs(pieces, shape, [(walls, hips), gable], eave, 0)
    _verge(pieces, wall, (mid - w / 2, mid + w / 2), mid, eave, apex, h['trim'], 0.08, 0.2, PLAIN)
    _gallery(pieces, shape, h)

def _regional(pieces, shape, h):
    base, slab = pieces.base, pieces.slab
    face, walls, fronts, eave = shape['facade'], shape['walls'], shape['fronts'], h['eave']
    k = shape['porch']
    (_, _, left, west), (s0, s1, porch, _), (_, _, right, east) = fronts[k - 1:k + 2]
    mid = (s0 + s1) / 2
    centre = np.asarray(walls.centroid.coords[0])

    # el techo largo, con la cumbrera a lo largo del frente, y un hastial a cada lado del pórtico
    back = float(min((np.asarray(p) - face.at(0, 0)) @ face.out for p in walls.exterior.coords))
    slope = (h['ridge'] - eave) / ((right - back) / 2)
    roofs = [(walls, [_plane(face.at(0, right), base + eave, -face.out, slope), _plane(face.at(0, back), base + eave, face.out, slope)])]
    offset, w, deep = h['gable']
    gables = []
    for s, ends in ((mid - offset, west), (mid + offset, east)):
        wall = _front(*ends, centre)  # la pared real, como en el otro museo
        s = float((face.at(s, 0) - ends[0]) @ wall.along)
        gables.append((wall, s))
        roofs.append(_gable(wall, base, wall.along, s, w, eave, h['gableApex'], deep, walls))
    _under_roofs(pieces, shape, roofs, eave, WHITE)
    z0, spring, rise = h['window']
    for across, width in h['frontWindows']:
        # cada ventana del frente va en la pared que tiene detrás: la de la izquierda del pórtico o la de la derecha
        ends = west if across < 0 else east
        front = _front(*ends, centre)
        _pane(pieces, front, float((face.at(mid + across, 0) - ends[0]) @ front.along), width, z0, spring, rise=rise, frame=0)
    # los tres frentes ya tienen las suyas, y en los costados del pórtico no van
    taken = lambda facing, at, d: (facing > 0.9 and d > porch - 4) or (s0 - 0.2 <= at <= s1 + 0.2 and d > left)
    _other_windows(pieces, shape, h['sideWidth'], z0, spring, taken, rise, 0)
    width, height = h['door']
    wall = _front(*west, centre)
    hinge = float((face.at(mid, 0) - west[0]) @ wall.along)
    box = lambda a0, a1, z0, z1: [(a0, z0), (a1, z0), (a1, z1), (a0, z1)]
    _panel(pieces, wall, box(hinge - width / 2, hinge + width / 2, 0, height), (hinge, height / 2), 0.12, PLAIN, 0, height)
    for a0, a1 in ((hinge - width / 2 + 0.12, hinge - 0.06), (hinge + 0.06, hinge + width / 2 - 0.12)):
        _panel(pieces, wall, box(a0, a1, 1, height - 0.15), ((a0 + a1) / 2, (height + 0.85) / 2), 0.27, WALL, GLASS, height - 0.15)
    for wall, s in gables:
        _verge(pieces, wall, (s - w / 2, s + w / 2), s, eave, h['gableApex'], 0.2, 0.08, 0.2, PLAIN, 0)

    offset, behind, width, thick = h['chimneys']
    for s in (mid - offset, mid + offset):
        slab(face.strip(s - width / 2, s + width / 2, right - behind - thick, right - behind), eave, h['chimneyTop'],
             PLAIN, WHITE)

    # el pórtico: dos columnas, el frontón escalonado, su techo y el mástil
    beam, shoulder, apex = h['portico']
    side = h['pillar']
    for a0 in (s0, s1 - side):
        slab(face.strip(a0, a0 + side, porch - side, porch), -4, beam, PLAIN, WHITE)
    step = 0.45
    profile = [(s0, beam), (s1, beam), (s1, shoulder), (s1 - step, shoulder), (mid, apex), (s0 + step, shoulder), (s0, shoulder)]
    _extrude(pieces, face, profile, porch - side, porch, PLAIN, apex, WHITE)
    slab(face.strip(s0, s1, left, porch - side), beam, beam + 0.25, PLAIN)
    slab(face.strip(mid - 0.07, mid + 0.07, porch - side / 2 - 0.07, porch - side / 2 + 0.07), apex - 0.3, h['mast'],
         PLAIN, WHITE, far=False)

def _cathedral(pieces, shape, h):
    """A long nave with a red roof between two low bodies, a porch with three doors and, on the east end of the front,
    a tower."""
    base, low, add, slab = pieces.base, pieces.low, pieces.add, pieces.slab
    face, spot, into, wing, tower = (shape[k] for k in ('facade', 'spot', 'into', 'whole', 'tower'))
    eave, ridge, porch, deep = h['eave'], h['ridge'], h['porch'], h['porchDepth']
    width = face.length
    east = width - h['tower']
    nave_west = h['westWidth']
    across = np.array((-into[1], into[0]))  # perpendicular al costado oeste, hacia el este
    if across @ face.along < 0: across = -across
    band = lambda s0, s1: wing.intersection(shapely.Polygon([spot(s0, -5), spot(s1, -5), spot(s1, 80), spot(s0, 80)]))
    offset = lambda p: float((p - spot(0, 0)) @ across)

    def body(poly, planes, top):
        for part in shapely.get_parts(poly):
            if part.area > 0.5: add(solid(part, planes, low), WALL, top, WHITE)

    # los cuerpos de los costados, claros: el oeste baja desde la nave
    west_low, west_high = h['westRoof']
    slope = (west_high - west_low) / offset(spot(nave_west, 0))
    body(band(-5, nave_west), [_plane(spot(0, 0), base + west_low, across, slope)], west_high)
    body(band(east - 0.01, width + 20).difference(tower), pieces.flat(h['eastWall']), h['eastWall'])

    # la nave: retirada abajo, donde queda el pórtico, y al ras del frente desde su techo
    nave = band(nave_west, east)
    half = (offset(spot(east, 0)) - offset(spot(nave_west, 0))) / 2
    pitch = (ridge - eave) / half
    planes = [_plane(spot(nave_west, 0), base + eave, across, pitch), _plane(spot(east, 0), base + eave, -across, pitch)]
    mesh, corners = _cap([(nave, planes)])
    add(mesh, GREY, ridge, RED)
    body(nave.difference(face.strip(-5, width + 5, -deep, 5)), pieces.flat(porch), porch)
    add(_walls(_edges(nave), base + porch, _level(planes), corners), WALL, ridge, WHITE)
    slab(face.strip(nave_west, east, -deep, 0), porch - 0.25, porch, WALL, WHITE)
    slab(face.strip(nave_west, east, -0.05, 0.15), porch - 0.3, porch + 0.1, WALL, WHITE, far=False)
    bay = (east - nave_west) / 3
    for k in range(4):
        s = min(max(nave_west + bay * k, nave_west + 0.18), east - 0.18)
        slab(face.strip(s - 0.17, s + 0.17, -0.35, 0), -4, porch - 0.25, WALL, WHITE, far=False)
    mid = (nave_west + east) / 2
    leaf, spring = h['door']
    for k in (-1, 0, 1):
        _pane(pieces, face, mid + k * bay, leaf, FRAME, spring, d=-deep, rise=leaf / 2, leaf=(WOOD, 0))

    # el hastial: borde marrón claro, cruz, ventana redonda y un par de ventanas en arco a cada lado
    _verge(pieces, face, (nave_west, east), mid, eave, ridge, 0.35, 0.1, 0.15, WALL, 0)
    def draw_cross(s, d, foot, top, arm):
        slab(face.strip(s - 0.1, s + 0.1, d - 0.1, d + 0.1), foot, top, PLAIN, far=False)
        slab(face.strip(s - arm, s + arm, d - 0.09, d + 0.09), top - 0.75, top - 0.5, PLAIN, far=False)
    draw_cross(mid, -0.15, ridge - 0.1, h['cross'], 0.55)
    z, radius = h['roundWindow']
    # también como volumen: en pieza plana sale con dos puntas a los costados
    for r, d0, d1, tint in ((radius + 0.15, -0.05, 0.15, 0), (radius, 0.15, 0.3, GLASS)):
        ring = [(mid + r * math.cos(t), z + r * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 17)[:-1]]
        back, ahead = ([(*face.at(s, d), base + up) for s, up in ring] for d in (d0, d1))
        hubs = [(*face.at(mid, d), base + z) for d in (d0, d1)]
        add(_prism(back, ahead, hubs), WALL, z + r, tint, far=False)
    apart, w, sill, spring = h['pairWindows']
    for side in (-1, 1):
        for k in (-1, 1):
            # como volumen: en pieza plana, una ventana tan angosta pierde el arco
            pieces.opening(face.at, mid + side * apart + k * 0.33, w, sill, spring, frame=(WALL, WHITE))

    # la torre, con su ranura al frente y a los costados, el cuerpo octogonal y la cruz
    top, octagon = h['towerWall'], h['octagon']
    body(tower, pieces.flat(top), top)
    centre = np.asarray(tower.centroid.coords[0])
    bearing = math.degrees(math.atan2(face.out[0], face.out[1]))
    slab(_octagon(centre, h['octagonRadius'], bearing), top - 0.1, octagon, WALL, WHITE)
    wide, z0, z1 = h['slot']
    for p, q in _edges(tower):
        side = _front(p, q, centre)
        if side.out @ into > 0.7: continue  # atrás queda lisa
        s = side.length / 2
        ring = [(s - wide / 2, z0), (s + wide / 2, z0), (s + wide / 2, z1), (s - wide / 2, z1)]
        _panel(pieces, side, ring, (s, (z0 + z1) / 2), 0.15, WALL, GLASS, z1)
    draw_cross(float((centre - face.at(0, 0)) @ face.along), float((centre - face.at(0, 0)) @ face.out),
               octagon - 0.1, h['towerCross'], 0.65)

def crown(height):
    """How far the engine draws a crown, on each side: about half as wide as the tree is tall (web/src/engine/trees.ts)."""
    return np.minimum(height / 2, 6.4)

def crowded(area, radius, points, heights):
    """Which trees have a crown that reaches within radius metres of an area."""
    return shapely.distance(area, shapely.points(points)) - crown(heights) < radius

def _clear_trees(out, area, radius):
    """Take out of the tree tiles every tree whose crown reaches within radius metres of an area: the model and the strip
    ahead of its front, so that none goes through it or hides it."""
    x0, n0, x1, n1 = area.bounds
    margin = radius + 7
    for tx, ty in {(math.floor(x / TILE), math.floor(n / TILE))
                   for x in (x0 - margin, x1 + margin) for n in (n0 - margin, n1 + margin)}:
        path = f'{out}/t/{tx}_{ty}.bin'
        if not os.path.exists(path + '.gz'): continue
        head, secs = pitches.read_tile(path)
        if 't' not in secs: continue
        t = secs['t']
        at = np.column_stack([t[:, 0] / 16 + tx * TILE + TILE / 2, -t[:, 2] / 16 + ty * TILE + TILE / 2])
        keep = ~crowded(area, radius, at, t[:, 3] / 10)
        if keep.all(): continue
        secs['t'] = t[keep]
        codec.write(path, head, secs)

def _slices(poly, start, along, count=4):
    """The outline cut across a direction, so that the boxes that answer to a tap stay close to it."""
    across = np.array((-along[1], along[0]))
    d = (np.asarray(poly.exterior.coords) - start) @ along
    cuts = np.linspace(d.min(), d.max(), count + 1)
    band = lambda a, b: shapely.Polygon([start + along * a - across * 60, start + along * a + across * 60,
                                         start + along * b + across * 60, start + along * b - across * 60])
    return [poly.intersection(band(a, b)) for a, b in zip(cuts[:-1], cuts[1:])]

def records(shape, spec, base):
    """The boxes that answer to a tap, several so that they stay close to the outline: (outline, top). Masts do not count
    as height of the building."""
    h = {k: e['value'] for k, e in spec['values'].items()}
    if shape['kind'] == 'glorieta': return [(shape['whole'], h['spireTop'])]
    if shape['kind'] == 'dinosaur':
        # cajas chicas, para que no responda el agua ni el sendero
        top = h['base'][2] + max(float(v[:, 2].max()) for v, _ in shape['parts'].values())
        return [(g, top) for g in _boxes(shape['whole'], 1.0)]
    if shape['kind'] == 'encuentro': return [(g, top) for part, top in shape['solids'] for g in _boxes(part)]
    if shape['kind'] == 'grada':
        # tramos cortos: una sola caja sobre una grada girada daría su nombre desde la cancha
        a0, a1 = shape['a']
        top = h.get('roofBack', h['height'])
        return [(g, top) for g in _slices(shape['whole'], shape['at'](0, 0), shape['along'], math.ceil((a1 - a0) / 6))]
    if shape['kind'] == 'centro':
        dome = shape['facade'].at(*h['domeAt'])
        return [(g, h['roof']) for g in _slices(shape['whole'], shape['front'], -shape['facade'].out)] + [
            (g, h['domeTop']) for g in _boxes(shapely.Point(dome).buffer(h['domeDiameter'] / 2))]
    if shape['kind'] == 'catedral':
        # el ala comparte bloque: cajas chicas, para que tocar el resto no dé su nombre
        return [(g, h['octagon']) for g in _boxes(shape['tower'])] + [
            (g, h['ridge']) for g in _boxes(shape['whole'].difference(shape['tower']))]
    if shape['kind'] != 'salon':
        a, b = shape['face']
        inward = np.array((b[1] - a[1], a[0] - b[0])) / np.linalg.norm(b - a)
        top = h[{'municipalidad': 'parapet', 'regional': 'gableApex'}.get(shape['kind'], 'ridge')]
        tower = [(_square(shape, h, h['towerSide'] + 1), h['towerTop'])] if shape['kind'] == 'banco' else []
        return [(g, top) for g in _slices(shape['whole'], a, inward)] + tower
    start, end = shape['facade']
    t = (end - start) / np.linalg.norm(end - start)
    return [(shape['west'], h['towerPoint']), (shape['centre'], h['gableTop']), (shape['east'], h['towerPoint'])] + [
        (g, h['rearRidge']) for g in _slices(shape['rear'], start, t)]

def _boxes(poly, cell=1.5):
    """An outline as boxes along the axes, in rows of cells whose centres are inside: neighbouring outlines never share
    a cell."""
    x0, n0, x1, n1 = (math.floor(v / cell) for v in poly.bounds)
    found = []
    for n in range(n0, n1 + 1):
        row = [shapely.box(x * cell, n * cell, (x + 1) * cell, (n + 1) * cell) for x in range(x0, x1 + 1)
               if poly.contains(shapely.Point((x + 0.5) * cell, (n + 0.5) * cell))]
        if row: found += list(shapely.get_parts(shapely.union_all(row)))
    return found

def _rest(outline, p, a):
    """What is left of a split block, drawn as the engine drew the whole of it (p and a of its vertices): the same
    height, material and colour, on its own outline, as (vertices, triangles, attributes, v)."""
    top = p[:, 1].max() / 16
    verts, tris = solid(outline, [(float(top), 0.0, 0.0)], float(p[:, 1].min() / 16))
    return verts, tris, a[0], verts[:, 2] - (top - p[:, 3].max() / 8)

def vertices_of(secs, size, tx, ty, margin):
    """For a tile, a function that marks the vertices of a building: those with its colour byte on its outline."""
    p = secs['p']
    x, n = p[:, 0] / 16 + tx * size + size / 2, -p[:, 2] / 16 + ty * size + size / 2
    def of(g):
        mine = secs['a'][:, 1] == byte(g)
        mine[mine] = shapely.contains_xy(g.minimum_rotated_rectangle.buffer(margin), x[mine], n[mine])
        return mine
    return of

def _strip(secs, old, size, tx, ty, margin):
    """Take out of a tile the triangles of the old buildings: their colour byte and every corner on their outline.
    Returns how many went for each, and their vertices."""
    p, of = secs['p'], vertices_of(secs, size, tx, ty, margin)
    tris = secs['i'].astype('i8').reshape(-1, 3)
    gone, removed = np.zeros(len(tris), bool), []
    for g in old:
        hit = of(g)[tris].all(axis=1)
        removed.append(int(hit.sum()))
        gone |= hit
    taken = np.unique(tris[gone])
    taken = p[taken], secs['a'][taken]
    used, index = np.unique(tris[~gone], return_inverse=True)
    secs.update(p=p[used], a=secs['a'][used], i=pitches._indices(index, len(used)))
    return removed, taken

def build(out, spec, shape, old):
    """Replace the old buildings, on every level of detail, with the model."""
    paint = PAINTS[shape['kind']]
    centre = shape['whole'].representative_point()
    tx, ty = math.floor(centre.x / TILE), math.floor(centre.y / TILE)
    for g in old:
        if (math.floor(g.centroid.x / TILE), math.floor(g.centroid.y / TILE)) != (tx, ty): _stop(spec, 'the old blocks are on different tiles')
    ground_head, ground = pitches.read_tile(f'{out}/g/{tx}_{ty}.bin')
    base_tris = pitches._triangles(ground, tx * TILE + TILE / 2, ty * TILE + TILE / 2)
    front = shape['front'] if shape['kind'] != 'salon' else (shape['nw'] + shape['ne']) / 2
    hit = shapely.STRtree(shapely.polygons(base_tris[:, :, :2])).query(shapely.Point(front), predicate='intersects')
    if not len(hit): _stop(spec, 'there is no ground in front of it')
    base = float(pitches._plane(base_tris[hit[0]], *front))
    if shape['kind'] in ('grada', 'centro', 'encuentro', 'dinosaur'):  # tan largos como para tener desnivel: se asientan sobre su punto más alto
        tree = shapely.STRtree(shapely.polygons(base_tris[:, :, :2]))
        ring = shapely.get_coordinates(shapely.segmentize(shape['whole'].boundary, 1.0))
        points, found = tree.query(shapely.points(ring), predicate='intersects')
        base = max(float(pitches._plane(base_tris[t], *ring[p])) for p, t in zip(points, found))
    pieces = parts(shape, spec, base)

    for kind, size, margin in LEVELS:
        kx, ky = (tx, ty) if size == TILE else (math.floor(tx / 4), math.floor(ty / 4))
        path = f'{out}/{kind}/{kx}_{ky}.bin'
        head, secs = pitches.read_tile(path)
        removed, taken = _strip(secs, old, size, kx, ky, margin)
        # a lo lejos el motor no guarda las construcciones chicas y bajas
        if not all(removed[k] for k, g in enumerate(old) if kind != 'l' or g.area > 320):
            _stop(spec, f'a block to replace is not in {path}')
        ox, on = kx * size + size / 2, ky * size + size / 2
        p, a, i, count = [secs['p']], [secs['a']], [secs['i'].astype('i8')], len(secs['p'])
        def put(verts, tris, attr, v):
            nonlocal count
            p.append(np.column_stack([np.round((verts[:, 0] - ox) * 16), np.round(verts[:, 2] * 16), np.round(-(verts[:, 1] - on) * 16), np.round(v * 8)]).astype('i2'))
            a.append(np.tile(np.array(attr, 'u1'), (len(verts), 1)))
            i.append(tris.reshape(-1) + count)
            count += len(verts)
        for verts, tris, style, tint, top, v, far, *own in pieces:
            # si a lo lejos no estaba el bloque viejo, tampoco va el modelo
            if (kind != 'b' and not far) or (kind == 'l' and not sum(removed)): continue
            z = verts[:, 2]
            v = z - base if v is None else np.full(len(z), v)  # el motor pone ventanas donde v < alto
            put(verts, tris, (style, own[0] if own else paint, round(top), tint), v)
        if 'rest' in shape: put(*_rest(shape['rest'], *taken))
        secs.update(p=np.concatenate(p), a=np.concatenate(a), i=pitches._indices(np.concatenate(i), count))
        if kind == 'b':
            box = lambda g: [round((g.bounds[0] - ox) * 4), round((g.bounds[1] - on) * 4), round((g.bounds[2] - ox) * 4), round((g.bounds[3] - on) * 4)]
            info = secs['info'].reshape(-1, 7)
            keep = np.ones(len(info), bool)
            floor = []  # suelo y alto de la ficha de cada bloque quitado
            named = []  # y su nombre
            for g in old:
                same = np.abs(info[:, :4].astype('i4') - box(g)).max(axis=1) <= 1
                if same.sum() != 1: _stop(spec, f'a block to replace has {same.sum()} records in {path}, not one')
                keep &= ~same
                floor.append(info[same][0, 4:6].tolist())
                named.append(int(info[same][0, 6]))
            # el centro astronómico conserva el nombre que el mapa ya leyó de OpenStreetMap: no se copia acá
            if shape['kind'] == 'centro':
                if not head['names'][named[0]]: _stop(spec, f'the block has no name in {path}')
                name = named[0]
            else:
                head['names'] = [*head['names'], spec['name']]
                name = len(head['names']) - 1
            added = [[*box(g), round(base * 4), round((base + top) * 4), name] for g, top in records(shape, spec, base)]
            if 'rest' in shape: added += [[*box(g), *floor[0], 0] for g in _boxes(shape['rest'])]  # sin nombre
            secs['info'] = np.concatenate([info[keep], np.array(added)]).astype('i2').reshape(-1)
        codec.write(path, head, secs)
    if 'clear' in shape: _clear_trees(out, *shape['clear'])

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
    for kind in ('capilla', 'municipalidad', 'banco', 'glorieta', 'artes', 'regional', 'turismo', 'catedral'):
        block = at_point(specs[kind], rows, ways) if 'point' in specs[kind] else locate(specs[kind], rows, named)
        models.append((specs[kind], plan(kind, specs[kind], block, ways if kind == 'glorieta' else streets), [block]))
    for spec in (s for s in specs.values() if s.get('kind') == 'grada'):
        block = stand(spec, rows, ways)
        models.append((spec, plan('grada', spec, block, ways[spec['pitchWay']]), [block]))
    spec = specs['centro']
    block = by_way(spec, rows, ways)
    models.append((spec, plan('centro', spec, block, None), [block]))
    spec = specs['encuentro']
    blocks = detected(spec, rows)
    old, shape = flat_blocks(blocks), plan('encuentro', spec, blocks, None)
    clear_of(spec, shape['whole'], blockers(out, shape['whole'], rows, old))
    models.append((spec, shape, old))
    spec = specs['dinosaurio']
    shape = plan('dinosaur', spec, None, None)
    # además de calles, veredas y edificios, tampoco puede caer en el agua ni sobre un sendero
    clear_of(spec, shape['whole'], ground_blockers(out, shape['whole'], rows, pitches.layers(geo_dir)))
    models.append((spec, shape, []))
    for spec, shape, old in models:
        build(out, spec, shape, old)
    return ', '.join(f'{spec["name"]} ({shape["whole"].area:.0f} m2)' for spec, shape, _ in models)

if __name__ == '__main__':
    print('modelled:', draw(*sys.argv[1:3]), flush=True)
