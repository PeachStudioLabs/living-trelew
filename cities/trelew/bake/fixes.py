"""Fix what the map draws where nothing is built: false buildings, pitches OpenStreetMap lacks, and cemeteries.

Run by cities/trelew/bake.sh before canopy.py: rewrites G/overture/building.parquet, always from the untouched copy in
building.original.parquet. canopy.py then calls dress() on the OpenStreetMap layers. Nothing is removed by rule: only
what exceptions.json lists, with its confirmation. dress() also drops the OpenStreetMap points that would give a barrio
a second label."""
import json, os, pickle, shutil, sys
import duckdb, shapely
from geo import to_local

LOW = 2.6  # metros: la altura mínima que dibuja el motor
GROUND = 'construction'  # material claro del motor para el suelo del cementerio

def listed():
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'exceptions.json'), encoding='utf8') as f:
        return json.load(f).get('falseBuildings', [])

def _other_names():
    """The names of the OpenStreetMap points that would label a barrio of areas.geojson under another name, or one that it
    has taken in: each osmName there is a name or a list of them."""
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'areas.geojson'), encoding='utf8') as f:
        found = [a['properties'].get('osmName', []) for a in json.load(f)['features']]
    return {n for names in found for n in ([names] if isinstance(names, str) else names)}

def _confirmed(entries):
    return [e for e in (listed() if entries is None else entries) if e.get('confirmed')]

def _original(geo_dir):
    path = os.path.join(geo_dir, 'overture', 'building.original.parquet')
    if not os.path.exists(path):
        shutil.copyfile(os.path.join(geo_dir, 'overture', 'building.parquet'), path + '.part')
        os.replace(path + '.part', path)
    return path

def _shapes(rows):
    return to_local(shapely.from_wkb([bytes(r) for r in rows]))

def apply(geo_dir, entries=None):
    """Drop the confirmed false buildings and lower the detected ones that stand in a cemetery."""
    con = duckdb.connect()
    original = _original(geo_dir)
    rows = con.execute(f"select id, ds, wkb from '{original}'").fetchall()
    source = {r[0]: r[1] for r in rows}
    for e in (listed() if entries is None else entries):
        if not e.get('confirmed'): print(f"warning: {e['id']} in exceptions.json is not confirmed: the building is kept", file=sys.stderr, flush=True)
    gone = [e['id'] for e in _confirmed(entries)]
    missing = [i for i in gone if i not in source]
    if missing: raise SystemExit(f'exceptions.json lists buildings that are not in the Overture data: {", ".join(missing)}. Check them again.')
    mapped = [i for i in gone if source[i] == 'OpenStreetMap']
    if mapped: raise SystemExit(f'exceptions.json cannot remove buildings mapped in OpenStreetMap: {", ".join(mapped)}')

    with open(os.path.join(geo_dir, 'osm', 'layers.osm.pkl'), 'rb') as f: layers = pickle.load(f)
    cemeteries = shapely.union_all([a[0] for a in layers['area'] if a[1] == 'cemetery'])
    shapely.prepare(cemeteries)
    detected = [r for r in rows if r[1] != 'OpenStreetMap' and r[0] not in gone]
    shapes = _shapes([r[2] for r in detected])
    low = [detected[k][0] for k in shapely.STRtree(shapes).query(cemeteries, predicate='intersects')
           if shapes[k].intersection(cemeteries).area >= shapes[k].area / 2]

    for name, ids in (('gone', gone), ('low', low)):
        con.execute(f'create table {name} (id varchar)')
        if ids: con.executemany(f'insert into {name} values (?)', [[i] for i in ids])
    path = os.path.join(geo_dir, 'overture', 'building.parquet')
    con.execute(f"""copy (select * replace (case when id in (select id from low) then {LOW} else height end as height)
        from '{original}' where id not in (select id from gone)) to '{path}.part' (format parquet)""")
    os.replace(path + '.part', path)
    return len(gone), len(low)

def dress(layers, geo_dir, entries=None):
    """The layers with light ground in the cemeteries, a pitch where a false building was one and one label per barrio."""
    ids = [e['id'] for e in _confirmed(entries) if e.get('pitch')]
    rows = dict(duckdb.connect().execute(f"select id, wkb from '{_original(geo_dir)}'").fetchall()) if ids else {}
    areas = [(g, GROUND if cls == 'cemetery' else cls, *rest) for g, cls, *rest in layers['area']]
    taken = shapely.union_all([a[0] for a in layers['area'] if a[1] == 'pitch'])
    drawn = shapely.Polygon()
    for i in ids:
        # el rectángulo que envuelve la detección: el contorno es aproximado, no la línea de juego
        pitch = _shapes([rows[i]])[0].minimum_rotated_rectangle
        if pitch.intersection(taken).area >= pitch.area / 2: continue
        areas.append((pitch.difference(drawn), 'pitch', '', 'soccer'))
        drawn = drawn.union(pitch)
    # el motor rotula cada punto de barrio cuyo nombre no sea el de un contorno: con otro nombre saldrían dos etiquetas,
    # y un barrio que quedó dentro de otro seguiría rotulado
    other = _other_names()
    # y algún barrio tiene dos puntos, uno de cada clase: queda el de "suburb"
    suburbs = {p[3] for p in layers.get('place', []) if p[2] == 'suburb'}
    places = [p for p in layers.get('place', [])
              if not (p[2] in ('suburb', 'neighbourhood') and p[3] in other or p[2] == 'neighbourhood' and p[3] in suburbs)]
    return {**layers, 'area': areas, 'place': places}

if __name__ == '__main__':
    print('%d false buildings removed, %d in cemeteries drawn low' % apply(sys.argv[1]), flush=True)
