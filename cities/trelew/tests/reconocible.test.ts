import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { tilesCity, tilesDir } from '../../../server/src/core/load.ts';
import { decodeTile } from '../../../web/src/engine/codec.ts';

// Etapa 1 (specs/2026-12-22-trelew-reconocible.md): árboles (tramo 1) y edificios que sobran, canchas y cementerio (tramo 2).
// Los escenarios 1, 3 y 32 son de revisión manual (ver ESTADO.md).

const CITY_DIR = join(import.meta.dirname, '..');
const ROOT = join(CITY_DIR, '..', '..');
const read = (p: string) => readFileSync(p, 'utf8');
const RECIPE = join(CITY_DIR, 'bake.sh');
const PY = join(ROOT, '.geo', 'venv-world', 'bin', 'python');
const ADDED = join(ROOT, '.geo', 'trelew', 'canopy', 'added.json');
const ESTIMATED = join(ROOT, '.geo', 'trelew', 'canopy', 'estimated.json');
const tiles = tilesDir();
const baked = existsSync(join(tiles, 'meta.json')) && tilesCity() === 'trelew';

describe('Escenario 2: se suman árboles desde una fuente abierta', () => {
  it('registry/map.json indica la fuente, su licencia y que las posiciones son estimadas', () => {
    const records = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json')));
    const canopy = records.find((r: { id: string }) => r.id === 'canopy-height');
    expect(canopy.provider).toMatch(/Meta.*World Resources Institute/);
    expect(canopy.license).toContain('CC BY 4.0');
    expect(canopy.limitations).toMatch(/estimated/i);
  });

  it('"About" dice que los árboles son estimados y nombra la fuente y su licencia', () => {
    const more: string[] = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more;
    const about = more.join(' ');
    expect(about).toMatch(/estimated/i);
    expect(about).toContain('Meta and WRI');
    expect(about).toContain('CC BY 4.0');
    expect(about).toContain('Maxar');
  });

  // Geometría inventada: un obstáculo de cada clase y un punto libre. Necesita el entorno de Python del bake.
  it.skipIf(!existsSync(PY))('ningún árbol agregado cae sobre un edificio, una calzada, la pista o el agua', () => {
    const script = `
import json, shapely, canopy
box = lambda x: shapely.box(x, 0, x + 10, 10)
layers = {
  'road': [(shapely.LineString([(100, -50), (100, 50)]), 5, False, False, False, '0', '', '', '', '', '', '', 'residential', '', '')],
  'runway': [(shapely.LineString([(200, -50), (200, 50)]), 'runway', '', '45')],
  'water': [(box(300), '', '', '', '')],
  'osm_building': [(box(400), 'yes', '', '', '', '')],
  'area': [(box(500), 'pitch', '', '')],
  'rail': [],
}
obstacles = canopy.obstacles(layers, [box(0)])
points = [(5, 5), (103, 5), (240, 5), (305, 5), (405, 5), (505, 5), (50, 5)]
print(json.dumps(canopy.clear(points, obstacles).tolist()))
`;
    expect(python(script)).toEqual([false, false, false, false, false, false, true]);
  });

  it.skipIf(!existsSync(PY))('dos copas pegadas dan un solo árbol, el más alto', () => {
    const script = `
import json, canopy
print(json.dumps(canopy.thin([(0, 0), (2, 0), (30, 0)], [4, 9, 5]).tolist()))
`;
    expect(python(script)).toEqual([false, true, true]);
  });

  it.skipIf(!existsSync(PY))('dentro de una plaza o un parque alcanzan 4 m entre árboles; en el resto, 6 m', () => {
    const script = `
import json, canopy
points = [(0, 0), (4.5, 0), (100, 0), (104.5, 0), (200, 0), (203.5, 0)]
inside = [True, True, False, False, True, True]
print(json.dumps(canopy.thin(points, [9, 8, 9, 8, 9, 8], inside).tolist()))
`;
    expect(python(script)).toEqual([true, true, true, false, true, false]);
  });

  describe.skipIf(!baked)('en el mapa generado', () => {
    it('el total de árboles supera los 5.076 de la prueba anterior', () => {
      let total = 0;
      for (const { tile } of each('t')) total += (tile.t?.length ?? 0) / 4;
      expect(total).toBeGreaterThan(5076);
    });

    // Los demás controles esperan cero: este comprueba que la medición sí encuentra lo que hay.
    it('la medición sobre lo dibujado detecta un punto puesto en un techo y otro en una calle', () => {
      // Los puntos salen de los datos de origen, no de los tiles que se miden
      const [roofs, streets] = python(`
import json, pickle, shapely, canopy
G = ${JSON.stringify(join(ROOT, '.geo', 'trelew'))}
buildings, _ = canopy.overture_shapes(G + '/overture')
large = sorted(buildings, key=lambda g: -g.area)[:20]
layers = pickle.load(open(G + '/osm/layers.osm.pkl', 'rb'))
roads = sorted((r[0] for r in layers['road'] if r[1] == 5 and not r[3] and not r[4]), key=lambda g: -g.length)[:20]
at = lambda p: [p.x, p.y, 0]
print(json.dumps([[at(g.representative_point()) for g in large], [at(g.interpolate(0.5, normalized=True)) for g in roads]]))
`);
      const street = (m: number) => m >= 29 && m <= 34;
      expect(drawnHits(roofs, street).roofs).toBeGreaterThan(0);
      expect(drawnHits(streets, street).ground).toBeGreaterThan(0);
    });

    // Se compara contra lo que el mapa dibuja, no contra los filtros de la receta.
    it('ningún árbol agregado queda bajo un techo, una calzada, la pista o el agua dibujados', () => {
      const added: [number, number, number][] = [...JSON.parse(read(ADDED)), ...JSON.parse(read(ESTIMATED))];
      expect(drawnHits(added, (m) => m >= 29 && m <= 34)).toEqual({ roofs: 0, ground: 0, water: 0 });
    });
  });
});

