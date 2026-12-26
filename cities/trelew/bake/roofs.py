"""Turquoise roofs for the houses of one sector, which local knowledge says have them.

Run by cities/trelew/bake.sh after models.py: on the building tiles (b, m and l) it changes only the tint of each house,
so shape, height and walls stay as the engine drew them. The sector is in roofs.json: the OpenStreetMap ways that close
it, so its limits are approximate."""
import json, math, os, sys
import duckdb, numpy as np, osmium, shapely
import codec, fixes, models, pitches
from geo import fwd

TURQUOISE = 12  # tinte del motor que solo cambia el color del techo

def load():
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'roofs.json'), encoding='utf8') as f:
        return json.load(f)

def sector(spec, extract):
    """The area that the ways of roofs.json close, all in one piece, or stop."""
    wanted = {way for ways in spec['ways'].values() for way in ways}
    lines = {}

    class Ways(osmium.SimpleHandler):
        def way(self, w):
            if w.id in wanted:
                x, n = fwd([p.location.lon for p in w.nodes], [p.location.lat for p in w.nodes])
                lines[w.id] = shapely.LineString(np.column_stack([x, n]))
    Ways().apply_file(extract, locations=True)
    missing = sorted(wanted - lines.keys())
    if missing: raise SystemExit(f'roofs.py: the way {missing[0]} is not in the OpenStreetMap extract')
    # union_all corta las líneas en sus cruces; las puntas que sobran no encierran nada
    faces = shapely.get_parts(shapely.polygonize(list(shapely.get_parts(shapely.union_all(list(lines.values()))))))
    area = shapely.union_all(faces)  # una calle del borde puede cruzar el sector y partirlo en dos caras
    if area.geom_type != 'Polygon' or area.is_empty: raise SystemExit('roofs.py: the ways of the sector do not close one area')
    return area

def houses(shapes, area, max_area):
    """The buildings the map draws (12 m² or more), under max_area, with their centre inside the area."""
    return [g for g in shapes if 12 <= g.area < max_area and area.covers(g.centroid)]

def sector_houses(spec, geo_dir):
    rows = duckdb.connect().execute(f"select wkb from '{geo_dir}/overture/building.parquet'").fetchall()
    area = sector(spec, os.path.join(geo_dir, 'osm', 'region.osm.pbf'))
    return houses(fixes._shapes([r[0] for r in rows]), area, spec['maxArea'])

def paint(out, found):
    """Give the turquoise tint to the vertices of each house: those with its colour byte on its outline."""
    for kind, size, margin in models.LEVELS:
        tiles = {}
        for g in found:
            tiles.setdefault((math.floor(g.centroid.x / size), math.floor(g.centroid.y / size)), []).append(g)
        for (tx, ty), here in tiles.items():
            path = f'{out}/{kind}/{tx}_{ty}.bin'
            # a lo lejos el motor no guarda las construcciones chicas y bajas
            if kind == 'l' and not os.path.exists(path + '.gz'): continue
            head, secs = pitches.read_tile(path)
            of = models.vertices_of(secs, size, tx, ty, margin)
            for g in here:
                mine = of(g)
                if kind != 'l' and not mine.any():
                    raise SystemExit(f'roofs.py: a house at {g.centroid.x:.0f}, {g.centroid.y:.0f} is not in {path}')
                secs['a'][mine, 3] = TURQUOISE
            codec.write(path, head, secs)

if __name__ == '__main__':
    geo_dir, out = sys.argv[1:3]
    found = sector_houses(load(), geo_dir)
    paint(out, found)
    print('%d houses with turquoise roofs' % len(found), flush=True)
