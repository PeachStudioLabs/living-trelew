"""Add trees to the OpenStreetMap layers: those read from the Meta and WRI High Resolution Canopy Height Maps
(CC BY 4.0), and then the estimated ones of parks and squares (green.py).

Run by cities/trelew/bake.sh. Reads G/osm/layers.osm.pkl, writes G/osm/layers.pkl (the same, fixed by fixes.dress() and
plus the trees), and the two kinds of tree apart, in local metres, as G/canopy/added.json and G/canopy/estimated.json."""
import hashlib, json, math, os, pickle, shutil, sys, urllib.request
import numpy as np, shapely, shapely.affinity
from scipy import ndimage
from scipy.spatial import cKDTree
import fixes
from geo import S, W, N, E, fwd, to_local

SOURCE = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm'
ZOOM = 9  # nivel de los quadkeys con que se reparte la fuente
# las dos teselas que cubren Trelew, como se descargaron el 2026-12-23: si la fuente las cambia, hay que revisarlas
SHA256 = {
    '212100210': 'e202d77b579af56195cddaeed6c41daef8097694d39c6d08a408af2e63bc667a',
    '212100211': '3619e6e4b4246f4108d2f1348cf4dbb2698465f97a918feaac6ab3c9e9b18b36',
}
TIMEOUT = 60  # segundos sin respuesta antes de abandonar una descarga
MERCATOR_R = 6378137
MIN_HEIGHT = 3  # metros: por debajo son arbustos, cercos o ruido
MIN_GAP = 6.0  # metros entre dos árboles
GREEN_GAP = 4.0  # dentro de plazas y parques, donde las copas se tocan
# anchos de calzada de tools/bake/bake.py (clases 0 a 6 y 9 de osm_extract.py), que no se pueden importar de allí
LANE = {0: 3.7, 1: 3.6, 2: 3.5, 3: 3.4, 4: 3.2, 5: 3.0, 6: 2.8, 9: 2.4}

def quadkeys():
    def tile(lon, lat):
        n = 2 ** ZOOM
        y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2
        return int((lon + 180) / 360 * n), int(y * n)
    (x0, y0), (x1, y1) = tile(W, N), tile(E, S)
    return [''.join(str((x >> i & 1) + 2 * (y >> i & 1)) for i in range(ZOOM - 1, -1, -1))
            for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]

def download(url, path, sha256):
    """Leave at path the file with that hash, downloading it if it is not there yet. Anything else stops the bake."""
    part = path
    if not os.path.exists(path):
        part = path + '.part'
        print('downloading', url, flush=True)
        for attempt in range(3):
            try:
                with urllib.request.urlopen(url, timeout=TIMEOUT) as r, open(part, 'wb') as f: shutil.copyfileobj(r, f)
                break
            except OSError:
                if attempt == 2: raise
    with open(part, 'rb') as f: found = hashlib.file_digest(f, 'sha256').hexdigest()
    if found != sha256:
        if part != path: os.remove(part)
        raise SystemExit(f'canopy.py: {path} does not have the expected sha256. Delete it, or check the source again.')
    os.replace(part, path)

