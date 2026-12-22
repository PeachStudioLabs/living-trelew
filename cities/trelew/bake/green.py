"""Estimated trees for the parks and squares OpenStreetMap maps: where they are is computed, not observed.

Only polygons that already show trees (or that exceptions.json marks) are filled, up to an assumed density."""
import math
import numpy as np, osmium, shapely
from canopy import obstacles
from geo import S, W, N, E, fwd, to_local

TAGS = {('leisure', 'park'), ('leisure', 'garden'), ('place', 'square'), ('landuse', 'forest'), ('natural', 'wood')}
MIN_PER_HA = 10  # con menos, el espacio se considera ralo y queda como está
MAX_PER_HA = 100
GAP = 8.0  # metros entre un estimado y cualquier otro árbol
SEED = 20261222

def read(path):
    """The green areas as (id, name, shape) and the paved pedestrian areas, from the extract's own tags."""
    fab = osmium.geom.WKBFactory()
    frame = shapely.box(*(float(v) for v in (*fwd(W, S), *fwd(E, N))))
    areas, paved = [], []
    for o in osmium.FileProcessor(path).with_locations().with_areas():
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
    for area_id, name, shape in areas:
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
        if need <= 0: continue
        room = plantable.buffer(-0.2)  # margen para que el redondeo no saque un árbol del polígono
        if room.is_empty: continue
        shapely.prepare(room)
        x0, n0, x1, n1 = room.bounds
        rng = np.random.default_rng([SEED, area_id])
        for _ in range(int(60 * need * max(1.0, (x1 - x0) * (n1 - n0) / room.area))):
            x, n = round(float(rng.uniform(x0, x1)), 1), round(float(rng.uniform(n0, n1)), 1)
            if not shapely.contains_xy(room, x, n) or not free(x, n): continue
            cells.setdefault(cell(x, n), []).append((x, n))
            out.append([x, n, int(round(height))])
            need -= 1
            if not need: break
    return out
