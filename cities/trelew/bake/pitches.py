"""Draw the lines and goals of three football pitches, and keep the ground from covering them and the stadium ones.

Run by cities/trelew/bake.sh after world.sh: rewrites the ground (g) and building (b) tiles of those pitches, in the
engine's own tile format. Markings and goals are estimated from the proportions of a regulation pitch."""
import gzip, json, math, os, pickle, struct, sys
import duckdb, mapbox_earcut as earcut, numpy as np, osmium, shapely
import codec, fixes
from geo import TILE, fwd

# la detección de Overture que había sobre cada una (exceptions.json): así se sabe cuáles son
PITCHES = ('722b0ac2-bf17-4ff7-b2e5-dd013731f043', '6b9e37ec-81b1-4543-a028-a88dc5998dc9', '5240c007-6cbe-4919-bc4b-7ee63415d05c')
# las canchas de los estadios de Huracán (la suya y la de al lado) y de Racing, por su way: sin líneas ni arcos
STADIUMS = (1360447664, 261740900, 261755887)
# materiales de tools/bake/bake.py y estilo de edificio "structure" con su tinte blanco
PITCH, RUNWAY = 4, 33
PAVED = (27, 29, 30, 31, 32)  # vereda y calles: se dibujan después de las canchas y las tapan
STRUCTURE, WHITE = 8, 9
LINE = 0.3  # metros de ancho: más que las reales, para que se vean desde el aire
MARGIN, CLEAR = 1.0, 0.5  # a las líneas, desde el borde de la superficie y desde una calle
LIFT = 0.1  # metros sobre el suelo base; los tiles guardan alturas cada 6 cm
LAP = 1  # metros que una cancha de estadio pasa del borde de su tile
POST = 0.125  # medio ancho de postes y travesaño
# El motor pinta blanca la pista cerca de su eje y en parte de su recorrido: centrada (128), angosta (1 = 25 cm)
# y en el metro 45 de cada 60, donde además no enciende sus luces de noche. La posición se guarda en cuartos de metro.
PAINT, ALONG = (RUNWAY, 128, 1, 0), 45 * 4

def layers(geo_dir):
    with open(os.path.join(geo_dir, 'osm', 'layers.pkl'), 'rb') as f: return pickle.load(f)

def way_outlines(geo_dir, ids):
    """The outlines of some OpenStreetMap ways of the extract, as {id: polygon}, in local metres."""
    found = {}

    class Ways(osmium.SimpleHandler):
        def way(self, w):
            if w.id in ids:
                x, n = fwd([p.location.lon for p in w.nodes], [p.location.lat for p in w.nodes])
                found[w.id] = shapely.Polygon(np.column_stack([x, n]))
    Ways().apply_file(os.path.join(geo_dir, 'osm', 'region.osm.pbf'), locations=True)
    return found

def stadium_surfaces(geo_dir):
    """The surfaces of the stadium pitches, as the map draws them."""
    areas = [a[0] for a in layers(geo_dir)['area'] if a[1] == 'pitch']
    ways = way_outlines(geo_dir, STADIUMS)
    surfaces = []
    for i in STADIUMS:
        if i not in ways: raise SystemExit(f'pitches.py: the pitch {i} of a stadium is not in the OpenStreetMap extract')
        surface = max(areas, key=lambda g: g.intersection(ways[i]).area)
        if surface.intersection(ways[i]).area < 0.9 * ways[i].area: raise SystemExit(f'pitches.py: the map has no pitch for the way {i}')
        surfaces.append(surface)
    return surfaces

def sources(geo_dir, out):
    """The three pitch surfaces, as the map draws them, and the parts of the streets and sidewalks of the baked tiles
    in out that cover them. In local metres."""
    areas = [a[0] for a in layers(geo_dir)['area'] if a[1] == 'pitch']
    con = duckdb.connect()
    detected = dict(con.execute(f"select id, wkb from '{fixes._original(geo_dir)}'").fetchall())
    surfaces = []
    for i in PITCHES:
        if i not in detected: raise SystemExit(f'pitches.py: the detection {i} is not in the Overture data. Check it again.')
        old = fixes._shapes([detected[i]])[0]
        surface = max(areas, key=lambda g: g.intersection(old).area)
        if surface.intersection(old).area < old.area / 2: raise SystemExit(f'pitches.py: there is no pitch where detection {i} was')
        surfaces.append(surface)
    return surfaces, _paved(out, shapely.union_all(surfaces))