def treetops(path, gap, block=2048, pad=16):
    """Local maxima of canopy height: (x, n) in local metres and the height of each."""
    import rasterio
    from rasterio.windows import Window
    merc = lambda lon, lat: (MERCATOR_R * math.radians(lon), MERCATOR_R * math.asinh(math.tan(math.radians(lat))))
    xy, hs = [], []
    with rasterio.open(path, driver='GTiff') as r:  # solo GeoTIFF: GDAL elige el formato por el contenido
        c0, r0 = (int(v) for v in ~r.transform * merc(W, N))
        c1, r1 = (int(v) for v in ~r.transform * merc(E, S))
        c0, r0, c1, r1 = max(c0, 0), max(r0, 0), min(c1, r.width), min(r1, r.height)
        ground = r.res[0] * math.cos(math.radians((S + N) / 2))  # metros reales por píxel
        size = int(gap / ground) | 1
        for top in range(r0, r1, block):
            for left in range(c0, c1, block):
                l, t = max(left - pad, 0), max(top - pad, 0)
                w, h = min(left + block + pad, c1) - l, min(top + block + pad, r1) - t
                chm = r.read(1, window=Window(l, t, w, h))
                if chm.max() < MIN_HEIGHT: continue
                smooth = ndimage.gaussian_filter(chm.astype('f4'), 1.0)
                rows, cols = np.nonzero((chm >= MIN_HEIGHT) & (smooth == ndimage.maximum_filter(smooth, size)))
                # el margen solo sirve para que el filtro vea a los vecinos: cada píxel cuenta en un solo bloque
                core = (rows >= top - t) & (rows < top - t + block) & (cols >= left - l) & (cols < left - l + block)
                rows, cols = rows[core], cols[core]
                if not len(rows): continue
                px, py = r.transform * (cols + l + .5, rows + t + .5)
                lon = np.degrees(px / MERCATOR_R)
                lat = np.degrees(2 * np.arctan(np.exp(py / MERCATOR_R)) - math.pi / 2)
                inside = (lon > W) & (lon < E) & (lat > S) & (lat < N)
                xy.append(np.column_stack(fwd(lon[inside], lat[inside])))
                hs.append(chm[rows, cols][inside])
    if not xy: return np.zeros((0, 2)), np.zeros(0)
    return np.concatenate(xy), np.concatenate(hs).astype(float)

def thin(points, heights, inside=None):
    """Keep the tallest of any trees too close: 4 m when both are inside a green area, 6 m otherwise. Returns a mask."""
    points, heights = np.asarray(points, float), np.asarray(heights, float)
    keep = np.ones(len(points), bool)
    if not len(points): return keep
    inside = np.zeros(len(points), bool) if inside is None else np.asarray(inside, bool)
    tree = cKDTree(points)
    for i in np.argsort(-heights, kind='stable'):
        if not keep[i]: continue
        for j in tree.query_ball_point(points[i], MIN_GAP):
            gap = GREEN_GAP if inside[i] and inside[j] else MIN_GAP
            if j != i and math.dist(points[i], points[j]) <= gap: keep[j] = False
    return keep

def _width(cls, link, oneway, lanes, service):
    """The carriageway width the engine draws for a road (bake.py)."""
    one = oneway in ('yes', '1', '-1')
    default = 1 if link else ({0: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 1, 9: 1}[cls] if (not one or cls == 0) else max(1, (2 if cls < 6 else 1) - (1 if cls > 3 else 0)))
    try: n = max(1, min(6, int(float(lanes.split(';')[0]))))
    except ValueError: n = default
    w = n * LANE[cls]
    if cls == 5: w = max(w, 4.8 if one else 6.4) + (1.8 if one else 1.4)
    if cls in (2, 3, 4) and not link: w += 1.4
    if cls in (0, 1): w += 2.0
    if cls == 6: w = 3.0 if service in ('driveway', 'parking_aisle', 'alley', 'drive-through') else 4.2
    return w

def obstacles(layers, buildings):
    """Everything a tree must not stand on, in local metres."""
    out = []
    for g in shapely.get_parts([*buildings, *(b[0] for b in layers['osm_building'])]):
        # bake.py dibuja los techos a dos aguas sobre el rectángulo envolvente (entero, o al 86 %), que se sale del contorno
        box = shapely.minimum_rotated_rectangle(g)
        fill = g.area / box.area if box.area else 0
        if fill > 0.82: g = box
        elif fill > 0.58: g = g.union(shapely.affinity.scale(box, 0.86, 0.86))
        out.append(g.buffer(1.0))
    for g, cls, link, _br, tunnel, _ly, _name, lanes, oneway, service, *_ in layers['road']:
        if not tunnel and cls in LANE: out.append(g.buffer(_width(cls, link, oneway, lanes, service) / 2 + 1.0))
    for g, kind, _ref, width in layers['runway']:
        w = float(width) if width.replace('.', '').isdigit() else (45 if kind == 'runway' else 22)
        out.append(g.buffer(max(w, 30) / 2 + 30))
    out += [w[0].buffer(1.0) for w in layers['water']]
    out += [a[0] for a in layers['area'] if a[1] in ('pitch', 'apron', 'pool')]
    out += [r[0].buffer(3.0) for r in layers['rail']]
    return [g for g in out if not g.is_empty]

