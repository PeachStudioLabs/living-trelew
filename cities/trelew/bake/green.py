"""Estimated trees for the parks and squares OpenStreetMap maps: where they are is computed, not observed.

Only polygons that already show trees (or that exceptions.json marks) are filled, up to an assumed density.
exceptions.json can also give the four sides of a plot that OpenStreetMap does not draw."""
import json, math, os
import numpy as np, osmium, shapely
from canopy import obstacles, _width
from geo import S, W, N, E, fwd, to_local

TAGS = {('leisure', 'park'), ('leisure', 'garden'), ('place', 'square'), ('landuse', 'forest'), ('natural', 'wood')}
MIN_PER_HA = 10  # con menos, el espacio se considera ralo y queda como está
MAX_PER_HA = 100
GAP = 8.0  # metros entre un estimado y cualquier otro árbol
SEED = 20261222
# metros desde el borde de la calzada: la vereda que dibuja el motor (hasta 1,8) y un margen
SIDEWALK = 2.0
MAPPED_HEIGHT = 7.5  # metros: el menor que el motor da a un árbol de OpenStreetMap sin altura (bake.py)
EXCEPTIONS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'exceptions.json')

def _side(way, facing, inside):
    """The straight line of one side of a plot, as (point, direction): along a street, moved towards inside to leave its
    carriageway and sidewalk free, or along the longest wall of a building among those facing a direction."""
    points, tags = way
    edges = list(zip(points[:-1], points[1:]))
    if 'highway' in tags:
        p, q = min(edges, key=lambda e: shapely.LineString(e).distance(shapely.Point(inside)))
        along = (q - p) / np.linalg.norm(q - p)
        out = np.array((-along[1], along[0]))
        if out @ (inside - p) < 0: out = -out
        half = _width(5, False, tags.get('oneway', ''), tags.get('lanes', ''), '') / 2  # las dos son calles residenciales
        return p + out * (half + SIDEWALK), along
    ring = np.asarray(shapely.geometry.polygon.orient(shapely.Polygon(points)).simplify(0.5).exterior.coords)
    faces = [(p, q) for p, q in zip(ring[:-1], ring[1:]) if np.array((q[1] - p[1], p[0] - q[0])) @ facing > 0.7 * np.linalg.norm(q - p)]
    if not faces: return None
    p, q = max(faces, key=lambda e: np.linalg.norm(e[1] - e[0]))
    return p, (q - p) / np.linalg.norm(q - p)

def _plot(entry, ways):
    """The polygon between the four sides of an entry of exceptions.json, or None in an extract that has none of them."""
    def stop(why): raise SystemExit(f'green.py: {entry["name"]}: {why}')
    sides = entry['sides']
    missing = [way for way in sides.values() if way not in ways]
    if len(missing) == len(sides): return None
    if missing: stop(f'the way {missing[0]} is not in the OpenStreetMap extract')
    inside = np.mean([ways[sides[k]][0].mean(axis=0) for k in ('north', 'west')], axis=0)  # entre los dos edificios vecinos
    # el lado norte es la fachada que mira al sur del vecino de arriba; el oeste, la que mira al este del de la izquierda
    facing = {'north': (0, -1), 'east': (-1, 0), 'south': (0, 1), 'west': (1, 0)}
    lines = [_side(ways[sides[k]], np.array(f), inside) for k, f in facing.items()]
    if None in lines: stop('the sides do not close a plot')
    corners = []
    for (p, u), (q, v) in zip(lines, lines[1:] + lines[:1]):
        cross = u[0] * v[1] - u[1] * v[0]
        if abs(cross) < 0.1: stop('the sides do not close a plot')  # casi paralelas
        corners.append(p + u * ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / cross)
    plot = shapely.Polygon(corners)
    # las esquinas van en el sentido del reloj: al revés o cruzadas, las líneas no encierran el predio
    if not plot.is_valid or plot.exterior.is_ccw: stop('the sides do not close a plot')
    return plot

class Plot(tuple):
    """An area of exceptions.json, (id, name, shape) like the others, with what models.py will clear of trees there, as
    (area, radius), and the ground ahead of each of those buildings, where a tree goes first."""
    def __new__(cls, area_id, name, shape, clear, ahead):
        plot = super().__new__(cls, (area_id, name, shape))
        plot.clear, plot.ahead = clear, ahead
        return plot

def _plans(entry, path):
    """The plans of the models that stand on a plot, as models.py makes them."""
    import models
    specs = models.load()
    named, streets = models.places(None, path)
    return [models.plan(kind, specs[kind], named[specs[kind]['name']][0], streets) for kind in entry['buildings']
            if specs[kind]['name'] in named]