def _paved(out, surface):
    """The parts of the streets and sidewalks drawn over the pitches."""
    drawn = []
    x0, n0, x1, n1 = (math.floor(v / TILE) for v in surface.bounds)
    for tx in range(x0, x1 + 1):
        for ty in range(n0, n1 + 1):
            if not os.path.exists(f'{out}/g/{tx}_{ty}.bin.gz'): continue
            secs = read_tile(f'{out}/g/{tx}_{ty}.bin')[1]
            tris = secs['oi'].reshape(-1, 3).astype('i8')
            p = secs['op'].astype('f8')
            xy = np.column_stack([p[:, 0] / 16 + tx * TILE + TILE / 2, -p[:, 2] / 16 + ty * TILE + TILE / 2])
            shapes = shapely.polygons(xy[tris[np.isin(secs['oa'][tris[:, 0], 0], PAVED)]])
            drawn += list(shapes[shapely.intersects(shapes, surface)])
    return list(shapely.get_parts(shapely.intersection(shapely.union_all(drawn), surface)))

def plan(surface, streets):
    """The markings, as (name, polyline), and the two goals of a pitch: a regulation one scaled to fit the part of the
    surface that no street covers."""
    corners = np.asarray(max(shapely.get_parts(surface), key=lambda p: p.area).minimum_rotated_rectangle.exterior.coords)[:3]
    origin, first, second = corners[1], corners[0] - corners[1], corners[2] - corners[1]
    if np.linalg.norm(first) < np.linalg.norm(second): first, second = second, first
    length, width = np.linalg.norm(first), np.linalg.norm(second)
    along, across = first / length, second / width
    at = lambda a, b: tuple(float(v) for v in origin + along * a + across * b)
    a0, a1, b0, b1 = MARGIN, length - MARGIN, MARGIN, width - MARGIN
    for g in streets:
        hit = g.intersection(shapely.Polygon([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]))
        if hit.area < 0.5: continue
        # el lateral se corre hacia adentro: la calle queda del otro lado de la línea
        sides = (shapely.get_coordinates(hit) - origin) @ across
        if sides.mean() < width / 2: b0 = float(sides.max()) + CLEAR
        else: b1 = float(sides.min()) - CLEAR
    if b1 - b0 < 0.75 * width: raise SystemExit('pitches.py: a street takes up too much of a pitch to draw its lines')

    s = min((a1 - a0) / 105, (b1 - b0) / 68)
    mid, centre = (a0 + a1) / 2, (b0 + b1) / 2
    lines = [('boundary', [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1), at(a0, b0)]),
             ('halfway', [at(mid, b0), at(mid, b1)]),
             ('circle', [at(mid + 9.15 * s * math.cos(t), centre + 9.15 * s * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 49)])]
    goals = []
    for end, inward in ((a0, 1), (a1, -1)):
        for name, depth, half in (('area', 16.5, 40.32 / 2), ('goal area', 5.5, 18.32 / 2)):
            d, h = end + inward * depth * s, half * s
            lines.append((name, [at(end, centre - h), at(d, centre - h), at(d, centre + h), at(end, centre + h)]))
        goals.append({'at': at(end, centre), 'across': (float(across[0]), float(across[1])),
                      'width': float(np.clip(7.32 * s, 5, 7.32)), 'height': float(np.clip(2.44 * s, 2, 2.4))})
    return lines, goals

def posts(goal):
    (x, n), (dx, dn), half = goal['at'], goal['across'], goal['width'] / 2
    return [(x - dx * half, n - dn * half), (x + dx * half, n + dn * half)]