def clear(points, blocked):
    """Mask of the points that fall on none of the obstacles."""
    keep = np.ones(len(points), bool)
    if len(points) and blocked:
        hit = shapely.STRtree(blocked).query(shapely.points(np.asarray(points, float)), predicate='intersects')
        keep[hit[0]] = False
    return keep

def overture_shapes(folder):
    """Overture buildings and sea, the two things the engine draws from there."""
    import duckdb
    con = duckdb.connect()
    out = []
    for table, where in (('building', ''), ('water', "where subtype = 'ocean'")):
        rows = con.execute(f"select wkb from '{folder}/{table}.parquet' {where}").fetchall()
        out.append([to_local(shapely.from_wkb(bytes(r[0]))) for r in rows])
    return out

def main(geo_dir):
    import green  # green.py usa obstacles() de este módulo: se importa acá para no hacer un círculo
    folder = os.path.join(geo_dir, 'canopy')
    os.makedirs(folder, exist_ok=True)
    areas, paved = green.read(os.path.join(geo_dir, 'osm', 'region.osm.pbf'))
    parks = shapely.union_all([a[2] for a in areas])
    shapely.prepare(parks)
    in_parks = lambda xy: shapely.contains_xy(parks, xy[:, 0], xy[:, 1])
    points, heights = [], []
    for q in quadkeys():
        path = os.path.join(folder, q + '.tif')
        download(f'{SOURCE}/{q}.tif', path, SHA256[q])
        for gap, wanted in ((MIN_GAP, False), (GREEN_GAP, True)):
            xy, h = treetops(path, gap)
            mine = in_parks(xy) == wanted
            points.append(xy[mine]); heights.append(h[mine])
    # se redondea antes de separar, para que la distancia mínima se cumpla en lo que se guarda
    points, heights = np.round(np.concatenate(points), 1), np.concatenate(heights)

    with open(os.path.join(geo_dir, 'osm', 'layers.osm.pkl'), 'rb') as f: layers = pickle.load(f)
    layers = fixes.dress(layers, geo_dir)  # canchas que faltan en OpenStreetMap y suelo del cementerio
    buildings, sea = overture_shapes(os.path.join(geo_dir, 'overture'))
    ok = clear(points, obstacles(layers, buildings) + sea)
    points, heights = points[ok], heights[ok]
    # los árboles que ya están en OpenStreetMap mandan: entran primero al reparto, como si fueran los más altos
    mapped = np.array([t[:2] for t in layers['tree']], float).reshape(-1, 2)
    every = np.concatenate([mapped, points])
    keep = thin(every, np.concatenate([np.full(len(mapped), 1000.0), heights]), in_parks(every))[len(mapped):]
    added = [[float(x), float(n), int(h)] for (x, n), h in zip(points[keep], heights[keep])]
    if not added: raise SystemExit('the canopy map gave no trees: check the source and the city bounds')

    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'exceptions.json'), encoding='utf8') as f:
        exceptions = json.load(f)
    estimated = green.estimate(areas, green.blockers(layers, buildings, paved) + sea, [t[:2] for t in added],
                               [t[2] for t in added], mapped, exceptions)

    layers['tree'] += [(x, n, '', str(h)) for x, n, h in added + estimated]
    path = os.path.join(geo_dir, 'osm', 'layers.pkl')
    with open(path + '.part', 'wb') as f: pickle.dump(layers, f, protocol=5)
    os.replace(path + '.part', path)
    for name, trees in (('added', added), ('estimated', estimated)):
        with open(os.path.join(folder, name + '.json'), 'w') as f: json.dump(trees, f, separators=(',', ':'))
    print(f'{len(added)} trees added from the canopy height map, {len(estimated)} estimated in parks and squares', flush=True)

if __name__ == '__main__':
    main(sys.argv[1])