describe('Escenario 21: árboles estimados en plazas y parques', () => {
  // Un parque inventado de 1 ha (100 x 100 m) con un obstáculo en el medio
  const park = `
import json, shapely, green
areas = [(1, 'Plaza', shapely.box(0, 0, 100, 100))]
blocked = [shapely.box(40, 0, 60, 100)]
mapped = [(5.0, 5.0)]
source = [(x, y) for x in (10.0, 25.0, 75.0, 90.0) for y in (20.0, 50.0, 80.0)]
heights = [6, 6, 6, 6, 6, 6, 8, 8, 8, 8, 8, 8]
`;

  it.skipIf(!existsSync(PY))('caen dentro del parque, fuera de obstáculos, a 8 m de cualquier árbol y sin pasar de 100 por hectárea', () => {
    const out = python(`${park}
new = green.estimate(areas, blocked, source, heights, mapped)
pts = [(x, n) for x, n, _ in new]
every = pts + source + mapped
near = min(shapely.distance(shapely.Point(a), shapely.Point(b)) for i, a in enumerate(pts) for j, b in enumerate(every) if i != j)
print(json.dumps({'new': len(new), 'total': len(every), 'near': float(near),
  'inside': all(areas[0][2].contains(shapely.Point(p)) for p in pts),
  'blocked': sum(blocked[0].intersects(shapely.Point(p)) for p in pts),
  'heights': sorted({h for _, _, h in new}),
  'same': new == green.estimate(areas, blocked, source, heights, mapped)}))
`);
    expect(out.new).toBeGreaterThan(20);
    expect(out.total).toBeLessThanOrEqual(80); // 0,8 ha plantables
    expect(out.near).toBeGreaterThanOrEqual(8);
    expect(out).toMatchObject({ inside: true, blocked: 0, heights: [7], same: true });
  });

  it.skipIf(!existsSync(PY))('un espacio verde ralo queda como está, salvo que la persona responsable lo marque', () => {
    const out = python(`${park}
sparse = green.estimate(areas, blocked, source[:5], heights[:5], mapped)
wooded = green.estimate(areas, blocked, [], [], [], {'wooded': [{'name': 'Plaza', 'reason': 'x'}]}, city_height=9)
thinned = green.estimate(areas, blocked, source, heights, mapped, {'sparse': [{'name': 'Plaza', 'reason': 'x'}]})
print(json.dumps([len(sparse), len(wooded) > 20, sorted({h for _, _, h in wooded}), len(thinned)]))
`);
    expect(out).toEqual([0, true, [9], 0]);
  });

  it.skipIf(!existsSync(PY))('solo valen las etiquetas de la spec: ni predios recreativos ni huertos', () => {
    const dir = mkdtempSync(join(tmpdir(), 'osm-'));
    try {
      const tags = [['leisure', 'park'], ['leisure', 'garden'], ['place', 'square'], ['landuse', 'forest'], ['natural', 'wood'], ['landuse', 'recreation_ground'], ['landuse', 'orchard'], ['leisure', 'pitch']];
      let id = 1;
      const ways = tags.map(([k, v], i) => {
        const lon = -65.31 + i * 0.002;
        const corners = [[-43.25, lon], [-43.25, lon + 0.001], [-43.249, lon + 0.001], [-43.249, lon]];
        const ids = corners.map(([lat, x]) => ({ id: id++, xml: `<node id="${id - 1}" version="1" lat="${lat}" lon="${x}"/>` }));
        return { nodes: ids.map((n) => n.xml).join(''), way: `<way id="${i + 1}" version="1">${[...ids, ids[0]].map((n) => `<nd ref="${n.id}"/>`).join('')}<tag k="${k}" v="${v}"/><tag k="name" v="${v}"/></way>` };
      });
      const file = join(dir, 'areas.osm');
      writeFileSync(file, `<?xml version="1.0"?><osm version="0.6">${ways.map((w) => w.nodes).join('')}${ways.map((w) => w.way).join('')}</osm>`);
      const names = python(`
import json, green
print(json.dumps(sorted(a[1] for a in green.read(${JSON.stringify(file)})[0])))
`);
      expect(names).toEqual(['forest', 'garden', 'park', 'square', 'wood']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it.skipIf(!existsSync(PY))('senderos, canchas, juegos, césped y estacionamientos no se plantan', () => {
    const out = python(`
import json, shapely, canopy, green
box = lambda x: shapely.box(x, 0, x + 10, 10)
way = lambda x, cls: (shapely.LineString([(x, -50), (x, 50)]), cls, False, False, False, '0', '', '', '', '', '', '', 'path', '', '')
layers = {'road': [way(100, 7), way(200, 8)], 'runway': [], 'water': [], 'osm_building': [], 'rail': [], 'waterway': [],
  'area': [(box(300), 'pitch', '', ''), (box(400), 'playground', '', ''), (box(500), 'grass', '', ''), (box(600), 'parking', '', ''), (box(700), 'park', '', '')]}
blocked = green.blockers(layers, [], [box(800)])
points = [(x, 5) for x in (100, 200, 305, 405, 505, 605, 805, 705)]
print(json.dumps(canopy.clear(points, blocked).tolist()))
`);
    expect(out).toEqual([false, false, false, false, false, false, false, true]);
  });

  it('registry/map.json tiene un registro propio de clase "simulated" y "About" lo dice aparte', () => {
    const records = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json')));
    const estimated = records.find((r: { id: string }) => r.id === 'estimated-trees');
    expect(estimated.class).toBe('simulated');
    expect(estimated.limitations).toMatch(/does not come from any data/);
    const more: string[] = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more;
    const simulated = more.filter((t) => /simulated/i.test(t));
    expect(simulated).toHaveLength(1);
    expect(simulated[0]).toMatch(/positions do not come from any data/);
    expect(simulated[0]).toMatch(/engine/); // el relleno del motor tampoco sale de datos
    expect(simulated[0]).not.toContain('Meta and WRI');
  });

  describe.skipIf(!baked)('en el mapa generado', () => {
    it('caen en plazas o parques, a 8 m o más de los demás, y la Plaza Independencia tiene más árboles que antes', () => {
      const out = python(`
import json, pickle, shapely, green, canopy
from scipy.spatial import cKDTree
G = ${JSON.stringify(join(ROOT, '.geo', 'trelew'))}
load = lambda name: [t[:2] for t in json.load(open(G + '/canopy/' + name))]
new, source = load('estimated.json'), load('added.json')
mapped = [t[:2] for t in pickle.load(open(G + '/osm/layers.osm.pkl', 'rb'))['tree']]
areas, _ = green.read(G + '/osm/region.osm.pbf')
union = shapely.union_all([a[2] for a in areas])
every = new + source + mapped
dist, _ = cKDTree(every).query(new, k=2)
plaza = next(a[2] for a in areas if a[1] == 'Plaza Independencia')
inside = lambda pts: int(shapely.contains_xy(plaza, [p[0] for p in pts], [p[1] for p in pts]).sum())
points = shapely.points(source)
tree = shapely.STRtree(points)
a, b = tree.query(points, predicate='dwithin', distance=6)
gaps = [(shapely.distance(points[i], points[j]), union.contains(points[i]) and union.contains(points[j])) for i, j in zip(a, b) if i < j]
print(json.dumps({'new': len(new), 'outside': len(new) - int(shapely.contains_xy(union, [p[0] for p in new], [p[1] for p in new]).sum()),
  'near': float(dist[:, 1].min()), 'plaza': inside(every),
  'close_inside': float(min(d for d, both in gaps if both)), 'close_outside': sum(1 for d, both in gaps if not both and d < 6)}))
`);
      expect(out.new).toBeGreaterThan(0);
      expect(out.outside).toBe(0);
      expect(out.near).toBeGreaterThanOrEqual(8);
      expect(out.plaza).toBeGreaterThan(23); // 11 de OpenStreetMap y 12 de la fuente antes del ajuste
      expect(out.close_inside).toBeGreaterThanOrEqual(4);
      expect(out.close_outside).toBe(0);
    });

    it('ningún estimado queda sobre un sendero, una cancha, juegos, césped o estacionamiento dibujados', () => {
      // 3 césped, 4 cancha, 16 estacionamiento, 19 plataforma, 23 juegos, 26 pileta, 28 sendero (tools/bake/bake.py)
      const paved = new Set([3, 4, 16, 19, 23, 26, 28]);
      expect(drawnHits(JSON.parse(read(ESTIMATED)), (m) => paved.has(m)).ground).toBe(0);
    });
  });
});

// Una copia de trabajo inventada: edificios como los de Overture y capas como las de OpenStreetMap, en metros locales.
// "g1" es una cancha falsa, "g2" y "o1" caen en el cementerio y "g3" es una casa cualquiera.
const fixture = `
import json, os, pickle, tempfile, duckdb, shapely, fixes, canopy
from geo import inv
G = tempfile.mkdtemp()
os.makedirs(G + '/overture'); os.makedirs(G + '/osm')
lonlat = lambda g: shapely.transform(g, lambda c: __import__('numpy').column_stack(inv(c[:, 0], c[:, 1])))
def square(x, side=10): return shapely.box(x, 0, x + side, side)
def buildings(rows):
    con = duckdb.connect()
    con.execute('create table b (id varchar, height double, ds varchar, wkb blob)')
    for i, x, ds, h in rows: con.execute('insert into b values (?, ?, ?, ?)', [i, h, ds, lonlat(square(x)).wkb])
    con.execute(f"copy b to '{G}/overture/building.parquet' (format parquet)")
buildings([('g1', 0, 'Google Open Buildings', None), ('g2', 105, 'Google Open Buildings', None), ('o1', 130, 'OpenStreetMap', 6.0), ('g3', 300, 'Microsoft ML Buildings', None)])
layers = {'road': [], 'runway': [], 'water': [], 'osm_building': [], 'rail': [], 'area': [(shapely.box(100, -20, 200, 40), 'cemetery', 'Cementerio', '')]}
pickle.dump(layers, open(G + '/osm/layers.osm.pkl', 'wb'))
def entry(i, **more): return {'id': i, 'reason': 'x', 'confirmed': '2026-12-22', **more}
def left(): return duckdb.connect().execute(f"select id, height from '{G}/overture/building.parquet'").fetchall()
`;
const inFixture = (script: string) => python(`${fixture}\n${script}`);

describe('Escenario 22: solo se quita lo confirmado', () => {
  it('exceptions.json lista los cuatro edificios falsos, con identificador, motivo y confirmación', () => {
    const list: { id: string; reason: string; confirmed: string }[] = JSON.parse(read(join(CITY_DIR, 'bake', 'exceptions.json'))).falseBuildings;
    expect(list.map((e) => e.id.slice(0, 8)).sort()).toEqual(['27d0c4ea', '5240c007', '6b9e37ec', '722b0ac2']);
    for (const e of list) expect(Boolean(e.reason && e.confirmed), e.id).toBe(true);
  });

  it.skipIf(!existsSync(PY))('se quita solo lo de la lista y repetir da el mismo total', () => {
    const out = inFixture(`
fixes.apply(G, [entry('g1')]); first = left(); fixes.apply(G, [entry('g1')])
print(json.dumps([[r[0] for r in first], first == left()]))
`);
    expect(out).toEqual([['g2', 'o1', 'g3'], true]);
  });

  it.skipIf(!existsSync(PY))('la receta rechaza quitar un edificio que viene de OpenStreetMap', () => {
    expect(inFixture(`
try: fixes.apply(G, [entry('o1')]); print(json.dumps('removed'))
except SystemExit as e: print(json.dumps([str(e), len(left())]))
`)).toEqual([expect.stringContaining('o1'), 4]);
  });

  it('bake.sh rehace el original de Overture al descargar de nuevo y corre fixes.py antes de los árboles', () => {
    const src = read(RECIPE);
    expect(src).toMatch(/rm -f [^\n]*building\.original\.parquet[^\n]*fetch_overture\.py/);
    expect(src.indexOf('bake/fixes.py')).toBeGreaterThan(src.indexOf('osm_extract.py'));
    expect(src.indexOf('bake/fixes.py')).toBeLessThan(src.indexOf('bake/canopy.py'));
  });
});

describe('Escenario 23: detección sin confirmar o que ya no existe', () => {
  it.skipIf(!existsSync(PY))('una detección sin confirmación se conserva', () => {
    expect(inFixture(`
fixes.apply(G, [{'id': 'g1', 'reason': 'x'}])
print(json.dumps(len(left())))
`)).toBe(4);
  });

  it.skipIf(!existsSync(PY))('si un identificador de la lista ya no está, el bake se detiene y lo nombra', () => {
    expect(inFixture(`
try: fixes.apply(G, [entry('g1'), entry('gone-id')]); print(json.dumps('ok'))
except SystemExit as e: print(json.dumps(str(e)))
`)).toContain('gone-id');
  });
});

describe('Escenario 24: las dos canchas que no están en OpenStreetMap', () => {
  it.skipIf(!existsSync(PY))('en su lugar queda el rectángulo de cada detección, sin pisarse y sin árboles encima', () => {
    const out = inFixture(`
two = [entry('g1', pitch=True), entry('g3', pitch=True)]
fixes.apply(G, two)
new = fixes.dress(layers, G, two)
pitches = [a[0] for a in new['area'] if a[1] == 'pitch']
print(json.dumps({'n': len(pitches), 'areas': [round(p.area) for p in pitches], 'overlap': pitches[0].intersection(pitches[1]).area,
  'trees': canopy.clear([(5, 5), (305, 5), (50, 5)], canopy.obstacles(new, [])).tolist(), 'original': len(layers['area'])}))
`);
    expect(out).toEqual({ n: 2, areas: [100, 100], overlap: 0, trees: [false, false, true], original: 1 });
  });

  it.skipIf(!existsSync(PY))('si OpenStreetMap ya tiene una cancha ahí, no se duplica', () => {
    expect(inFixture(`
layers['area'].append((square(0), 'pitch', '', 'soccer'))
fixes.apply(G, [entry('g1', pitch=True)])
print(json.dumps(sum(a[1] == 'pitch' for a in fixes.dress(layers, G, [entry('g1', pitch=True)])['area'])))
`)).toBe(1);
  });

  it('registry/map.json tiene su registro y "About" lo dice en inglés', () => {
    const records = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json')));
    const pitches = records.find((r: { id: string }) => r.id === 'detected-pitches');
    expect(pitches.provider).toMatch(/Google Open Buildings.*Overture/);
    expect(pitches.license).toContain('CC BY 4.0');
    expect(pitches.limitations).toMatch(/approximate/);
    expect(pitches.limitations).toMatch(/local knowledge/);
    const about: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ');
    expect(about).toMatch(/football pitches.*approximate.*Google Open Buildings \(CC BY 4\.0/);
    expect(about).toMatch(/local knowledge/);
  });
});

describe('Escenario 25: el cementerio se lee como cementerio', () => {
  it.skipIf(!existsSync(PY))('suelo claro, detecciones a 2,6 m, ninguna quitada y OpenStreetMap sin cambios', () => {
    const out = inFixture(`
fixes.apply(G, [])
print(json.dumps({'heights': left(), 'ground': [a[1] for a in fixes.dress(layers, G, [])['area']]}))
`);
    expect(out).toEqual({ heights: [['g1', null], ['g2', 2.6], ['o1', 6], ['g3', null]], ground: ['construction'] });
  });
});

describe.skipIf(!baked)('Tramo 2 en el mapa generado', () => {
  const G = join(ROOT, '.geo', 'trelew');
  // datos de origen: el original de Overture, lo que quedó después de la receta y el extracto de OpenStreetMap
  const facts = () => python(`
import json, pickle, duckdb, shapely, fixes, canopy
from geo import to_local
G = ${JSON.stringify(G)}
con = duckdb.connect()
load = lambda f: {r[0]: r[1:] for r in con.execute(f"select id, height, ds, wkb from '{G}/overture/{f}.parquet'").fetchall()}
before, after = load('building.original'), load('building')
shape = lambda r: to_local(shapely.from_wkb(bytes(r[2])))
layers = pickle.load(open(G + '/osm/layers.osm.pkl', 'rb'))
listed = [e['id'] for e in fixes.listed()]
pitches = [a[0] for a in fixes.dress(layers, G)['area'][len(layers['area']):]]
cem = shapely.union_all([a[0] for a in layers['area'] if a[1] == 'cemetery'])
shapes = {i: shape(r) for i, r in before.items()}
ids = list(shapes)
tree = shapely.STRtree([shapes[i] for i in ids])
inside = [ids[k] for k in tree.query(cem, predicate='intersects') if shapes[ids[k]].intersection(cem).area >= shapes[ids[k]].area / 2]
detected = [i for i in inside if before[i][1] != 'OpenStreetMap']
trees = [t[:2] for n in ('added', 'estimated') for t in json.load(open(G + '/canopy/' + n + '.json'))]
on = shapely.union_all(pitches)
grid = lambda g, step: [[x, n, 0] for x in range(int(g.bounds[0]), int(g.bounds[2]), step) for n in range(int(g.bounds[1]), int(g.bounds[3]), step) if g.buffer(-2).contains(shapely.Point(x, n))]
roads = shapely.union_all([r[0].buffer(8) for r in layers['road']])
print(json.dumps({
  'listed': sorted(listed), 'gone': sorted(set(before) - set(after)), 'new': len(set(after) - set(before)),
  'pitches': len(pitches), 'trees_on_pitches': int(shapely.contains_xy(on, [t[0] for t in trees], [t[1] for t in trees]).sum()),
  'detected': len(detected), 'low': sum(after[i][0] == 2.6 for i in detected),
  'osm_changed': sum(after[i][0] != before[i][0] for i in before if i in after and before[i][1] == 'OpenStreetMap'),
  'others_changed': sum(after[i][0] != before[i][0] for i in before if i in after and i not in set(detected)),
  'removed_points': [[p.x, p.y, 0] for p in (shapes[i].representative_point() for i in listed)],
  'pitch_points': grid(on, 4), 'cemetery_points': grid(cem.difference(roads), 25)}))
`);
  let cached: ReturnType<typeof facts>;
  const data = () => (cached ??= facts());

  it('Escenario 22: el total de edificios baja en cuatro y ninguno de los cuatro tiene techo dibujado', () => {
    expect(data().gone).toEqual(data().listed);
    expect(data().gone).toHaveLength(4);
    expect(data().new).toBe(0);
    expect(drawnHits(data().removed_points, () => false).roofs).toBe(0);
  });
  it('Escenario 24: las dos canchas se dibujan como cancha y sin árboles encima', () => {
    expect(data().pitches).toBe(2);
    expect(data().trees_on_pitches).toBe(0);
    const covered = new Set<string>();
    drawnHits(data().pitch_points, (m) => m === 4, covered);
    expect(covered.size).toBe(data().pitch_points.length);
  });
  it('Escenario 25: el cementerio no tiene suelo verde de cementerio y sus detecciones son bajas', () => {
    expect(data().detected).toBeGreaterThan(0);
    expect(data().low).toBe(data().detected);
    expect(data().osm_changed).toBe(0);
    expect(data().others_changed).toBe(0);
    expect(drawnHits(data().cemetery_points, (m) => m === 5).ground).toBe(0);
    expect(drawnHits(data().cemetery_points, (m) => m === 15).ground).toBeGreaterThan(0);
  });
});

describe('Escenario 20: no se rompe nada ni se toca el motor', () => {
  // typecheck, tests y build de las tres ciudades se corren a mano; acá se controla qué entra en el diff.
  // Solo en las ramas de la etapa 1: en otras (por ejemplo al traer cambios del original) no corresponde.
  const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  const branches = ['nuevo/arboles-trelew', 'mejora/edificios-faltantes', 'nuevo/barrios-trelew', 'mejora/materiales-edificios', 'contenido/vistas-y-creditos', 'contenido/descripcion-trelew'];
  const skip = !existsSync(join(ROOT, '.git')) || !branches.includes(git('branch', '--show-current')[0] ?? '');
  const changed = () => [...git('diff', '--name-only', git('merge-base', 'origin/main', 'HEAD')[0]), ...git('ls-files', '--others', '--exclude-standard')];

  it.skipIf(skip)('solo cambian archivos de cities/trelew, specs y ESTADO.md', () => {
    expect(changed().filter((f) => !/^(cities\/trelew\/|specs\/|ESTADO\.md$)/.test(f))).toEqual([]);
  });
  it.skipIf(skip)('no entran mapas generados, descargas, imágenes ni claves', () => {
    expect(changed().filter((f) => /\.(png|jpe?g|webp|pbf|tiff?|parquet|pkl|npy|gz|bin|env)$/i.test(f))).toEqual([]);
    const key = /-----BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}/;
    expect(changed().filter((f) => existsSync(join(ROOT, f)) && key.test(read(join(ROOT, f))))).toEqual([]);
  });
});

describe('Escenario 5: la receta propia no reemplaza al motor', () => {
  it('termina llamando a tools/bake/world.sh', () => {
    const lines = read(RECIPE).split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
    expect(lines.at(-1)).toBe('exec sh tools/bake/world.sh');
  });
  it('no copia ni modifica archivos de tools', () => {
    expect(read(RECIPE)).not.toMatch(/\b(cp|mv|ln|sed|patch|tee)\b[^\n]*(tools\/|\$B\b)/);
    expect(read(RECIPE)).not.toMatch(/>\s*"?(tools\/|\$B\b)/);
    const ours = readdirSync(join(CITY_DIR, 'bake'));
    const theirs = readdirSync(join(ROOT, 'tools', 'bake'));
    expect(ours.filter((f) => f.endsWith('.py') && theirs.includes(f))).toEqual([]);
  });
  it('pasa "sh -n" y los archivos de bake/ pasan "python3 -m compileall"', () => {
    execFileSync('sh', ['-n', RECIPE]);
    const cache = mkdtempSync(join(tmpdir(), 'pyc-'));
    try {
      execFileSync('python3', ['-m', 'compileall', '-q', join(CITY_DIR, 'bake')], { env: { ...process.env, PYTHONPYCACHEPREFIX: cache } });
    } finally {
      rmSync(cache, { recursive: true, force: true });
    }
  });
});

function python(script: string) {
  const path = [join(CITY_DIR, 'bake'), join(ROOT, 'tools', 'bake')].join(':');
  return JSON.parse(execFileSync(PY, ['-B', '-c', script], { env: { ...process.env, CITY: 'trelew', PYTHONPATH: path }, encoding: 'utf8' }));
}

function* each(kind: 'b' | 'g' | 't') {
  for (const f of readdirSync(join(tiles, kind)).filter((n) => n.endsWith('.gz'))) {
    const z = gunzipSync(readFileSync(join(tiles, kind, f)));
    const [x, y] = f.split('.')[0].split('_').map(Number);
    yield { tile: decodeTile(z.buffer.slice(z.byteOffset, z.byteOffset + z.byteLength) as ArrayBuffer).s, x, y };
  }
}

// Cuántos de los puntos quedan dentro de un triángulo dibujado: de un techo, de ciertos materiales del suelo o del agua.
// Con `covered` anota además los puntos del suelo que tocan un triángulo, bordes incluidos: sirve para exigir cobertura total.
function drawnHits(points: [number, number, number][], material: (m: number) => boolean, covered?: Set<string>) {
  expect(points.length).toBeGreaterThan(0);
  const grid = new Map<string, [number, number][]>();
  for (const [x, n] of points) {
    const k = `${Math.floor(x / 20)},${Math.floor(n / 20)}`;
    grid.set(k, [...(grid.get(k) ?? []), [x, n]]);
  }
  const hits = { roofs: 0, ground: 0, water: 0 };
  const check = (what: keyof typeof hits, p: Int16Array, idx: ArrayLike<number>, tx: number, ty: number, keep: (v: number) => boolean) => {
    const x = (v: number) => p[v * 4] / 16 + tx * 1000 + 500;
    const n = (v: number) => -p[v * 4 + 2] / 16 + ty * 1000 + 500;
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]];
      if (!keep(a)) continue;
      const [ax, an, bx, bn, cx, cn] = [x(a), n(a), x(b), n(b), x(c), n(c)];
      const area = (bx - ax) * (cn - an) - (bn - an) * (cx - ax);
      if (Math.abs(area) < 0.5) continue; // paredes: vistas desde arriba no tienen superficie
      for (let gx = Math.floor(Math.min(ax, bx, cx) / 20); gx <= Math.floor(Math.max(ax, bx, cx) / 20); gx++)
        for (let gn = Math.floor(Math.min(an, bn, cn) / 20); gn <= Math.floor(Math.max(an, bn, cn) / 20); gn++)
          for (const [px, pn] of grid.get(`${gx},${gn}`) ?? []) {
            const u = ((bx - px) * (cn - pn) - (bn - pn) * (cx - px)) / area;
            const v = ((cx - px) * (an - pn) - (cn - pn) * (ax - px)) / area;
            if (u > 0.02 && v > 0.02 && u + v < 0.98) hits[what]++;
            if (what === 'ground' && u > -0.001 && v > -0.001 && u + v < 1.001) covered?.add(`${px},${pn}`);
          }
    }
  };
  for (const { tile, x, y } of each('b')) check('roofs', tile.p, tile.i, x, y, () => true);
  for (const { tile, x, y } of each('g')) {
    // materiales de tools/bake/bake.py; 29 a 34 son servicio, calle, avenida, ruta, pista y rodaje
    if (tile.op) check('ground', tile.op, tile.oi, x, y, (v) => material(tile.oa[v * 4]));
    if (tile.wp) check('water', tile.wp, tile.wi, x, y, () => true);
  }
  return hits;
}