def painted(lines, surface, streets):
    """The white of the lines: inside the surface and never over a street."""
    strips = shapely.union_all([shapely.LineString(xy).buffer(LINE / 2, cap_style='square', join_style='mitre') for _, xy in lines])
    return strips.intersection(surface).difference(shapely.union_all(streets).buffer(0.3))

def read_tile(path):
    """Inverse of tools/bake/codec.py, which only writes."""
    with gzip.open(path + '.gz', 'rb') as f: data = f.read()
    if data[:4] != b'LBT2': raise SystemExit(f'pitches.py: unknown tile format in {path}')
    size = struct.unpack_from('<I', data, 4)[0]
    head, body = json.loads(data[8:8 + size]), np.frombuffer(data, 'u1', offset=8 + size)
    secs = {}
    for key, (start, count, kind, comps) in head.pop('s').items():
        rows = count // comps
        if kind == 'u1':
            a = np.cumsum(body[start:start + count].reshape(comps, rows), axis=1, dtype='u1').T
        else:
            width = int(kind[1])
            # i2 guarda dos planos de bytes por componente; u2 y u4, un plano por byte de toda la sección
            blocks, each = (comps, rows) if kind == 'i2' else (1, count)
            planes = body[start:start + blocks * width * each].reshape(blocks, width, each).astype('i8')
            z = sum(planes[:, k] << (8 * k) for k in range(width))
            a = np.cumsum((z >> 1) ^ -(z & 1), axis=1).T.astype(kind)
        secs[key] = a.reshape(-1, comps) if comps > 1 else a.reshape(-1)
    return head, secs

def _indices(tris, vertices):
    return tris.reshape(-1).astype('u2' if vertices < 65536 else 'u4')

def _triangles(secs, ox, on):
    """The base ground as (x, n, z) triangles, without the vertical ones of its edges."""
    p = secs['bp'].astype('f8')
    v = np.column_stack([p[:, 0] / 16 + ox, -p[:, 2] / 16 + on, p[:, 1] / 16])
    t = v[secs['bi'].reshape(-1, 3).astype('i8')]
    a, b = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]
    return t[np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]) > 0.02]

def _plane(tri, x, n):
    (ax, an, az), (bx, bn, bz), (cx, cn, cz) = tri
    area = (bx - ax) * (cn - an) - (bn - an) * (cx - ax)
    u = ((bx - x) * (cn - n) - (bn - n) * (cx - x)) / area
    v = ((cx - x) * (an - n) - (cn - n) * (ax - x)) / area
    return u * az + v * bz + (1 - u - v) * cz

def _drape(geom, base, shapes, ox, on):
    """Cut geom along the triangles of the base ground, so that it lies LIFT above it at every point."""
    verts, idx, count = [], [], 0
    for k in shapely.STRtree(shapes).query(geom, predicate='intersects'):
        for part in shapely.get_parts(shapely.intersection(geom, shapes[k])):
            if part.geom_type != 'Polygon' or part.area < 0.005: continue
            rings = [np.asarray(r.coords)[:-1] for r in (part.exterior, *part.interiors)]
            v = np.concatenate(rings)
            t = earcut.triangulate_float64(v, np.cumsum([len(r) for r in rings]).astype('u4')).reshape(-1, 3).astype('i8')
            a, b = v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]
            t = np.where((a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0] < 0)[:, None], t[:, ::-1], t)  # hacia arriba
            x16, n16 = np.round((v[:, 0] - ox) * 16), np.round((v[:, 1] - on) * 16)
            z = _plane(base[k], x16 / 16 + ox, n16 / 16 + on)
            verts.append(np.column_stack([x16, np.ceil((z + LIFT) * 16), -n16, np.zeros(len(v))]).astype('i2'))
            idx.append(t + count)
            count += len(v)
    if not verts: return np.zeros((0, 4), 'i2'), np.zeros((0, 3), 'i8')
    return np.concatenate(verts), np.concatenate(idx)