def read(path):
    """The green areas as (id, name, shape) and the paved pedestrian areas, from the extract's own tags, and the plots of
    exceptions.json."""
    fab = osmium.geom.WKBFactory()
    frame = shapely.box(*(float(v) for v in (*fwd(W, S), *fwd(E, N))))
    areas, paved, ways = [], [], {}
    with open(EXCEPTIONS, encoding='utf8') as f:
        plots = [e for e in json.load(f)['wooded'] if 'sides' in e]
    wanted = {way for e in plots for way in e['sides'].values()}
    for o in osmium.FileProcessor(path).with_locations().with_areas():
        if o.is_way() and o.id in wanted:
            points = np.column_stack(fwd([p.location.lon for p in o.nodes], [p.location.lat for p in o.nodes]))
            ways[o.id] = (points, dict(o.tags))
        if not o.is_area(): continue
        green = any(o.tags.get(k) == v for k, v in TAGS)
        hard = o.tags.get('highway') in ('pedestrian', 'footway') and o.tags.get('area') == 'yes'
        if not (green or hard): continue
        try: g = to_local(shapely.from_wkb(bytes.fromhex(fab.create_multipolygon(o))))
        except RuntimeError: continue  # polígono mal cerrado en OpenStreetMap
        g = shapely.make_valid(g).intersection(frame)
        if g.is_empty: continue
        if hard: paved.append(g)
        else: areas.append((o.id, o.tags.get('name', ''), g))
    for entry in plots:
        plot = _plot(entry, ways)
        if plot is None: continue
        plans = _plans(entry, path)
        areas.append(Plot(entry['sides']['east'], entry['name'], plot, [p['clear'] for p in plans], [p['ahead'] for p in plans]))
    return sorted(areas, key=lambda a: a[0]), paved

def blockers(layers, buildings, paved):
    """Where an estimated tree must not stand: what bars any tree, plus paths, lawns, play and parking areas."""
    out = obstacles(layers, buildings) + list(paved)
    for road in layers['road']:
        g, cls, tunnel, highway = road[0], road[1], road[4], road[12]
        if not tunnel and cls in (7, 8):
            out.append(g.buffer((5.0 if cls == 7 else 2.4 if highway == 'cycleway' else 1.8) / 2 + 1.0))
    out += [w[0].buffer(3.0) for w in layers['waterway'] if not w[3]]
    out += [a[0] for a in layers['area'] if a[1] in ('grass', 'playground', 'parking', 'track')]
    return out

def estimate(areas, blocked, source, source_heights, mapped, exceptions=None, city_height=None):
    """New trees as [x, n, height]. `source` and `mapped` are the trees already there (canopy map and OpenStreetMap)."""
    exceptions = exceptions or {}
    sparse, wooded = ({e['name'] for e in exceptions.get(k, [])} for k in ('sparse', 'wooded'))
    source = np.asarray(source, float).reshape(-1, 2)
    heights = np.asarray(source_heights, float)
    if city_height is None and len(heights): city_height = float(np.median(heights))
    existing = np.concatenate([source, np.asarray(mapped, float).reshape(-1, 2)])
    cells = {}
    cell = lambda x, n: (int(x // GAP), int(n // GAP))
    for x, n in existing: cells.setdefault(cell(x, n), []).append((x, n))
    def free(x, n):
        i, j = cell(x, n)
        return all(math.hypot(x - a, n - b) >= GAP for di in (-1, 0, 1) for dj in (-1, 0, 1) for a, b in cells.get((i + di, j + dj), []))

    index = shapely.STRtree(blocked) if blocked else None
    out = []
    def plant(spot, rng, need, height):
        """Up to need trees at random places of spot."""
        if spot.is_empty or need <= 0: return 0
        shapely.prepare(spot)
        x0, n0, x1, n1 = spot.bounds
        planted = 0
        for _ in range(int(60 * need * max(1.0, (x1 - x0) * (n1 - n0) / spot.area))):
            x, n = round(float(rng.uniform(x0, x1)), 1), round(float(rng.uniform(n0, n1)), 1)
            if not shapely.contains_xy(spot, x, n) or not free(x, n): continue
            cells.setdefault(cell(x, n), []).append((x, n))
            out.append([x, n, int(round(height))])
            planted += 1
            if planted == need: break
        return planted

    for area in areas:
        area_id, name, shape = area
        if name in sparse: continue
        near = [blocked[k] for k in index.query(shape, predicate='intersects')] if index else []
        plantable = shape.difference(shapely.union_all(near)) if near else shape
        hectares = plantable.area / 1e4
        if not hectares: continue
        shapely.prepare(shape)
        inside = shapely.contains_xy(shape, source[:, 0], source[:, 1])
        have = int(shapely.contains_xy(shape, existing[:, 0], existing[:, 1]).sum())
        if have / hectares < MIN_PER_HA and name not in wooded: continue
        height = float(np.median(heights[inside])) if inside.any() else city_height
        if height is None: continue
        # los estimados de un polígono superpuesto también cuentan para el tope
        have += sum(int(shapely.contains_xy(shape, x, n)) for x, n, _ in out)
        need = int(MAX_PER_HA * hectares) - have
        room = plantable.buffer(-0.2)  # margen para que el redondeo no saque un árbol del polígono
        rng = np.random.default_rng([SEED, area_id])
        clear = getattr(area, 'clear', ())
        if clear:
            import models  # solo en un predio: models.py no depende de este módulo
            # donde models.py quita no se planta (con un margen por el redondeo de los tiles), y lo que quita no cuenta
            room = room.difference(shapely.union_all([g.buffer(r + models.crown(round(height)) + 0.1) for g, r in clear]))
            tall = np.concatenate([heights, np.full(len(existing) - len(source), MAPPED_HEIGHT)])
            lost = np.any([models.crowded(g, r, existing, tall) for g, r in clear], axis=0)
            need += int((lost & shapely.contains_xy(shape, existing[:, 0], existing[:, 1])).sum())
            for yard in area.ahead: need -= plant(room.intersection(yard), rng, min(need, 1), height)
        plant(room, rng, need, height)
    return out