def ground_tile(path, tx, ty, surface, lines, around=()):
    """Lay the pitches of one ground tile on the base ground again, in their place in the draw order, and add the lines
    on top. around are the neighbour tiles, as (path, tx, ty): their ground carries what surface has past the edges of
    this one. Returns the height of the ground at a point."""
    head, secs = read_tile(path)
    ox, on = tx * TILE + TILE / 2, ty * TILE + TILE / 2
    base = np.concatenate([_triangles(secs, ox, on),
                           *(_triangles(read_tile(f)[1], x * TILE + TILE / 2, y * TILE + TILE / 2) for f, x, y in around)])
    shapes = shapely.polygons(base[:, :, :2])
    p, a, tris = secs['op'], secs['oa'], secs['oi'].reshape(-1, 3).astype('i8')
    centres = p[tris].astype('f8').mean(axis=1)
    old = (a[tris[:, 0], 0] == PITCH) & shapely.contains_xy(surface.buffer(0.2), centres[:, 0] / 16 + ox, -centres[:, 2] / 16 + on)
    if not old.any(): raise SystemExit(f'pitches.py: {path} has no pitch to redraw')
    seed = a[tris[old][0, 0], 3]
    cut = int(np.argmax(old))  # los triángulos anteriores al primero de cancha quedan antes

    new_p, new_t = _drape(surface, base, shapes, ox, on)
    line_p, line_t = _drape(lines, base, shapes, ox, on)
    line_p[:, 3] = ALONG
    kept = tris[~old]
    order = np.concatenate([kept[:cut], new_t + len(p), kept[cut:], line_t + len(p) + len(new_p)])
    p = np.concatenate([p, new_p, line_p])
    a = np.concatenate([a, np.tile(np.array((PITCH, 128, 0, seed), 'u1'), (len(new_p), 1)), np.tile(np.array(PAINT, 'u1'), (len(line_p), 1))])
    used, order = np.unique(order, return_inverse=True)  # saca los vértices que quedaron sueltos
    secs.update(op=p[used], oa=a[used], oi=_indices(order, len(used)))
    codec.write(path, head, secs)

    def height(x, n):
        hit = shapely.STRtree(shapes).query(shapely.Point(x, n), predicate='intersects')
        return float(_plane(base[hit[0]], x, n)) + LIFT
    return height

def _box(ring_a, ring_b):
    """A closed prism between two rings of the same size, as vertices and triangles."""
    k = len(ring_a)
    v = [*ring_a, *ring_b]
    t = []
    for i in range(k):
        j = (i + 1) % k
        t += [(i, j, k + i), (j, k + j, k + i)]
    for i in range(1, k - 1): t += [(0, i, i + 1), (k, k + i + 1, k + i)]
    return v, t

def goal_mesh(goal, height):
    """Two posts and a crossbar, as (x, n, z) vertices and triangles. height(x, n) is the ground."""
    (ax, an), (bx, bn) = ends = posts(goal)
    dx, dn = goal['across']
    ground = [height(*p) for p in ends]
    top = sum(ground) / 2 + goal['height']
    parts = []
    for (x, n), z in zip(ends, ground):
        square = lambda h: [(x + i * POST, n + j * POST, h) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        parts.append(_box(square(z - 0.3), square(top - 2 * POST)))
    # el travesaño termina en punta: el motor oscurece las caras de arriba que son planas
    section = lambda x, n: [(x - dn * w, n + dx * w, top + h) for w, h in ((-POST, -2 * POST), (POST, -2 * POST), (POST, -POST), (0, 0), (-POST, -POST))]
    parts.append(_box(section(ax - dx * POST, an - dn * POST), section(bx + dx * POST, bn + dn * POST)))
    verts, tris = [], []
    for v, t in parts:
        tris += [[i + len(verts) for i in tri] for tri in t]
        verts += v
    return np.array(verts), np.array(tris), min(ground)

def building_tile(out, tx, ty, meshes):
    """Add the goals to the building tile, with no entry in its list of buildings. Creates the tile if there is none."""
    with open(os.path.join(out, 'meta.json'), encoding='utf8') as f: meta = json.load(f)
    path = f'{out}/b/{tx}_{ty}.bin'
    if [tx, ty] in meta['tiles']['b']:
        head, secs = read_tile(path)
    else:
        head, secs = {'names': ['']}, {'p': np.zeros((0, 4), 'i2'), 'a': np.zeros((0, 4), 'u1'), 'i': np.zeros(0, 'u2'), 'info': np.zeros(0, 'i2')}
        meta['tiles']['b'].append([tx, ty])
        with open(os.path.join(out, 'meta.json'), 'w', encoding='utf8') as f: json.dump(meta, f, separators=(',', ':'))
    p, a, i = [secs['p']], [secs['a']], [secs['i'].astype('i8')]
    count = len(secs['p'])
    ox, on = tx * TILE + TILE / 2, ty * TILE + TILE / 2
    for v, t, ground in meshes:
        p.append(np.column_stack([np.round((v[:, 0] - ox) * 16), np.round(v[:, 2] * 16), np.round(-(v[:, 1] - on) * 16), np.zeros(len(v))]).astype('i2'))
        a.append(np.tile(np.array((STRUCTURE, 0, round(float(v[:, 2].max()) - ground), WHITE), 'u1'), (len(v), 1)))
        i.append(t.reshape(-1) + count)
        count += len(v)
    secs.update(p=np.concatenate(p), a=np.concatenate(a), i=_indices(np.concatenate(i), count))
    codec.write(path, head, secs)

def draw(out, surfaces, streets):
    """Redraw the pitches on the tiles of a baked city."""
    lines, goals = [], []
    for s in surfaces:
        marks, pair = plan(s, streets)
        lines.append(painted(marks, s, streets))
        goals += pair
    surface, lines = shapely.union_all(surfaces), shapely.union_all(lines)
    heights = {}
    x0, n0, x1, n1 = (math.floor(v / TILE) for v in surface.bounds)
    for tx in range(x0, x1 + 1):
        for ty in range(n0, n1 + 1):
            box = shapely.box(tx * TILE, ty * TILE, (tx + 1) * TILE, (ty + 1) * TILE)
            part = surface.intersection(box)
            if part.area > 0: heights[tx, ty] = ground_tile(f'{out}/g/{tx}_{ty}.bin', tx, ty, part, lines.intersection(box))
    height = lambda x, n: heights[math.floor(x / TILE), math.floor(n / TILE)](x, n)
    meshes = {}
    for g in goals:
        meshes.setdefault(tuple(math.floor(v / TILE) for v in g['at']), []).append(goal_mesh(g, height))
    for (tx, ty), built in meshes.items(): building_tile(out, tx, ty, built)
    return len(goals)

def relay(out, surfaces):
    """Lay pitches on the base ground again, without lines: in places it rose above them. Each tile draws them LAP metres
    past its edges: without that overlap a light line shows across a pitch where two tiles meet."""
    surface = shapely.union_all(surfaces)
    x0, n0, x1, n1 = (math.floor(v / TILE) for v in surface.bounds)
    for tx in range(x0, x1 + 1):
        for ty in range(n0, n1 + 1):
            box = lambda m: shapely.box(tx * TILE - m, ty * TILE - m, (tx + 1) * TILE + m, (ty + 1) * TILE + m)
            if surface.intersection(box(0)).area <= 1: continue
            around = [(f'{out}/g/{x}_{y}.bin', x, y) for x in (tx - 1, tx, tx + 1) for y in (ty - 1, ty, ty + 1) if (x, y) != (tx, ty)]
            ground_tile(f'{out}/g/{tx}_{ty}.bin', tx, ty, surface.intersection(box(LAP)), shapely.Polygon(),
                        [n for n in around if os.path.exists(n[0] + '.gz')])

if __name__ == '__main__':
    print('lines and %d goals drawn on the football pitches' % draw(sys.argv[2], *sources(*sys.argv[1:3])), flush=True)
    relay(sys.argv[2], stadium_surfaces(sys.argv[1]))
