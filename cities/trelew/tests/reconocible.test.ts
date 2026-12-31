import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { tilesCity, tilesDir } from '../../../server/src/core/load.ts';
import { decodeTile } from '../../../web/src/engine/codec.ts';

// Etapa 1 (specs/2026-12-22-trelew-reconocible.md): árboles (tramo 1), edificios que sobran, canchas y cementerio (tramo 2), líneas y arcos de las canchas (tramo 3), Salón San David (tramo 4), Capilla Tabernacl y Municipalidad (tramo 5), colores de techo (tramo 6), Banco de la Nación (tramo 7), glorieta (tramo 8), los dos museos (tramo 9), la catedral (tramo 15), las casas con techo turquesa (tramo 10) y los barrios con nombre (tramo 11).
// Los escenarios 1, 32 y 35 son de revisión manual (ver ESTADO.md).

const CITY_DIR = join(import.meta.dirname, '..');
const ROOT = join(CITY_DIR, '..', '..');
const read = (p: string) => readFileSync(p, 'utf8');
const RECIPE = join(CITY_DIR, 'bake.sh');
const PY = join(ROOT, '.geo', 'venv-world', 'bin', 'python');
const ADDED = join(ROOT, '.geo', 'trelew', 'canopy', 'added.json');
const ESTIMATED = join(ROOT, '.geo', 'trelew', 'canopy', 'estimated.json');
const tiles = tilesDir();
const baked = existsSync(join(tiles, 'meta.json')) && tilesCity() === 'trelew';
// materiales de tools/bake/bake.py: 29 a 34 son servicio, calle, avenida, ruta, pista y rodaje
const STREET = (m: number) => m >= 29 && m <= 34;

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
      const covered = new Set<string>();
      drawnHits(roofs, STREET, covered, 'roofs');
      expect(covered.size).toBeGreaterThanOrEqual(roofs.length / 2);
      expect(drawnHits(streets, STREET).ground).toBeGreaterThan(0);
    });

    // Se compara contra lo que el mapa dibuja, no contra los filtros de la receta.
    it('ningún árbol agregado queda bajo un techo, una calzada, la pista o el agua dibujados', () => {
      const added: [number, number, number][] = [...JSON.parse(read(ADDED)), ...JSON.parse(read(ESTIMATED))];
      expect(drawnHits(added, STREET)).toEqual({ roofs: 0, ground: 0, water: 0 });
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

// Las cuatro líneas del predio, inventadas: Mitre al este, San Martín al sur, el Correo al norte y la escuela al oeste.
function grounds(skip: number[] = [], school = -65.311) {
  const way = (id: number, points: number[][], tags: string, closed: boolean) => ({ id, tags, closed, points: points.map(([lon, lat], i) => ({ n: (id % 1000) * 100 + i, lon, lat })) });
  const ways = [
    way(1460947371, [[-65.309, -43.252], [-65.309, -43.249]], '<tag k="highway" v="residential"/>', false),
    way(156538369, [[-65.3115, -43.2512], [-65.3085, -43.2512]], '<tag k="highway" v="residential"/>', false),
    way(823628708, [[-65.3102, -43.2502], [-65.3098, -43.2502], [-65.3098, -43.2499], [-65.3102, -43.2499]], '<tag k="building" v="yes"/>', true),
    way(823628714, [[school, -43.2509], [school + 0.0005, -43.2509], [school + 0.0005, -43.2503], [school, -43.2503]], '<tag k="amenity" v="school"/>', true),
  ].filter((w) => !skip.includes(w.id));
  const nodes = [...ways].sort((a, b) => (a.id % 1000) - (b.id % 1000)).flatMap((w) => w.points.map((p) => `<node id="${p.n}" version="1" lat="${p.lat}" lon="${p.lon}"/>`)).join('');
  const body = ways.sort((a, b) => a.id - b.id).map((w) => `<way id="${w.id}" version="1">${[...w.points, ...(w.closed ? [w.points[0]] : [])].map((p) => `<nd ref="${p.n}"/>`).join('')}${w.tags}</way>`).join('');
  return `<?xml version="1.0"?><osm version="0.6">${nodes}${body}</osm>`;
}

describe('Escenario 38: árboles estimados en el predio de Artes Visuales y Turismo', () => {
  it('exceptions.json lo lista como única excepción, con sus cuatro ways, motivo y confirmación', () => {
    const { wooded } = JSON.parse(read(join(CITY_DIR, 'bake', 'exceptions.json')));
    expect(wooded).toHaveLength(1);
    expect(wooded[0].sides).toEqual({ north: 823628708, east: 1460947371, south: 156538369, west: 823628714 });
    expect(wooded[0].reason).toBeTruthy();
    expect(wooded[0].confirmed).toMatch(/2026-12-25, persona responsable/);
  });

  it.skipIf(!existsSync(PY))('se arma con las cuatro líneas, deja libres calzada y vereda, y si falta una o no cierra se detiene', () => {
    const dir = mkdtempSync(join(tmpdir(), 'osm-'));
    try {
      const sides = [1460947371, 156538369, 823628708, 823628714];
      const cases = { whole: grounds(), none: grounds(sides), ...Object.fromEntries(sides.map((id) => [id, grounds([id])])), crossed: grounds([], -65.3085) }; // la escuela del otro lado de Mitre: las líneas se cruzan
      for (const [name, xml] of Object.entries(cases)) writeFileSync(join(dir, `${name}.osm`), xml);
      const out = python(`
import json, shapely, green
from geo import fwd
def read(name):
    try: return green.read(${JSON.stringify(dir)} + '/' + name + '.osm')[0]
    except SystemExit as e: return str(e)
(area_id, name, shape), = read('whole')
x, n = fwd([-65.309, -65.3093], [-43.2512, -43.2509])
print(json.dumps({'name': name, 'none': read('none'), 'bounds': shape.bounds, 'mitre': float(x[0]), 'street': float(n[0]),
  'inside': shape.contains(shapely.Point(x[1], n[1])), 'fails': [read(str(k)) for k in ${JSON.stringify(sides)} + ['crossed']]}))
`);
      expect(out.name).toBe('Predio de Artes Visuales y Turismo');
      expect(out.none).toEqual([]);
      expect(out.inside).toBe(true);
      // al menos 1,8 m de vereda más media calzada desde cada eje
      for (const gap of [out.mitre - out.bounds[2], out.bounds[1] - out.street]) {
        expect(gap).toBeGreaterThan(5);
        expect(gap).toBeLessThan(7);
      }
      for (const why of out.fails) expect(why).toContain('Predio de Artes Visuales y Turismo');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('registry/map.json y "About" dicen que son simulados y que el predio es conocimiento local', () => {
    const r = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'estimated-trees');
    const simulated: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.find((t: string) => /simulated/i.test(t));
    for (const text of [r.limitations, simulated]) expect(text).toMatch(/grounds[^.]*Artes Visuales[^.]*Dirección de Turismo[^.]*local knowledge/i);
  });

  // Un predio inventado de 1 ha con una franja que después se despeja y, a cada lado, el frente de un edificio
  const lot = `
import json, shapely, green, models
shape = shapely.box(0, 0, 100, 100)
clear = [(shapely.box(30, 0, 70, 100), 0.3)]
ahead = [shapely.box(0, 40, 40, 60), shapely.box(60, 40, 100, 60)]
area = green.Plot(1, 'Predio', shape, clear, ahead)
wooded = {'wooded': [{'name': 'Predio'}]}
source, heights, mapped = [(50.0, 50.0), (5.0, 5.0)], [6, 6], [(50.0, 10.0)]
`;

  it.skipIf(!existsSync(PY))('no planta donde después se quita y pone primero uno delante de cada edificio', () => {
    const out = python(`${lot}
new = green.estimate([area], [], source, heights, mapped, wooded)
pts = [(x, n) for x, n, _ in new]
import numpy as np
print(json.dumps({'removed': int(models.crowded(*clear[0], pts, np.array([h for _, _, h in new])).sum()),
  'first': [bool(ahead[k].contains(shapely.Point(pts[k]))) for k in (0, 1)],
  'near': min(shapely.distance(shapely.Point(a), shapely.Point(b)) for i, a in enumerate(pts) for j, b in enumerate(pts + source + mapped) if i != j),
  'same': new == green.estimate([area], [], source, heights, mapped, wooded)}))
`);
    expect(out.removed).toBe(0);
    expect(out.first).toEqual([true, true]);
    expect(out.near).toBeGreaterThanOrEqual(8);
    expect(out.same).toBe(true);
  });

  it.skipIf(!existsSync(PY))('con el tope al límite, repone justo los que se quitan de la franja', () => {
    const out = python(`${lot}
import numpy as np
# 92 juntos fuera de la franja: con los 3 de antes son 95, y faltan 5 para el tope
mapped += [(90 + 0.1 * (i % 10), 90 + 0.5 * (i // 10)) for i in range(92)]
new = green.estimate([area], [], source, heights, mapped, wooded)
tall = np.array(heights + [green.MAPPED_HEIGHT] * len(mapped))
gone = int(models.crowded(*clear[0], source + mapped, tall).sum())
print(json.dumps({'gone': gone, 'new': len(new), 'drawn': len(source + mapped) - gone + len(new)}))
`);
    expect(out).toEqual({ gone: 2, new: 7, drawn: 100 }); // los 5 que faltaban y los 2 quitados
  });

  describe.skipIf(!baked)('en el mapa generado', () => {
    const facts = () => python(`
import json, shapely, green, models
G = ${JSON.stringify(join(ROOT, '.geo', 'trelew'))}
areas, _ = green.read(G + '/osm/region.osm.pbf')
area = next(a for a in areas if a[1].startswith('Predio'))
plot = area[2]
rows, ways = models.sources(G)
named, streets = models.places(G)
mitre = streets['Mitre']
out = {'ring': list(plot.exterior.coords), 'inside': [], 'between': {}}
for kind in ('artes', 'turismo'):
    spec = models.load()[kind]
    block = models.locate(spec, rows, named)
    out['inside'].append(plot.contains(block))
    plan = models.plan(kind, spec, block, streets)
    # la franja que une el frente con su proyección sobre Mitre; en Artes Visuales, sin el ancho del hastial principal
    face = plan['facade']
    first = plan['fronts'][0][1] if kind == 'artes' else 0
    wall = [face.at(first, 0), face.at(face.length, 0)]
    foot = [mitre.interpolate(mitre.project(shapely.Point(p))) for p in wall]
    lane = shapely.MultiPoint([*wall, *foot]).convex_hull.difference(block)
    out['between'][kind] = list(max(shapely.get_parts(lane), key=lambda g: g.area).exterior.coords)
out['estimated'] = [t for t in json.load(open(G + '/canopy/estimated.json')) if plot.contains(shapely.Point(t[:2]))]
print(json.dumps(out))
`);
    let cached: ReturnType<typeof facts>;
    const data = () => (cached ??= facts());

    it('todos los estimados del predio quedan dibujados y llegan al tope', () => {
      const out = data();
      expect(out.inside).toEqual([true, true]);
      const trees = drawnTrees();
      const lost = out.estimated.filter(([x, n]: number[]) => !trees.some(([a, b]) => Math.hypot(a - x, b - n) < 0.1));
      expect(lost).toEqual([]);
      expect(trees.filter(([x, n]) => outside(x, n, out.ring) === 0)).toHaveLength(31); // 100 por hectárea plantable
    });

    it('queda al menos uno entre cada edificio y Mitre, y ningún estimado sobre calzada o vereda', () => {
      const out = data();
      const trees = drawnTrees();
      for (const [kind, lane] of Object.entries(out.between) as [string, [number, number][]][]) expect(trees.filter(([x, n]) => outside(x, n, lane) === 0).length, kind).toBeGreaterThan(0);
      // 27 vereda y 28 a 33 sendero, servicio y calles (tools/bake/bake.py)
      expect(drawnHits(out.estimated, (m) => m >= 27 && m <= 34).ground).toBe(0);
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
  it('exceptions.json lista los siete edificios falsos, con identificador, motivo y confirmación', () => {
    const list: { id: string; reason: string; confirmed: string }[] = JSON.parse(read(join(CITY_DIR, 'bake', 'exceptions.json'))).falseBuildings;
    expect(list.map((e) => e.id.slice(0, 8)).sort()).toEqual(['10a6f69a', '27d0c4ea', '428a8d52', '5240c007', '6b9e37ec', '722b0ac2', 'ff2d1129']);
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
  it.skipIf(!existsSync(PY))('avisa de la entrada de la lista que no tiene confirmación', () => {
    expect(inFixture(`
import contextlib, io
out = io.StringIO()
with contextlib.redirect_stderr(out): fixes.apply(G, [{'id': 'g1', 'reason': 'x'}, entry('g3')])
print(json.dumps(out.getvalue()))
`)).toMatch(/warning.*g1.*confirmed/);
  });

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
    expect(pitches.limitations).toMatch(/rectangle that encloses.*modified version of the CC BY 4\.0 data/);
    const about: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ');
    expect(about).toMatch(/football pitches.*approximate.*Google Open Buildings \(CC BY 4\.0/);
    expect(about).toMatch(/local knowledge/);
    expect(about).toMatch(/rectangle around that detection, a modified version/);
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

  it('Escenario 22: el total de edificios baja en siete y ninguno de los siete tiene techo dibujado', () => {
    expect(data().gone).toEqual(data().listed);
    expect(data().gone).toHaveLength(7);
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
    const light = new Set<string>();
    drawnHits(data().cemetery_points, (m) => m === 15, light);
    expect(light.size).toBeGreaterThanOrEqual(data().cemetery_points.length * 0.95);
  });
});

// Una cancha inventada de 60 x 38 m, girada, sobre un suelo alabeado que en partes tapa la superficie dibujada.
// El tile se escribe con el formato del motor y se le pasa el paso de las canchas.
const pitchFixture = `
import json, os, tempfile, numpy as np, shapely, shapely.affinity, codec, pitches
surface = shapely.affinity.rotate(shapely.box(100, 100, 160, 138), 30, origin=(130, 119))
ground = lambda x, n: 10 + 0.3 * np.sin(x / 9) + 0.25 * np.cos(n / 7)
OUT = tempfile.mkdtemp(); os.makedirs(OUT + '/g'); os.makedirs(OUT + '/b')
def tri(ring, mat, dz):
    v = np.array(ring, float)
    p = np.column_stack([np.round((v[:, 0] - 500) * 16), np.round((ground(v[:, 0], v[:, 1]) + dz) * 16), np.round(-(v[:, 1] - 500) * 16), np.zeros(3)]).astype('i2')
    return p, np.tile(np.array([mat, 128, 0, 7], 'u1'), (3, 1))
def mesh(tris):
    return np.concatenate([t[0] for t in tris]), np.concatenate([t[1] for t in tris]), np.arange(3 * len(tris), dtype='u2')
def cells(x0, x1, n0, n1, step, mat, dz):
    out = []
    for x in range(x0, x1, step):
        for n in range(n0, n1, step):
            a, b, c, d = (x, n), (x + step, n), (x + step, n + step), (x, n + step)
            out += [tri([a, b, c], mat, dz), tri([a, c, d], mat, dz)]
    return out
base = mesh(cells(64, 192, 64, 192, 16, 0, 0))
# encima: césped fuera de la cancha, la cancha (apoyada con otros triángulos) y, después, una calle lejos de ella
ring = list(surface.exterior.coords)
before = cells(10, 30, 10, 30, 10, 3, 0)
pitch = [tri([ring[0], ring[1], ring[2]], 4, 0), tri([ring[0], ring[2], ring[3]], 4, 0)]
after = cells(200, 220, 200, 220, 10, 30, 0)
over = mesh(before + pitch + after)
codec.write(OUT + '/g/0_0.bin', {}, {'bp': base[0], 'ba': base[1], 'bi': base[2], 'op': over[0], 'oa': over[1], 'oi': over[2]})
json.dump({'tiles': {'g': [[0, 0]], 'b': []}}, open(OUT + '/meta.json', 'w'))
`;
// pitches.plan() da el trazado; acá se muestrean puntos cada 1 m dentro de la cancha y a lo largo de las líneas
const highestGround = `
def highest_ground(out, tx, ty, outline):
    """El punto más alto del suelo dibujado bajo el contorno, medido cada metro."""
    base = pitches._triangles(pitches.read_tile(f'{out}/g/{tx}_{ty}.bin')[1], tx * 1000 + 500, ty * 1000 + 500)
    tree = shapely.STRtree(shapely.polygons(base[:, :, :2]))
    ring = np.asarray(shapely.segmentize(outline.exterior, 1.0).coords)
    return max(float(pitches._plane(base[tree.query(shapely.Point(q), predicate='intersects')[0]], *q)) for q in ring)
`;
const samples = `
def every_metre(g):
    x0, n0, x1, n1 = g.bounds
    return [[float(x), float(n), 0] for x in np.arange(x0, x1, 1.0) for n in np.arange(n0, n1, 1.0) if g.contains(shapely.Point(x, n))]
def along(lines, blocked):
    out = []
    for _, xy in lines:
        g = shapely.LineString(xy)
        out += [[p.x, p.y, 0] for p in (g.interpolate(s) for s in np.arange(0.5, g.length, 1.0)) if not blocked.intersects(p)]
    return out
`;

type Pt = [number, number, number];
type Sec = ReturnType<typeof decodeTile>['s'];
type Tiles = () => Iterable<{ tile: Sec; x: number; y: number }>;

// Los vértices de línea de un tile (material 33, ancho 1), en metros locales. El motor los pinta blancos solo en parte del
// recorrido de una pista: su posición a lo largo (cuarta componente de `op`, en cuartos de metro) es la del metro 45.
const lineVertices = ({ tile, x, y }: { tile: Sec; x: number; y: number }) => Array.from({ length: (tile.oa?.length ?? 0) / 4 }, (_, v) => v)
  .filter((v) => tile.oa[v * 4] === 33 && tile.oa[v * 4 + 2] === 1)
  .map((v) => ({ x: tile.op[v * 4] / 16 + x * 1000 + 500, n: -tile.op[v * 4 + 2] / 16 + y * 1000 + 500, along: tile.op[v * 4 + 3] }));
const inBounds = ({ x, n }: { x: number; n: number }, [west, south, east, north]: number[]) => x >= west && x <= east && n >= south && n <= north;

function decoded(file: string) {
  const z = gunzipSync(readFileSync(file));
  return decodeTile(z.buffer.slice(z.byteOffset, z.byteOffset + z.byteLength) as ArrayBuffer);
}
const tileAt = (file: string) => decoded(file).s;

// Altura dibujada más alta en cada punto, entre los triángulos que pasan `keep`; NaN donde no hay ninguno.
function heights(points: Pt[], source: Tiles, part: 'b' | 'o' | '', keep: (mat: number) => boolean) {
  const out = points.map(() => NaN);
  const [west, east, south, north] = [0, 0, 1, 1].map((axis, k) => (k % 2 ? Math.max : Math.min)(...points.map((p) => p[axis])));
  for (const { tile, x: tx, y: ty } of source()) {
    const p = tile[`${part}p`], a = tile[`${part}a`], idx = tile[`${part}i`];
    if (!p) continue;
    for (let i = 0; i < idx.length; i += 3) {
      if (!keep(a[idx[i] * 4])) continue;
      const [A, B, C] = [0, 1, 2].map((k) => { const v = idx[i + k] * 4; return [p[v] / 16 + tx * 1000 + 500, -p[v + 2] / 16 + ty * 1000 + 500, p[v + 1] / 16]; });
      const area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
      if (Math.abs(area) < 0.01) continue;
      const [x0, x1] = [Math.min(A[0], B[0], C[0]) - 0.1, Math.max(A[0], B[0], C[0]) + 0.1];
      const [n0, n1] = [Math.min(A[1], B[1], C[1]) - 0.1, Math.max(A[1], B[1], C[1]) + 0.1];
      if (x1 < west || x0 > east || n1 < south || n0 > north) continue;
      points.forEach(([px, pn], k) => {
        if (px < x0 || px > x1 || pn < n0 || pn > n1) return;
        const u = ((B[0] - px) * (C[1] - pn) - (B[1] - pn) * (C[0] - px)) / area;
        const v = ((C[0] - px) * (A[1] - pn) - (C[1] - pn) * (A[0] - px)) / area;
        if (u < -0.02 || v < -0.02 || u + v > 1.02) return;
        const z = u * A[2] + v * B[2] + (1 - u - v) * C[2];
        if (!(out[k] >= z)) out[k] = z;
      });
    }
  }
  return out;
}

// El travesaño de cada arco ([x, n, altura]) se dibuja a la altura del arco sobre el suelo base
function expectGoalHeights(goals: number[][]) {
  for (const [x, n, height] of goals) {
    const at: Pt[] = [[x, n, 0]];
    const rise = heights(at, () => each('b'), '', () => true)[0] - heights(at, () => each('g'), 'b', () => true)[0];
    expect(rise).toBeGreaterThan(height - 0.1);
    expect(rise).toBeLessThan(height + 0.3);
  }
}

// Puntos donde la superficie de `mat` no está dibujada, queda bajo el suelo base o a más de 0,3 m de él
function badHeights(points: Pt[], source: Tiles, mat: number) {
  expect(points.length).toBeGreaterThan(0);
  const base = heights(points, source, 'b', () => true), top = heights(points, source, 'o', (m) => m === mat);
  return points.map((p, k) => ({ x: p[0], n: p[1], gap: top[k] - base[k] })).filter((r) => !(r.gap > 0 && r.gap <= 0.3));
}

const triangles = (s: Sec, part: 'o' | 'b', mats: number[]) => {
  const out: string[] = [];
  for (let i = 0; i < s[`${part}i`].length; i += 3) {
    const v = [0, 1, 2].map((k) => s[`${part}i`][i + k]);
    if (mats.includes(s[`${part}a`][v[0] * 4])) out.push(v.map((j) => [...s[`${part}p`].slice(j * 4, j * 4 + 4), ...s[`${part}a`].slice(j * 4, j * 4 + 4)].join(',')).join(';'));
  }
  return out;
};

describe('Escenario 31: líneas y arcos de las canchas de fútbol', () => {
  const plan = (streets: string) => python(`
import json, shapely, pitches
surface = shapely.box(0, 0, 60, 38)
streets = ${streets}
lines, goals = pitches.plan(surface, streets)
drawn = pitches.painted(lines, surface, streets)
print(json.dumps({
  'names': sorted(n for n, _ in lines), 'outside': drawn.difference(surface.buffer(0.001)).area,
  'bounds': [round(v, 2) for v in drawn.bounds], 'on_street': drawn.intersection(shapely.union_all(streets)).area,
  'goals': [{'x': round(g['at'][0], 2), 'n': round(g['at'][1], 2), 'width': round(g['width'], 2), 'height': round(g['height'], 2)} for g in goals]}))
`);

  it.skipIf(!existsSync(PY))('borde, línea media, círculo y áreas dentro de la superficie, y dos arcos en los lados cortos', () => {
    const out = plan('[]');
    expect(out.names).toEqual(['area', 'area', 'boundary', 'circle', 'goal area', 'goal area', 'halfway']);
    expect(out.outside).toBeLessThan(0.001);
    expect(out.goals.map((g: { x: number; n: number }) => [g.x, g.n]).sort()).toEqual([[1, 19], [59, 19]].sort());
    for (const g of out.goals) {
      expect(g.width).toBeGreaterThanOrEqual(5);
      expect(g.width).toBeLessThanOrEqual(7.32);
      expect(g.height).toBeGreaterThanOrEqual(2);
      expect(g.height).toBeLessThanOrEqual(2.4);
    }
  });

  it.skipIf(!existsSync(PY))('una calle que tapa un costado deja las líneas y los arcos en la parte que se ve', () => {
    const out = plan('[shapely.box(-5, 35, 65, 40)]');
    expect(out.on_street).toBe(0);
    expect(out.bounds[3]).toBeLessThan(35);
    expect([out.bounds[0], out.bounds[2]]).toEqual([0.85, 59.15]); // el largo no se recorta
    expect(out.goals.map((g: { n: number }) => g.n)).toEqual([17.75, 17.75]);
  });

  it.skipIf(!existsSync(PY))('crea el tile de edificios de los arcos si no existe, lo suma a meta.json y repetir da lo mismo', () => {
    const [out, same] = python(`${pitchFixture}
import shutil
again = tempfile.mkdtemp(); shutil.copytree(OUT, again, dirs_exist_ok=True)
pitches.draw(OUT, [surface], []); pitches.draw(again, [surface], [])
read = lambda d, k: open(d + '/' + k + '/0_0.bin.gz', 'rb').read()
same = all(read(OUT, k) == read(again, k) for k in 'gb')
shutil.rmtree(again)
print(json.dumps([OUT, same]))
`);
    try {
      expect(same).toBe(true);
      expect(JSON.parse(read(join(out, 'meta.json'))).tiles.b).toEqual([[0, 0]]);
      expect(new Set(lineVertices({ tile: tileAt(join(out, 'g', '0_0.bin.gz')), x: 0, y: 0 }).map((v) => v.along))).toEqual(new Set([180]));
      const goals = tileAt(join(out, 'b', '0_0.bin.gz'));
      expect(goals.p.length / 4).toBeGreaterThan(0);
      expect(goals.info.length).toBe(0); // sin ficha ni nombre
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });

  it('registry/map.json y "About" dicen que líneas y arcos son estimados a partir de proporciones reglamentarias', () => {
    const records = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json')));
    const markings = records.find((r: { id: string }) => r.id === 'pitch-markings');
    expect(markings.class).toBe('simulated');
    expect(markings.limitations).toMatch(/estimated.*proportions of a regulation pitch/);
    const more: string[] = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more;
    expect(more.join(' ')).toMatch(/lines and goals[^.]*estimated[^.]*proportions of a regulation pitch/);
  });
});

describe('Escenario 34: el terreno no tapa las canchas ni corta sus líneas', () => {
  it.skipIf(!existsSync(PY))('la superficie y las líneas quedan sobre el suelo, a 0,3 m como máximo, y lo demás no cambia', () => {
    const [before, out, inside, onLines] = python(`${pitchFixture}
${samples}
import shutil
before = tempfile.mkdtemp(); shutil.copytree(OUT, before, dirs_exist_ok=True)
pitches.draw(OUT, [surface], [])
lines, _ = pitches.plan(surface, [])
print(json.dumps([before, OUT, every_metre(surface.buffer(-0.2)), along(lines, shapely.Polygon())]))
`);
    try {
      const [a, b] = [before, out].map((d) => tileAt(join(d, 'g', '0_0.bin.gz')));
      const only = (s: Sec): Tiles => () => [{ tile: s, x: 0, y: 0 }];
      // control: antes del paso el suelo sí tapaba parte de la cancha
      expect(badHeights(inside, only(a), 4).length).toBeGreaterThan(0);
      expect(badHeights(inside, only(b), 4)).toEqual([]);
      expect(badHeights(onLines, only(b), 33)).toEqual([]);
      expect(triangles(b, 'b', [0])).toEqual(triangles(a, 'b', [0]));
      expect(triangles(b, 'o', [3, 30])).toEqual(triangles(a, 'o', [3, 30]));
      // la cancha se sigue dibujando antes que la calle, y las líneas al final
      const order = [...b.oi].filter((_, i) => i % 3 === 0).map((v) => b.oa[v * 4]);
      expect(order.indexOf(4)).toBeLessThan(order.indexOf(30));
      expect(order.at(-1)).toBe(33);
    } finally {
      for (const d of [before, out]) rmSync(d, { recursive: true, force: true });
    }
  });
});

describe.skipIf(!baked)('Tramo 3 en el mapa generado', () => {
  const G = join(ROOT, '.geo', 'trelew');
  const facts = () => python(`
import json, numpy as np, shapely, fixes, pitches
${samples}
surfaces, streets = pitches.sources(${JSON.stringify(G)}, ${JSON.stringify(tiles)})
blocked = shapely.union_all(streets)
# las construcciones salen de los edificios de Overture, no del trazado
import duckdb
rows = duckdb.connect().execute("select wkb from '${G}/overture/building.parquet'").fetchall()
# se miran todos, pero solo se unen los que tocan una cancha: unir la ciudad entera tarda demasiado
shapes = fixes._shapes([r[0] for r in rows])
built = shapely.union_all(shapes[shapely.intersects(shapes, shapely.union_all(surfaces))])
out = []
for s in surfaces:
    lines, goals = pitches.plan(s, streets)
    rect = np.asarray(s.minimum_rotated_rectangle.exterior.coords)
    edge = dict(lines)['boundary']
    out.append({'inside': every_metre(s.buffer(-0.2)), 'lines': along(lines, blocked.buffer(0.3)), 'names': sorted(n for n, _ in lines),
      'long': float(max(np.linalg.norm(rect[1] - rect[0]), np.linalg.norm(rect[2] - rect[1]))), 'marked': float(np.linalg.norm(np.subtract(edge[1], edge[0]))),
      'built': float(s.buffer(-1).intersection(built).area),
      'bars': [[float(v) for v in np.mean(pitches.posts(g), axis=0)] + [g['height']] for g in goals]})
print(json.dumps({'pitches': out, 'bounds': [list(s.bounds) for s in surfaces], 'count': len(surfaces)}))
`);
  let cached: ReturnType<typeof facts>;
  const data = () => (cached ??= facts());
  const ground: Tiles = () => each('g');

  it('Escenario 34: en las tres canchas la superficie y las líneas quedan sobre el suelo base, a 0,3 m como máximo', () => {
    expect(data().count).toBe(3);
    for (const p of data().pitches) {
      expect(badHeights(p.inside, ground, 4)).toEqual([]);
      expect(badHeights(p.lines, ground, 33)).toEqual([]);
      // 27 es la vereda y 29 a 32 las calles, que se dibujan encima de la cancha
      expect(drawnHits(p.lines, (m) => m === 27 || (m >= 29 && m <= 32)).ground).toBe(0);
    }
  });

  it('Escenario 31: sin construcciones encima, las líneas de fondo y los arcos van a 1 m de cada extremo', () => {
    for (const p of data().pitches) {
      expect(p.built).toBe(0);
      expect(p.marked).toBeCloseTo(p.long - 2, 1);
    }
  });

  it('Escenario 31: cada una tiene todas sus líneas y dos arcos, y ninguna otra cancha cambia', () => {
    for (const p of data().pitches) {
      expect(p.names).toHaveLength(7);
      expect(p.bars).toHaveLength(2);
      expectGoalHeights(p.bars);
    }
    // las líneas nuevas (material de pista, ancho 0,25 m) solo están dentro de esas tres canchas
    const painted = [...each('g')].flatMap(lineVertices);
    const stray = painted.filter((v) => !data().bounds.some((b: number[]) => inBounds(v, b)));
    expect(painted.length).toBeGreaterThan(0);
    expect(stray).toEqual([]);
  });
});

// El Salón San David inventado con las medidas de los datos: las dos detecciones, el bloque de atrás y la torre vecina.
const salonFixture = `
import json, numpy as np, shapely, models
def turned(w, e, s, n):
    u = np.array((0.914, 0.406)); v = np.array((-0.406, 0.914))
    return shapely.Polygon([u * a + v * b for a, b in ((w, s), (e, s), (e, n), (w, n))])
detections = [turned(0, 9.8, 0, 8.7), turned(9.8, 15, 0, 8.7)]
F = np.array((0.914, 0.406)); V = np.array((-0.406, 0.914))
# la fachada oeste del bloque de atrás pasa 4,2 m más al oeste que las detecciones
at = lambda a, b: tuple(F * a + V * b)
back = shapely.Polygon([at(-4.2, -7), at(3, -6), at(14, -4), at(15.3, -40), at(-4.1, -42)])
spec = models.load()['salon']
`;

describe('Escenario 36: el Salón San David llega a la esquina', () => {
  it.skipIf(!existsSync(PY))('el frente mide 19,2 m, termina en la recta de la fachada oeste y se une al cuerpo de atrás', () => {
    const out = python(`${salonFixture}
p = models.outline(spec, detections, back)
west = shapely.LineString([at(-4.2, -7), at(-4.1, -42)])
a, b = np.array(west.coords)
off = lambda q: abs((b - a)[0] * (q - a)[1] - (b - a)[1] * (q - a)[0]) / np.linalg.norm(b - a)
print(json.dumps({'front': float(np.linalg.norm(p['ne'] - p['nw'])), 'off': float(off(p['nw'])), 'parts': len(shapely.get_parts(p['whole'])),
  'holes': len(p['whole'].interiors), 'gap': p['front'].distance(p['rear']), 'covers': p['whole'].buffer(0.01).covers(back),
  'tower': [models.width(p['west'], p), models.depth(p['west'], p)]}))
`);
    expect(out.front).toBeCloseTo(19.2, 0);
    expect(out.off).toBeLessThan(0.01);
    expect(out).toMatchObject({ parts: 1, holes: 0, gap: 0, covers: true });
    expect(out.tower[0]).toBeCloseTo(5, 1);
    expect(out.tower[1]).toBeGreaterThan(out.tower[0]);
  });

  it.skipIf(!existsSync(PY))('si el frente no mide lo previsto o el contorno pisa algo, el bake se detiene y nombra el salón', () => {
    const out = python(`${salonFixture}
def error(run):
    try: run(); return 'ok'
    except SystemExit as e: return str(e)
p = models.outline(spec, detections, back)
far = shapely.Polygon([at(-9, -7), at(3, -6), at(14, -4), at(15.3, -40), at(-9, -42)])
c = p['whole'].centroid
print(json.dumps([error(lambda: models.check(p, spec, {})), error(lambda: models.check(models.outline(spec, detections, far), spec, {})),
  error(lambda: models.check(p, spec, {'a street or sidewalk': [c.buffer(1)]})), error(lambda: models.check(p, spec, {'the tower': [c.buffer(1)]}))]))
`);
    expect(out[0]).toBe('ok');
    expect(out[1]).toMatch(/Salón San David.*front/);
    expect(out[2]).toMatch(/Salón San David.*street or sidewalk/);
    expect(out[3]).toMatch(/Salón San David.*tower/);
  });
});

describe('Escenario 27: el edificio no se encuentra', () => {
  it.skipIf(!existsSync(PY))('si falta un identificador o aparece más de una vez, el bake se detiene y no lo coloca', () => {
    const out = python(`${salonFixture}
def error(*args):
    try: models.find(*args); return 'ok'
    except SystemExit as e: return str(e)
d = spec['detections']
rows = {d[0]: ('Google Open Buildings', detections[0]), d[1]: ('Google Open Buildings', detections[1]), 'b': ('OpenStreetMap', back)}
ways = {spec['backWay']: back, spec['towerWay']: turned(16, 36, 0, 15)}
rows['t'] = ('OpenStreetMap', ways[spec['towerWay']])
print(json.dumps([error(spec, rows, ways), error(spec, {k: v for k, v in rows.items() if k != d[0]}, ways),
  error(spec, rows, {spec['towerWay']: ways[spec['towerWay']]}), error(spec, {**rows, 'again': rows['b']}, ways)]))
`);
    expect(out[0]).toBe('ok');
    for (const message of out.slice(1)) expect(message).toMatch(/Salón San David/);
  });
});

// Un tile inventado con el formato del motor: un suelo plano y los bloques que se pidan.
const tileHelpers = `
import os, tempfile, codec, models, pitches
OUT = tempfile.mkdtemp()
for k in 'gbml': os.makedirs(OUT + '/' + k)
def block(poly, h, rb):
    v = np.array([[x, n, z] for x, n in list(poly.exterior.coords)[:-1] for z in (0, h)])
    k = len(v) // 2
    t = [i for j in range(k) for i in (2 * j, 2 * ((j + 1) % k), 2 * j + 1, 2 * ((j + 1) % k), 2 * ((j + 1) % k) + 1, 2 * j + 1)]
    return v, np.array(t), rb, h
def tile(path, blocks, size, names, info):
    p, a, i, count = [], [], [], 0
    for v, t, rb, h in blocks:
        p.append(np.column_stack([np.round((v[:, 0] - size / 2) * 16), v[:, 2] * 16, np.round(-(v[:, 1] - size / 2) * 16), v[:, 2] * 8]).astype('i2'))
        a.append(np.tile(np.array((3, rb, h, 0), 'u1'), (len(v), 1))); i.append(t + count); count += len(v)
    secs = {'p': np.concatenate(p), 'a': np.concatenate(a), 'i': np.concatenate(i).astype('u2')}
    if info is not None: secs['info'] = np.array(info, 'i2')
    codec.write(path, {'names': names} if names else {}, secs)
flat = np.array([[x, n] for x, n in ((0, 0), (1000, 0), (1000, 1000), (0, 1000))])
bp = np.column_stack([(flat[:, 0] - 500) * 16, np.zeros(4), -(flat[:, 1] - 500) * 16, np.zeros(4)]).astype('i2')
codec.write(OUT + '/g/0_0.bin', {}, {'bp': bp, 'ba': np.zeros((4, 4), 'u1'), 'bi': np.array((0, 1, 2, 0, 2, 3), 'u2')})
json.dump({'tiles': {'g': [[0, 0]], 'b': [[0, 0]], 'm': [[0, 0]], 'l': [[0, 0]]}}, open(OUT + '/meta.json', 'w'))
`;

// El salón: sus bloques y un vecino a 0,5 m.
const tileFixture = `${salonFixture}${tileHelpers}
offset = np.array((300, 300))
moved = lambda g: shapely.transform(g, lambda c: c + offset)
detections = [moved(g) for g in detections]; back = moved(back)
tower = moved(turned(15.5, 35, -2, 9))
old = [block(g, 9, models.byte(g)) for g in [*detections, back]]
neighbour = block(tower, 25, 200)
record = lambda g, h, name: [*[round((v - 500) * 4) for v in g.bounds], 0, h * 4, name]
tile(OUT + '/b/0_0.bin', [*old, neighbour], 1000, ['', 'San David'], [*[record(g, 9, 0) for g in [*detections, back]], record(tower, 25, 1)])
tile(OUT + '/m/0_0.bin', [*old, neighbour], 1000, None, None)
tile(OUT + '/l/0_0.bin', [old[2], neighbour], 4000, None, None)
`;

describe('Escenario 26: el modelo reemplaza al bloque', () => {
  it.skipIf(!existsSync(PY))('quita los bloques, pone el modelo con su nombre y altura, no toca al vecino y repetir da lo mismo', () => {
    const out = python(`${tileFixture}
import shutil
again = tempfile.mkdtemp(); shutil.copytree(OUT, again, dirs_exist_ok=True)
plan = models.outline(spec, detections, back)
for d in (OUT, again): models.build(d, spec, plan, [*detections, back])
read = lambda d, k: pitches.read_tile(d + '/' + k + '/0_0.bin')
def kept(k, rb):
    s = read(OUT, k)[1]
    return int((s['a'][:, 1] == rb).sum())
head, s = read(OUT, 'b')
size = {'b': 1000, 'm': 1000, 'l': 4000}
out, tops = {}, {}
for k in 'bml':
    q = read(OUT, k)[1]
    mine = q['p'][q['a'][:, 1] == models.PAINT]
    x, n = mine[:, 0] / 16 + size[k] / 2, -mine[:, 2] / 16 + size[k] / 2
    far = shapely.distance(plan['whole'], shapely.points(x, n))
    tops[k] = [float(mine[:, 1].max() / 16), float(far.max())]
info = s['info'].reshape(-1, 7)
same = all(open(OUT + '/' + k + '/0_0.bin.gz', 'rb').read() == open(again + '/' + k + '/0_0.bin.gz', 'rb').read() for k in 'bml')
result = {'old': [kept(k, o[2]) for k in 'bml' for o in old], 'neighbour': [kept(k, 200) for k in 'bml'], 'tops': tops,
  'names': [head['names'][r[6]] for r in info], 'towerInfo': record(tower, 25, 1) in info.tolist(),
  'same': same}
for d in (OUT, again): shutil.rmtree(d)
print(json.dumps(result))
`);
    expect(out.old).toEqual(Array(9).fill(0));
    expect(out.neighbour).toEqual([8, 8, 8]);
    for (const k of ['b', 'm', 'l']) expect(out.tops[k][1]).toBeLessThanOrEqual(1.5);
    expect(out.tops.b[0]).toBeCloseTo(14, 0); // la punta de los mástiles
    expect(out.tops.m[0]).toBeCloseTo(11.5, 0);
    expect(out.names.filter((n: string) => n === 'Salón San David').length).toBeGreaterThan(0);
    expect(out.names.filter((n: string) => n !== 'Salón San David')).toEqual(['San David']);
    expect(out).toMatchObject({ towerInfo: true, same: true });
  });

  it.skipIf(!existsSync(PY))('las paredes lisas salen sin las sombras de ventana del motor', () => {
    // una pared es lisa cuando todo el triángulo lleva la misma v; las del cuerpo de atrás, con ventanas, no
    const walls: [number, number, number, number][] = python(`${tileFixture}
import shutil
models.build(OUT, spec, models.outline(spec, detections, back), [*detections, back])
found = set()
for k in 'bml':
    s = pitches.read_tile(OUT + '/' + k + '/0_0.bin')[1]
    p, a = s['p'].astype(float), s['a']
    for t in s['i'].reshape(-1, 3):
        n = np.cross(p[t[1], :3] - p[t[0], :3], p[t[2], :3] - p[t[0], :3])
        if a[t[0], 1] != models.PAINT or abs(n[1]) > 0.01 * np.linalg.norm(n) or len(set(p[t, 3])) > 1: continue
        found.add((int(a[t[0], 0]), int(a[t[0], 3]), int(a[t[0], 2]), float(p[t[0], 3] / 8)))
shutil.rmtree(OUT)
print(json.dumps(sorted(found)))
`);
    const brick = walls.filter(([style]) => style === 1);
    expect(brick.length).toBeGreaterThan(0);
    for (const wall of walls) expectSmooth(wall);
  });

  it.skipIf(!existsSync(PY))('en el salón, las ventanas del cuerpo de atrás no pasan de la primera planta', () => {
    const tops = python(`${tileFixture}
import shutil
models.build(OUT, spec, models.outline(spec, detections, back), [*detections, back])
s = pitches.read_tile(OUT + '/b/0_0.bin')[1]
p, a = s['p'], s['a']
tops = []
for t in s['i'].reshape(-1, 3):
    n = np.cross(p[t[1], :3].astype(float) - p[t[0], :3], p[t[2], :3].astype(float) - p[t[0], :3])
    if a[t[0], 1] == models.PAINT and abs(n[1]) <= 0.01 * np.linalg.norm(n) and len(set(p[t, 3].tolist())) > 1: tops.append(float(p[t, 1].max() / 16))
shutil.rmtree(OUT)
print(json.dumps(tops))
`);
    expect(tops.length).toBeGreaterThan(0);
    expect(Math.max(...tops)).toBeLessThanOrEqual(3.3);
  });
});

describe('Escenario 33: el Salón San David se ubica sin confundirlo con la torre', () => {
  it('las dos detecciones y el way 1553208790 figuran por identificador y confirmados', () => {
    const salon = JSON.parse(read(join(CITY_DIR, 'bake', 'models.json'))).salon;
    expect(salon.detections.map((i: string) => i.slice(0, 8))).toEqual(['45dff6b5', '39e42970']);
    expect([salon.backWay, salon.towerWay]).toEqual([1553208790, 841980685]);
    expect(salon.name).toBe('Salón San David');
    expect(salon.confirmed).toBeTruthy();
  });

  it('bake.sh corre models.py después de world.sh y antes de codec.py', () => {
    const src = read(RECIPE);
    expect(src.indexOf('bake/models.py')).toBeGreaterThan(src.indexOf('sh tools/bake/world.sh'));
    expect(src.indexOf('bake/models.py')).toBeLessThan(src.indexOf('$B/codec.py "$OUT"'));
  });
});

describe('Escenario 28: lo estimado se dice estimado', () => {
  it('registry/map.json tiene un registro "simulated" con contorno, fuentes, licencias y nombre por conocimiento local', () => {
    const records = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json')));
    const r = records.find((x: { id: string }) => x.id === 'modelled-buildings');
    expect(r.class).toBe('simulated');
    expect(r.limitations).toMatch(/heights, shapes and colours are estimated from photos and local knowledge/i);
    expect(r.limitations).toMatch(/front[^.]*join[^.]*estimated/i);
    expect(r.limitations).toMatch(/name[^.]*local knowledge/i);
    expect(r.license).toContain('CC BY 4.0');
    expect(r.license).toContain('ODbL');
  });

  it('"About" lo dice en inglés', () => {
    const about: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ');
    expect(about).toMatch(/Salón San David[^.]*heights, shape and colours are estimated from photos and local knowledge/);
    expect(about).toMatch(/Each of these outlines comes from OpenStreetMap, except[^.]*front[^.]*estimated/);
  });
});

describe.skipIf(!baked)('Tramo 4 en el mapa generado', () => {
  const G = join(ROOT, '.geo', 'trelew');
  const facts = () => python(`
import json, shapely, numpy as np, models
spec = models.load()['salon']
rows, ways = models.sources(${JSON.stringify(G)})
detections, rear, _ = models.find(spec, rows, ways)
plan = models.outline(spec, detections, rear)
replaced = [*detections, rear]
# otros edificios cercanos a los que el motor dio el mismo byte de color que al modelo
others = [g for _, g in rows.values() if models.byte(g) == models.PAINT and g.distance(plan['whole']) < 100
          and not any(g.equals(r) for r in replaced)]
# cada 1 m dentro de los tres bloques reemplazados, lejos del borde
def every_metre(poly):
    x0, n0, x1, n1 = poly.bounds
    return [[float(x), float(n), 0] for x in np.arange(x0, x1, 1.0) for n in np.arange(n0, n1, 1.0) if poly.buffer(-0.5).contains(shapely.Point(x, n))]
old = [{'byte': models.byte(g), 'bounds': list(g.bounds), 'ring': list(g.minimum_rotated_rectangle.buffer(0.3).exterior.coords)} for g in replaced]
obstacles = models.obstacles(${JSON.stringify(G)}, ${JSON.stringify(tiles)}, spec, plan, rows, ways)
whole = plan['whole']
hit = {k: float(sum(whole.intersection(g).area for g in v)) for k, v in obstacles.items()}
print(json.dumps({'ring': list(whole.exterior.coords), 'hit': hit, 'front': float(np.linalg.norm(plan['ne'] - plan['nw'])),
  'inside': every_metre(whole), 'paint': models.PAINT, 'old': old,
  # cuánto se mete el cuerpo de atrás al norte del fondo del frente, por donde van las torres
  'spill': max(float((np.array(q) - plan['sw']) @ plan['v']) for q in plan['rear'].exterior.coords),
  'others': [list(g.minimum_rotated_rectangle.buffer(2.7).exterior.coords) for g in others]}))
`);
  let cached: ReturnType<typeof facts>;
  const data = () => (cached ??= facts());
  // vértices dibujados a menos de 100 m del contorno, con su byte de color
  function* drawn(kind: 'b' | 'm' | 'l') {
    const [cx, cn] = data().ring[0];
    for (const v of vertices(kind)) if (Math.hypot(v.x - cx, v.n - cn) < 100) yield v;
  }
  // vértices del modelo, por su byte de color (salvo los de otros edificios con el mismo), y registros del mapa
  const salon = () => {
    const mine: [number, number, number][] = [];
    for (const { x, n, z, byte } of drawn('b'))
      if (byte === data().paint && data().others.every((ring: [number, number][]) => outside(x, n, ring) > 0)) mine.push([x, n, z]);
    return { mine, records: mapRecords() };
  };

  it('Escenario 36: el frente mide 19,2 m y el contorno no pisa calzadas, veredas, la torre ni otros edificios', () => {
    expect(Math.abs(data().front - 19.2)).toBeLessThanOrEqual(0.5);
    for (const [what, area] of Object.entries(data().hit)) expect(area, what).toBeLessThan(0.05);
    expect(drawnHits(data().inside, (m) => m === 27 || (m >= 29 && m <= 32)).ground).toBe(0);
  });

  it('Escenario 36: el cuerpo de atrás llega hasta el frente y no levanta paredes sobre el lado de la torre', () => {
    expect(Math.abs(data().spill)).toBeLessThanOrEqual(0.01);
  });

  it('Escenario 33: aparece con su nombre, sin bloques superpuestos, y la torre conserva nombre y altura', () => {
    const { records } = salon();
    expect(records.filter((r) => r.name === 'Salón San David').length).toBeGreaterThan(1);
    expect(records.filter((r) => r.name === 'San David').map((r) => r.height)).toEqual([25]);
    // ni geometría ni registros de los tres bloques reemplazados
    const old: { byte: number; bounds: number[]; ring: [number, number][] }[] = data().old;
    for (const block of old) {
      expect(block.byte).not.toBe(data().paint);
      expect(records.filter((r) => r.box.every((v, k) => Math.abs(v - block.bounds[k]) <= 0.25))).toEqual([]);
      for (const kind of ['b', 'm', 'l'] as const)
        expect([...drawn(kind)].filter((v) => v.byte === block.byte && outside(v.x, v.n, block.ring) === 0), kind).toEqual([]);
    }
  });

  it('Escenario 26: su punto más alto es el del mástil y ningún vértice sale más de 1,5 m del contorno', () => {
    const { mine } = salon();
    const zs = mine.map((v) => v[2]);
    expect(Math.max(...mine.map(([x, n]) => outside(x, n, data().ring)))).toBeLessThanOrEqual(1.5);
    // la base es la altura del suelo en el frente; los muros bajan hasta 4 m por debajo de ella
    expect(Math.abs(Math.max(...zs) - Math.min(...zs) - 4 - 14)).toBeLessThanOrEqual(0.5);
  });
});

// Capilla y Municipalidad inventadas, con las medidas de los datos: la capilla mira a una calle al este y la
// municipalidad hace esquina entre una calle al sur y otra al oeste.
const chapelFixture = `
import json, math, shutil, numpy as np, shapely, models
U = np.array((0.914, 0.406)); V = np.array((-0.406, 0.914))
at = lambda a, b: tuple(np.array((300.0, 300.0)) + U * a + V * b)
box = lambda w, e, s, n: shapely.Polygon([at(w, s), at(e, s), at(e, n), at(w, n)])
line = lambda p, q: shapely.LineString([at(*p), at(*q)])
specs = models.load()
chapel, hall = box(-11, 11, -5.2, 5.2), box(60, 86, -9.5, 9.5)
streets = {'Belgrano': line((28, -60), (28, 60)), 'San Martín': line((30, -22), (130, -22)), 'Rivadavia': line((47, -60), (47, 60))}
cases = {'capilla': chapel, 'municipalidad': hall}
`;

const modelTiles = `${chapelFixture}${tileHelpers}
old = {'capilla': block(chapel, 8, 30), 'municipalidad': block(hall, 8, 60)}
neighbour = block(box(11.5, 16, -5, 5), 6, 200)
record = lambda g, h, name: [*[round((v - 500) * 4) for v in g.bounds], 0, h * 4, name]
old = {k: (v[0], v[1], models.byte(cases[k]), v[3]) for k, v in old.items()}
everything = [*old.values(), neighbour]
tile(OUT + '/b/0_0.bin', everything, 1000, ['', 'Capilla Tabernacl', 'Municipalidad de Trelew'],
  [record(chapel, 8, 1), record(hall, 8, 2), record(box(11.5, 16, -5, 5), 6, 0)])
tile(OUT + '/m/0_0.bin', everything, 1000, None, None)
tile(OUT + '/l/0_0.bin', [old['municipalidad'], neighbour], 4000, None, None)
def run(d):
    plans = {k: models.plan(k, specs[k], g, streets) for k, g in cases.items()}
    for k, p in plans.items(): models.build(d, specs[k], p, [cases[k]])
    return plans
`;

// las piezas de un modelo vistas desde su frente: s a lo largo desde el medio, d hacia afuera y z sobre el suelo
const facePieces = (kind: 'capilla' | 'municipalidad') => python(`${chapelFixture}
spec = specs['${kind}']
p = models.plan('${kind}', spec, cases['${kind}'], streets)
a, b = np.array(p['face'])
along = (b - a) / np.linalg.norm(b - a); ahead = np.array((-along[1], along[0]))
mid = np.linalg.norm(b - a) / 2
pieces = []
for verts, tris, style, tint, top, v, far in models.parts(p, spec, 0):
    s = (verts[:, :2] - a) @ along - mid; d = (verts[:, :2] - a) @ ahead
    # como quedan en el tile, en pasos de 1/16 m: cuánto se desvía del muro cada triángulo de la cara de adelante
    q = np.round(verts * 16) / 16
    cap = [t for t in tris if np.ptp(d[t]) < 0.07 and d[t].min() > d.max() - 0.07]
    normals = [np.cross(q[j] - q[i], q[k] - q[i]) for i, j, k in cap]
    tilt = [math.degrees(math.acos(min(1.0, abs(float(n[:2] @ ahead)) / np.linalg.norm(n)))) for n in normals if np.linalg.norm(n) > 0]
    pieces.append({'points': np.column_stack([s, d, verts[:, 2]]).tolist(), 'style': style, 'tint': tint, 'top': top, 'v': v,
                   'tilt': max(tilt, default=0.0)})
print(json.dumps({'pieces': pieces, 'mid': float(mid), 'h': {k: e['value'] for k, e in spec['values'].items()},
                  'styles': {'wood': models.WOOD}, 'white': models.WHITE, 'glass': models.GLASS}))
`);
type Piece = { points: Pt[]; style: number; tint: number; top: number; v: number; tilt: number };
const span = (piece: Piece, axis: 0 | 1 | 2) => {
  const values = piece.points.map((q) => q[axis]);
  return [Math.min(...values), Math.max(...values)];
};

describe('Escenario 27: un edificio que se ubica por su nombre', () => {
  it.skipIf(!existsSync(PY))('si no aparece o aparece más de una vez, el bake se detiene, lo nombra y no lo coloca', () => {
    const out = python(`${chapelFixture}
def error(rows, named):
    try: models.locate(specs['capilla'], rows, named); return 'ok'
    except SystemExit as e: return str(e)
rows = {'a': ('OpenStreetMap', chapel), 'h': ('OpenStreetMap', hall)}
name = 'Capilla Tabernacl'
print(json.dumps([error(rows, {name: [chapel]}), error(rows, {}), error(rows, {name: [chapel, hall]}),
  error({'h': rows['h']}, {name: [chapel]}), error({**rows, 'again': rows['a']}, {name: [chapel]})]))
`);
    expect(out[0]).toBe('ok');
    for (const message of out.slice(1)) expect(message).toMatch(/Capilla Tabernacl/);
  });

  it.skipIf(!existsSync(PY))('si falta una calle, el bake se detiene y nombra el edificio y la calle', () => {
    const out = python(`${chapelFixture}
def error(kind, missing):
    try: models.plan(kind, specs[kind], cases[kind], {k: v for k, v in streets.items() if k != missing}); return 'ok'
    except SystemExit as e: return str(e)
print(json.dumps([error('capilla', 'Belgrano'), error('municipalidad', 'San Martín'), error('municipalidad', 'Rivadavia')]))
`);
    expect(out[0]).toMatch(/Capilla Tabernacl.*Belgrano/);
    expect(out[1]).toMatch(/Municipalidad de Trelew.*San Martín/);
    expect(out[2]).toMatch(/Municipalidad de Trelew.*Rivadavia/);
  });
});

describe('Escenario 26: la capilla y la municipalidad reemplazan a su bloque', () => {
  it.skipIf(!existsSync(PY))('quitan el bloque, ponen el modelo con su nombre y altura, no tocan al vecino y repetir da lo mismo', () => {
    const out = python(`${modelTiles}
again = tempfile.mkdtemp(); shutil.copytree(OUT, again, dirs_exist_ok=True)
plans = run(OUT); run(again)
size = {'b': 1000, 'm': 1000, 'l': 4000}
read = lambda d, k: pitches.read_tile(d + '/' + k + '/0_0.bin')
result = {'old': [], 'neighbour': [], 'tops': {}, 'far': {}}
for k in 'bml':
    q = read(OUT, k)[1]
    result['neighbour'].append(int((q['a'][:, 1] == 200).sum()))
    x, n = q['p'][:, 0] / 16 + size[k] / 2, -q['p'][:, 2] / 16 + size[k] / 2
    for name, g in cases.items():
        result['old'].append(int((q['a'][:, 1] == models.byte(g)).sum()))
        near = shapely.distance(g, shapely.points(x, n))
        mine = (near < 6) & (q['a'][:, 1] != 200)
        if not mine.any(): continue
        result['tops'][k + ' ' + name] = float(q['p'][mine, 1].max() / 16)
        result['far'][k + ' ' + name] = float(near[mine].max())
head, s = read(OUT, 'b')
result['names'] = sorted(set(head['names'][r[6]] for r in s['info'].reshape(-1, 7)))
result['same'] = all(open(OUT + '/' + k + '/0_0.bin.gz', 'rb').read() == open(again + '/' + k + '/0_0.bin.gz', 'rb').read() for k in 'bml')
for d in (OUT, again): shutil.rmtree(d)
print(json.dumps(result))
`);
    expect(out.old).toEqual(Array(6).fill(0));
    expect(out.neighbour).toEqual([8, 8, 8]);
    for (const far of Object.values(out.far)) expect(far).toBeLessThanOrEqual(1.5);
    expect(out.tops['b capilla']).toBeCloseTo(7.5, 0);
    expect(out.tops['b municipalidad']).toBeCloseTo(11, 0); // la punta del mástil
    expect(out.tops['m municipalidad']).toBeCloseTo(8, 0);
    // de lejos el motor no guarda las construcciones chicas y bajas: la capilla no estaba y no se agrega
    expect(out.tops['l municipalidad']).toBeCloseTo(8, 0);
    expect(out.tops['l capilla']).toBeUndefined();
    expect(out.names).toEqual(['', 'Capilla Tabernacl', 'Municipalidad de Trelew']);
    expect(out.same).toBe(true);
  });

  it.skipIf(!existsSync(PY))('la capilla mira a Belgrano y el frente de la municipalidad es una ochava hacia la esquina', () => {
    const out = python(`${chapelFixture}
plans = {k: models.plan(k, specs[k], g, streets) for k, g in cases.items()}
c, m = plans['capilla'], plans['municipalidad']
corner = shapely.Point(at(60, -9.5))
a, b = np.array(m['face'])
along = (b - a) / np.linalg.norm(b - a)
print(json.dumps({'chapel': [float(streets['Belgrano'].distance(shapely.Point(p))) for p in c['face']],
  'face': float(np.linalg.norm(b - a)), 'slant': [float(abs(along @ U)), float(abs(along @ V))],
  'cut': float(corner.distance(m['whole'])), 'inside': float(m['whole'].difference(hall).area), 'area': float(m['whole'].area)}))
`);
    for (const d of out.chapel) expect(d).toBeCloseTo(17, 1);
    expect(out.face).toBeCloseTo(11.5, 1);
    for (const s of out.slant) expect(s).toBeCloseTo(Math.SQRT1_2, 2);
    expect(out.cut).toBeCloseTo(5.75, 1);
    expect(out.inside).toBeLessThan(0.01);
    expect(out.area).toBeCloseTo(26 * 19 - 11.5 ** 2 / 4, 0);
  });

  it.skipIf(!existsSync(PY))('las paredes de la capilla salen lisas y sin sombras: ninguna lleva ventanas del motor', () => {
    const out = python(`${modelTiles}
plans = run(OUT)
s = pitches.read_tile(OUT + '/b/0_0.bin')[1]
p, a = s['p'].astype(float), s['a']
walls, plain = 0, set()
for t in s['i'].reshape(-1, 3):
    n = np.cross(p[t[1], :3] - p[t[0], :3], p[t[2], :3] - p[t[0], :3])
    if a[t[0], 1] != models.CHAPEL or abs(n[1]) > 0.01 * np.linalg.norm(n): continue
    if len(set(p[t, 3])) > 1: walls += 1
    else: plain.add((int(a[t[0], 0]), int(a[t[0], 3]), int(a[t[0], 2]), float(p[t[0], 3] / 8)))
shutil.rmtree(OUT)
print(json.dumps({'walls': walls, 'plain': sorted(plain)}))
`);
    expect(out.walls).toBe(0);
    expect(out.plain.length).toBeGreaterThan(0);
    for (const wall of out.plain as number[][]) {
      expectSmooth(wall as [number, number, number, number]);
      expect(wall[2], `alto de la pared lisa en el tile: ${wall}`).toBeLessThanOrEqual(8); // nada en la capilla pasa de 8 m
    }
  });

  it.skipIf(!existsSync(PY))('la capilla tiene puerta de madera, una ventana a cada lado y tres angostas en cada costado', () => {
    const out = python(`${chapelFixture}
p = models.plan('capilla', specs['capilla'], chapel, streets)
glass, doors = {'front': [], 'north': [], 'south': []}, []
for verts, tris, style, tint, top, v, far in models.parts(p, specs['capilla'], 0):
    c = verts[:, :2].mean(axis=0) - np.array((300.0, 300.0))
    side = 'front' if c @ U > 10.5 else 'north' if c @ V > 0 else 'south'
    width = float(max(np.ptp(verts[:, :2] @ U), np.ptp(verts[:, :2] @ V)))
    if tint == models.GLASS: glass[side].append([round(width, 2), float(c @ U)])
    if style == models.WOOD: doors.append([round(width, 2), side])
print(json.dumps({'glass': glass, 'doors': doors}))
`);
    expect(out.doors).toHaveLength(1);
    expect(out.doors[0][1]).toBe('front');
    expect(out.glass.front).toHaveLength(2);
    for (const [width] of out.glass.front) expect(width).toBeLessThan(out.doors[0][0]);
    for (const side of ['north', 'south']) {
      const windows: [number, number][] = out.glass[side];
      expect(windows).toHaveLength(3);
      const along = windows.map((w) => w[1]).sort((a, b) => a - b);
      for (const [width] of windows) expect(width).toBeLessThan(0.8); // angostas
      for (const k of [0, 1]) expect(along[k + 1] - along[k]).toBeGreaterThan(4); // separadas
    }
  });

  it.skipIf(!existsSync(PY))('la municipalidad: escalinata en el tramo central, balcón un poco más ancho sobre dos ménsulas y columnas con pedestal', () => {
    const out = facePieces('municipalidad');
    const boxes: number[][] = (out.pieces as Piece[]).map((p) => [...span(p, 0), ...span(p, 1), ...span(p, 2)]);
    const columns: number[] = out.h.columns, inner = Math.min(...columns.map(Math.abs));
    const [bottom, lintel, depth] = out.h.gallery;
    // lo que pasa por delante de la galería y no sube más que un antepecho es la escalinata
    const stairs = boxes.filter((b) => b[3] > depth + 0.5 && b[5] <= out.h.floor + 0.4);
    expect(stairs.length).toBeGreaterThanOrEqual(5); // tres escalones y dos laterales
    for (const b of stairs) expect(Math.max(-b[0], b[1])).toBeLessThan(inner - 0.3);
    const pedestals = boxes.filter((b) => b[4] < 0 && Math.abs(b[5] - out.h.floor - out.h.pedestal) < 0.01 && b[1] - b[0] < 1);
    expect(pedestals).toHaveLength(4);
    const consoles = boxes.filter((b) => b[1] - b[0] < 0.5 && b[4] >= bottom && b[5] <= out.h.balcony[2] - 0.29 && b[3] > depth + 0.3);
    expect(consoles).toHaveLength(2);
    expect(lintel).toBeCloseTo(out.h.cornice, 5); // el dintel recto sigue la línea de la cornisa
    const half = out.h.balcony[0];
    expect(half).toBeGreaterThan(inner);
    expect(half).toBeLessThan(inner + 0.8);
    expect(out.h.balcony[3]).toBeGreaterThanOrEqual(out.h.parapet - 0.1); // el balcón lleva su parapeto, a la altura del resto
  });

  it.skipIf(!existsSync(PY))('la municipalidad tiene tres arcos iguales de medio punto, cada uno con su marco color madera', () => {
    const out = facePieces('municipalidad');
    const floor = out.h.floor;
    const openings: [number, number, number][] = out.h.openings;
    const glass: Piece[] = out.pieces.filter((p: Piece) => p.tint === out.glass);
    const frames: Piece[] = out.pieces.filter((p: Piece) => p.style === out.styles.wood && p.tint === 0);
    expect(openings).toHaveLength(3);
    expect(new Set(openings.map(([, w, spring]) => `${w} ${spring}`)).size).toBe(1);
    expect(glass).toHaveLength(3);
    expect(frames).toHaveLength(3);
    for (const [k, [offset, width, spring]] of openings.entries()) {
      const [pane, frame] = [glass[k], frames[k]];
      for (const [piece, w] of [[pane, width], [frame, width + 0.36]] as const) {
        expect((span(piece, 0)[0] + span(piece, 0)[1]) / 2).toBeCloseTo(offset, 1);
        expect(span(piece, 0)[1] - span(piece, 0)[0]).toBeCloseTo(w, 0);
        expect(span(piece, 2)[1]).toBeCloseTo(spring + w / 2, 5); // medio punto: sube la mitad del ancho
        // todo lo que queda sobre el arranque está sobre una media circunferencia
        const head = piece.points.filter((q) => q[2] > spring + 0.01);
        expect(head.length).toBeGreaterThan(5);
        for (const [s, , z] of head) expect(Math.abs(Math.hypot(s - offset, z - spring) - w / 2)).toBeLessThan(0.1);
      }
      expect(span(pane, 2)[0]).toBeCloseTo(floor, 5);
      // el vidrio asoma delante del marco, que lo rodea
      expect(span(pane, 1)[1]).toBeGreaterThan(span(frame, 1)[1] + 0.1);
      expectSmooth([frame.style, frame.tint, frame.top, frame.v]);
    }
  });

  it.skipIf(!existsSync(PY))('la municipalidad tiene un balcón curvo en el centro, con su losa y su parapeto', () => {
    const out = facePieces('municipalidad');
    const [, lintel, depth] = out.h.gallery;
    const [half, reach, deck, rail] = out.h.balcony;
    const at = (z0: number, z1: number) =>
      (out.pieces as Piece[]).filter((p) => Math.abs(span(p, 2)[0] - z0) < 0.01 && Math.abs(span(p, 2)[1] - z1) < 0.01);
    // la losa: de lado a lado del balcón, desde el muro hasta lo más saliente de la curva
    const slabs = at(lintel, deck).filter((p) => span(p, 1)[1] > depth + 0.5);
    expect(slabs).toHaveLength(1);
    const [left, right] = span(slabs[0], 0);
    expect(left).toBeCloseTo(-half, 1);
    expect(right).toBeCloseTo(half, 1);
    expect(span(slabs[0], 1)[1]).toBeCloseTo(reach, 1);
    const curve = slabs[0].points.filter((q) => q[1] > depth + 0.05);
    expect(new Set(curve.map((q) => q[1].toFixed(2))).size).toBeGreaterThan(3); // curvo, no recto
    for (const [s, d] of curve) expect((s / half) ** 2 + ((d - depth + 0.1) / (reach - depth + 0.1)) ** 2).toBeCloseTo(1, 1);
    // el parapeto, sobre la losa, sigue todo el borde
    const parapet = at(deck, rail).filter((p) => span(p, 0)[0] >= -half - 0.2 && span(p, 0)[1] <= half + 0.2);
    expect(parapet.length).toBeGreaterThanOrEqual(10);
    expect(Math.max(...parapet.map((p) => span(p, 1)[1]))).toBeCloseTo(reach, 1);
  });

  it.skipIf(!existsSync(PY))('la capilla tiene el borde blanco en los dos faldones del hastial', () => {
    const out = facePieces('capilla');
    const { eave, ridge, trim } = out.h;
    const edges = (out.pieces as Piece[]).filter((p) => p.tint === out.white && Math.abs(span(p, 2)[0] - (eave - trim)) < 0.01);
    expect(edges).toHaveLength(2);
    const [south, north] = edges.sort((a, b) => span(a, 0)[0] - span(b, 0)[0]);
    for (const [edge, from, to] of [[south, -out.mid, 0], [north, 0, out.mid]] as const) {
      expect(span(edge, 0)[0]).toBeCloseTo(from, 1);
      expect(span(edge, 0)[1]).toBeCloseTo(to, 1);
      expect(span(edge, 2)[1]).toBeCloseTo(ridge + 0.05, 5);
      expect(span(edge, 1)[1]).toBeGreaterThan(0.1); // delante del muro
      expectSmooth([edge.style, edge.tint, edge.top, edge.v]);
    }
  });

  it.skipIf(!existsSync(PY))('la hoja de la puerta de la capilla queda casi plana en el tile, sin cuñas marcadas', () => {
    // el tile redondea a 1/16 m: cortada en abanico desde una esquina, algún triángulo se inclina más de 20 grados
    const out = facePieces('capilla');
    const doors = (out.pieces as Piece[]).filter((p) => p.style === out.styles.wood);
    expect(doors).toHaveLength(1);
    expect(doors[0].tilt).toBeLessThan(10);
  });
});

describe('Escenario 28: la capilla y la municipalidad también se dicen estimadas', () => {
  const about = () => JSON.parse(read(join(CITY_DIR, 'city.json'))).text;

  it('registry/map.json las nombra, con la ochava como contorno estimado', () => {
    const r = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'modelled-buildings');
    for (const name of ['Salón San David', 'Capilla Tabernacl', 'Municipalidad de Trelew']) expect(r.coverage).toContain(name);
    expect(r.limitations).toMatch(/cut corner[^.]*Municipalidad[^.]*estimated/i);
  });

  it('"About" lo dice en inglés y en palabras simples', () => {
    const more: string = about().more.join(' ');
    expect(more).toMatch(/Capilla Tabernacl[^.]*Municipalidad de Trelew[^.]*simplified models[^.]*estimated from photos and local knowledge/);
    expect(more).toMatch(/cut corner[^.]*Municipalidad[^.]*estimated/);
    expect(more).toContain('near Juan Manuel de Rosas street');
  });

  it('la ficha habla de modelos simplificados sin dar ejemplos', () => {
    expect(about().buildingRest).toMatch(/Some buildings and landmarks are simplified models, with estimated shapes and heights: see About\./);
  });

  it('cada valor de los modelos dice su origen y que es estimado', () => {
    const specs = JSON.parse(read(join(CITY_DIR, 'bake', 'models.json')));
    expect(Object.keys(specs)).toEqual(['salon', 'capilla', 'municipalidad', 'banco', 'glorieta', 'artes', 'regional', 'turismo', 'catedral',
      'huracan-sudoeste', 'huracan-noroeste', 'racing-central', 'racing-noroeste', 'racing-noreste', 'racing-sudeste', 'racing-sur', 'racing-oeste', 'centro', 'encuentro', 'dinosaurio']);
    expect(Object.keys(specs.salon.values).length).toBeGreaterThan(5);
    type Value = { origin: string; estimated: boolean };
    // el frente de la glorieta y de los museos va fuera de "values", pero también es un valor estimado
    for (const [key, spec] of Object.entries(specs) as [string, { values: Record<string, Value>; frontBearing?: Value }][])
      for (const v of [...Object.values(spec.values), ...(spec.frontBearing ? [spec.frontBearing] : [])]) {
        // las proporciones de un animal salen de su anatomía: solo en la escultura
        const origins = ['photo', 'local knowledge', ...(key === 'dinosaurio' ? ['anatomy'] : [])];
        expect([v.estimated, origins.includes(v.origin)]).toEqual([true, true]);
      }
  });
});

// Banco inventado con las medidas del plano aprobado: u a lo largo de 25 de Mayo (desde el extremo oeste) y v hacia el fondo.
const bankFixture = `${chapelFixture}
UB = np.array((0.915, 0.403)); VB = np.array((0.403, -0.915))
uv = lambda u, v: tuple(np.array((500.0, 600.0)) + UB * u + VB * v)
bank = shapely.Polygon([uv(0, 0), uv(43, 0), uv(47.7, 4.2), uv(47.7, 30.8), uv(0, 30.8)])
streets = {'25 de Mayo': shapely.LineString([uv(-100, -10), uv(58, -10)]), 'Avenida Fontana': shapely.LineString([uv(58, -10), uv(58, 130)])}
spec = specs['banco']
plan = models.plan('banco', spec, bank, streets)
pieces = models.parts(plan, spec, 0)
local = lambda p: np.column_stack([(p[:, :2] - np.array((500.0, 600.0))) @ UB, (p[:, :2] - np.array((500.0, 600.0))) @ VB, p[:, 2]])
def cross(verts, t):
    return np.cross(verts[t[1]] - verts[t[0]], verts[t[2]] - verts[t[0]])
`;

// cada pieza, vista en u, v y z
const bankPieces = () => python(`${bankFixture}
out = []
for verts, tris, style, tint, top, v, far in pieces:
    normals = [cross(verts, t) for t in tris]
    flat = [n / np.linalg.norm(n) for n in normals if np.linalg.norm(n) > 1e-9]
    # hacia dónde mira la pieza entera: una cara vertical tiene todos sus triángulos a menos de 1 grado de ahí
    facing = sum((n if n @ normals[0] > 0 else -n for n in normals), np.zeros(3))
    facing = facing / max(np.linalg.norm(facing), 1e-9)
    upright = bool(flat) and all(abs(n[2]) < 0.01 and abs(n @ facing) > math.cos(math.radians(1)) for n in flat)
    # como queda en el tile, en pasos de 1/16 m: cuánto se desvía del plano cada triángulo de una cara vertical
    q = np.round(verts * 16) / 16
    tilt = 0.0
    if upright:
        for t in tris:
            n = cross(q, t)
            if np.linalg.norm(n) > 1e-9:
                tilt = max(tilt, math.degrees(math.acos(min(1.0, abs(float(n @ facing)) / np.linalg.norm(n)))))
    out.append({'points': local(verts).tolist(), 'style': style, 'tint': tint, 'top': top, 'v': v, 'far': far, 'tilt': tilt,
                'up': max((abs(float(n[2])) for n in flat), default=0.0), 'flat': upright})
print(json.dumps({'pieces': out, 'h': {k: e['value'] for k, e in spec['values'].items()},
                  'red': models.RED, 'white': models.WHITE, 'glass': models.GLASS, 'wood': models.WOOD}))
`);
type BankPiece = Piece & { far: boolean; up: number; flat: boolean };

describe('Escenario 27: el banco se ubica por su nombre', () => {
  it.skipIf(!existsSync(PY))('si no aparece, aparece dos veces o falta una calle, el bake se detiene y lo nombra', () => {
    const out = python(`${bankFixture}
def error(run):
    try: run(); return 'ok'
    except SystemExit as e: return str(e)
rows = {'b': ('OpenStreetMap', bank)}
name = spec['name']
print(json.dumps([error(lambda: models.locate(spec, rows, {name: [bank]})), error(lambda: models.locate(spec, rows, {})),
  error(lambda: models.locate(spec, rows, {name: [bank, bank]})),
  *[error(lambda: models.plan('banco', spec, bank, {k: v for k, v in streets.items() if k != missing})) for missing in streets]]))
`);
    expect(out[0]).toBe('ok');
    for (const message of out.slice(1)) expect(message).toMatch(/Banco Nación/);
    expect(out[3]).toContain('25 de Mayo');
    expect(out[4]).toContain('Avenida Fontana');
  });
});

describe('Escenario 26: el Banco de la Nación reemplaza a su bloque', () => {
  it.skipIf(!existsSync(PY))('quita el bloque, pone el modelo con su nombre y la torre, también de lejos, y repetir da lo mismo', () => {
    const out = python(`${bankFixture}${tileHelpers}
beside = shapely.Polygon([uv(50, 10), uv(56, 10), uv(56, 20), uv(50, 20)])
old = block(bank, 8, models.byte(bank)); neighbour = block(beside, 6, 200)
record = lambda g, h, name: [*[round((v - 500) * 4) for v in g.bounds], 0, h * 4, name]
tile(OUT + '/b/0_0.bin', [old, neighbour], 1000, ['', spec['name']], [record(bank, 8, 1), record(beside, 6, 0)])
tile(OUT + '/m/0_0.bin', [old, neighbour], 1000, None, None)
tile(OUT + '/l/0_0.bin', [old, neighbour], 4000, None, None)
again = tempfile.mkdtemp(); shutil.copytree(OUT, again, dirs_exist_ok=True)
for d in (OUT, again): models.build(d, spec, plan, [bank])
result = {'old': [], 'neighbour': [], 'tops': [], 'far': []}
for k, size in (('b', 1000), ('m', 1000), ('l', 4000)):
    q = pitches.read_tile(OUT + '/' + k + '/0_0.bin')[1]
    mine = q['p'][q['a'][:, 1] == models.BANK]
    result['old'].append(int((q['a'][:, 1] == models.byte(bank)).sum()))
    result['neighbour'].append(int((q['a'][:, 1] == 200).sum()))
    result['tops'].append(float(mine[:, 1].max() / 16))
    result['far'].append(float(shapely.distance(bank, shapely.points(mine[:, 0] / 16 + size / 2, -mine[:, 2] / 16 + size / 2)).max()))
head, s = pitches.read_tile(OUT + '/b/0_0.bin')
info = s['info'].reshape(-1, 7)
result['records'] = sorted({(head['names'][r[6]], (r[5] - r[4]) / 4) for r in info.tolist()})
result['same'] = all(open(OUT + '/' + k + '/0_0.bin.gz', 'rb').read() == open(again + '/' + k + '/0_0.bin.gz', 'rb').read() for k in 'bml')
for d in (OUT, again): shutil.rmtree(d)
print(json.dumps(result))
`);
    expect(out.old).toEqual([0, 0, 0]);
    expect(out.neighbour).toEqual([8, 8, 8]);
    for (const top of out.tops) expect(top).toBeCloseTo(24, 0);
    for (const far of out.far) expect(far).toBeLessThanOrEqual(1.5);
    expect(out.records).toEqual([['', 6], ['Banco Nación', 12], ['Banco Nación', 24]]);
    expect(out.same).toBe(true);
  });

  it.skipIf(!existsSync(PY))('el techo rojo cubre los cuerpos A y B del plano, sin huecos ni faldones superpuestos, y el fondo C queda gris y bajo', () => {
    const out = python(`${bankFixture}
red = [shapely.Polygon(local(verts)[t][:, :2]) for verts, tris, style, tint, top, v, far in pieces if tint == models.RED
       for t in tris if local(verts)[t][:, 2].max() < 13]
grey = [(local(verts)[t], style) for verts, tris, style, tint, top, v, far in pieces if tint == 0 and style == models.GREY for t in tris]
tree = shapely.STRtree(red)
ground = shapely.STRtree([shapely.Polygon(t[:, :2]) for t, _ in grey])
# puntos cada 0,7 m, lejos de los límites entre cuerpos
main = shapely.union_all([shapely.box(15, 0, 47.7, 22), shapely.box(30, 0, 47.7, 30.8)]).intersection(shapely.Polygon([(0, 0), (43, 0), (47.7, 4.2), (47.7, 30.8), (0, 30.8)]))
small = shapely.box(0, 0, 14, 15)
rear = shapely.Polygon([(0, 0), (43, 0), (47.7, 4.2), (47.7, 30.8), (0, 30.8)]).difference(main.union(small))
def hits(t, area):
    out = []
    for u in np.arange(0.13, 47.7, 0.7):
        for v in np.arange(0.17, 30.8, 0.7):
            p = shapely.Point(u, v)
            if area.buffer(-0.05).contains(p): out.append(len(t.query(p, predicate='within')))
    return sorted(set(out))
print(json.dumps({'main': hits(tree, main), 'small': hits(tree, small), 'rear': hits(tree, rear), 'floor': hits(ground, rear),
  'heights': sorted({round(float(z), 2) for t, _ in grey for z in t[:, 2]})}))
`);
    expect(out.main).toEqual([1]);
    expect(out.small).toEqual([1]);
    expect(out.rear).toEqual([0]);
    expect(out.floor).toEqual([1]);
    expect(out.heights).toEqual([4]);
  });

  it.skipIf(!existsSync(PY))('las paredes son blancas, la cumbrera llega a 12 m y los frontones cierran con sus faldones', () => {
    const out = bankPieces();
    const pieces = out.pieces as BankPiece[];
    const roofs = pieces.filter((p) => p.tint === out.red && span(p, 2)[1] < 13);
    expect(Math.max(...roofs.map((p) => span(p, 2)[1]))).toBeCloseTo(out.h.ridge, 5);
    expect(Math.min(...roofs.map((p) => span(p, 2)[0]))).toBeCloseTo(out.h.smallEave, 5);
    // todo lo que no es techo, vidrio, puerta, columna ni el fondo gris es blanco
    for (const p of pieces) if (p.tint !== out.red && p.tint !== out.glass && p.style !== out.wood && !(p.tint === 0 && (span(p, 2)[0] === 4 || span(p, 2)[1] === out.h.columnTop))) expect(p.tint).toBe(out.white);
    // cada frontón: una pared triangular desde el alero hasta su punta, y el faldón rojo llega a esa misma punta
    const gables: [number, number, number][] = [...out.h.mayoGables, ...out.h.fontanaGables, out.h.entranceGable];
    expect(gables).toHaveLength(4);
    for (const [, , apex] of gables) {
      const at = (p: BankPiece) => p.points.some((q) => Math.abs(q[2] - apex) < 0.01);
      expect(roofs.some(at), `faldón hasta ${apex}`).toBe(true);
      expect(pieces.some((p) => p.tint === out.white && at(p)), `frontón hasta ${apex}`).toBe(true);
    }
  });

  it.skipIf(!existsSync(PY))('la torre tiene balcón, cuatro relojes claros con borde oscuro, campanario más angosto y dos techitos rojos', () => {
    const out = bankPieces();
    const pieces = out.pieces as BankPiece[];
    const [radius, height] = out.h.clock;
    const discs = (tint: number, r: number) => pieces.filter((p) => p.flat && p.tint === tint && Math.abs((span(p, 2)[1] - span(p, 2)[0]) / 2 - r) < 0.05
      && Math.abs((span(p, 2)[1] + span(p, 2)[0]) / 2 - height) < 0.05);
    expect(discs(out.white, radius)).toHaveLength(4);
    expect(discs(out.glass, radius + 0.25)).toHaveLength(4);
    const roofs = pieces.filter((p) => p.tint === out.red && span(p, 2)[0] > 13);
    expect(roofs.map((p) => span(p, 2)[0]).sort((a, b) => a - b).filter((z, i, all) => !i || z - all[i - 1] > 0.1)).toHaveLength(2);
    const width = (p: BankPiece) => span(p, 0)[1] - span(p, 0)[0];
    const body = (z0: number, z1: number) => Math.max(...pieces.filter((p) => !p.flat && Math.abs(span(p, 2)[0] - z0) < 0.01 && Math.abs(span(p, 2)[1] - z1) < 0.01).map(width));
    const clockBody = body(out.h.balcony + 0.3, out.h.clockTop);
    expect(body(out.h.balcony, out.h.balcony + 0.3)).toBeGreaterThan(out.h.towerSide + 0.5); // el balcón sobresale
    expect(body(out.h.clockTop + 1, out.h.belfryTop)).toBeLessThan(clockBody - 1); // campanario más angosto
    expect(Math.max(...pieces.map((p) => span(p, 2)[1]))).toBeCloseTo(out.h.towerTop, 5);
  });

  it.skipIf(!existsSync(PY))('la entrada tiene puerta en la ochava, dos columnas y ventanas altas en arco sobre las dos calles', () => {
    const out = bankPieces();
    const pieces = out.pieces as BankPiece[];
    // los muros del plano, en u y v: la ochava y las dos fachadas sobre las calles
    type Wall = [[number, number], [number, number]];
    const cut: Wall = [[43, 0], [47.7, 4.2]], mayo: Wall = [[0, 0], [43, 0]], fontana: Wall = [[47.7, 4.2], [47.7, 30.8]];
    // toda la pieza a menos de `reach` m de ese muro, y entre sus extremos
    const on = (p: BankPiece, [[au, av], [bu, bv]]: Wall, reach: number) => p.points.every(([u, v]) => {
      const t = Math.max(0, Math.min(1, ((u - au) * (bu - au) + (v - av) * (bv - av)) / ((bu - au) ** 2 + (bv - av) ** 2)));
      return Math.hypot(u - au - t * (bu - au), v - av - t * (bv - av)) < reach;
    });
    // posición a lo largo de la ochava, desde su punto medio
    const along = (p: BankPiece) => {
      const [u, v] = [0, 1].map((k) => (span(p, k as 0 | 1)[0] + span(p, k as 0 | 1)[1]) / 2);
      return ((u - 45.35) * 4.7 + (v - 2.1) * 4.2) / Math.hypot(4.7, 4.2);
    };

    const doors = pieces.filter((p) => p.style === out.wood);
    expect(doors).toHaveLength(1);
    expect(on(doors[0], cut, 0.5), 'la puerta, en la ochava').toBe(true);
    const columns = pieces.filter((p) => Math.abs(span(p, 2)[1] - out.h.columnTop) < 0.01 && span(p, 2)[0] < 0 && span(p, 0)[1] - span(p, 0)[0] < 1
      && span(p, 1)[1] - span(p, 1)[0] < 1);
    expect(columns).toHaveLength(2);
    for (const column of columns) expect(on(column, cut, 1), 'las columnas, en la ochava').toBe(true);
    const [before, after] = columns.map(along).sort((a, b) => a - b);
    expect(before, 'una columna a cada lado de la puerta').toBeLessThan(along(doors[0]) - 1);
    expect(after).toBeGreaterThan(along(doors[0]) + 1);

    const [w, sill, spring] = out.h.window;
    const tall = pieces.filter((p) => p.tint === out.glass && Math.abs(span(p, 2)[0] - sill) < 0.01 && Math.abs(span(p, 2)[1] - spring - w / 2) < 0.01);
    // cada calle tiene las suyas, donde dice models.json: a tantos metros del extremo que toca la ochava
    for (const [street, wall, places] of [['25 de Mayo', [mayo[1], mayo[0]], out.h.mayoWindows], ['Fontana', fontana, out.h.fontanaWindows]] as const) {
      const [from] = wall;
      const found = tall.filter((p) => on(p, wall as Wall, 0.5))
        .map((p) => Math.hypot((span(p, 0)[0] + span(p, 0)[1]) / 2 - from[0], (span(p, 1)[0] + span(p, 1)[1]) / 2 - from[1]))
        .sort((a, b) => a - b);
      expect(found, `ventanas sobre ${street}`).toHaveLength(places.length);
      [...places].sort((a: number, b: number) => a - b).forEach((s: number, k: number) => expect(Math.abs(found[k] - s), `ventana a ${s} m en ${street}`).toBeLessThan(0.3));
    }
    expect(tall).toHaveLength(out.h.mayoWindows.length + out.h.fontanaWindows.length);
    expect(Math.min(out.h.mayoWindows.length, out.h.fontanaWindows.length)).toBeGreaterThan(0);
  });

  it.skipIf(!existsSync(PY))('vidrios, puerta y relojes son caras planas, sin cantos que asomen ni cuñas en el tile', () => {
    const out = bankPieces();
    const faces = (out.pieces as BankPiece[]).filter((p) => p.tint === out.glass || p.style === out.wood
      || (p.tint === out.white && p.flat && Math.abs((span(p, 2)[1] + span(p, 2)[0]) / 2 - out.h.clock[1]) < 0.05));
    expect(faces.length).toBeGreaterThan(20);
    for (const face of faces) {
      expect(face.flat).toBe(true); // sin caras de arriba que el motor pinte como techo
      expect(face.tilt).toBeLessThan(0.5);
    }
  });
});

describe('Escenario 28: el banco también se dice estimado', () => {
  it('registry/map.json y "About" lo nombran y dicen que los límites entre sus partes son estimados', () => {
    const r = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'modelled-buildings');
    expect(r.coverage).toContain('Banco de la Nación');
    expect(r.limitations).toMatch(/limits between[^.]*Banco de la Nación[^.]*estimated[^.]*local knowledge[^.]*not measurements/i);
    const more: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ');
    expect(more).toMatch(/Banco Nación[^.]*simplified models[^.]*estimated from photos and local knowledge/);
    expect(more).toMatch(/limits between[^.]*Banco Nación[^.]*estimated/);
  });

  it('los límites entre las partes figuran como conocimiento local, no como medidas', () => {
    const values = JSON.parse(read(join(CITY_DIR, 'bake', 'models.json'))).banco.values;
    for (const k of ['mainFrom', 'wingFrom', 'mainDepth', 'smallWidth', 'smallDepth', 'rearHeight'])
      expect([values[k].origin, values[k].estimated], k).toEqual(['local knowledge', true]);
    expect([values.mainFrom.value, values.wingFrom.value, values.mainDepth.value, values.smallWidth.value, values.smallDepth.value, values.rearHeight.value])
      .toEqual([15, 30, 22, 14, 15, 4]);
  });
});

describe('Escenario 3: una descarga que no es la esperada no se usa', () => {
  it.skipIf(!existsSync(PY))('una tesela con otro sha256 se descarta y el bake se detiene; la buena se guarda, con tiempo de espera', () => {
    const out = python(`
import contextlib, hashlib, io, json, os, tempfile, urllib.request, canopy
seen = []
def fake(url, timeout=None):
    seen.append(timeout); return io.BytesIO(b'tile')
urllib.request.urlopen = fake
folder = tempfile.mkdtemp()
def error(path, digest):
    try:
        with contextlib.redirect_stdout(io.StringIO()): canopy.download('https://example.invalid/t.tif', path, digest)
        return 'ok'
    except SystemExit as e: return str(e)
good = hashlib.sha256(b'tile').hexdigest()
bad = error(folder + '/a.tif', '0' * 64)
left = os.listdir(folder)
ok = error(folder + '/b.tif', good)
open(folder + '/c.tif', 'wb').write(b'changed')
print(json.dumps({'bad': bad, 'left': left, 'ok': ok, 'kept': os.listdir(folder).count('b.tif'), 'old': error(folder + '/c.tif', good),
  'waits': all(seen), 'pinned': [len(canopy.SHA256[q]) for q in canopy.quadkeys()]}))
`);
    expect(out.bad).toMatch(/sha256/);
    expect(out.left).toEqual([]);
    expect(out).toMatchObject({ ok: 'ok', kept: 1, waits: true, pinned: [64, 64] });
    expect(out.old).toMatch(/sha256/);
  });

  it.skipIf(!existsSync(PY))('las teselas se abren solo como GeoTIFF', () => {
    const out = python(`
import json, tempfile, canopy
folder = tempfile.mkdtemp()
# un VRT con extensión .tif: GDAL lo abriría por su contenido y podría leer otros archivos o direcciones
open(folder + '/x.tif', 'w').write('<VRTDataset rasterXSize="1" rasterYSize="1"><VRTRasterBand dataType="Byte" band="1"/></VRTDataset>')
try: canopy.treetops(folder + '/x.tif', 6.0); print(json.dumps('opened'))
except Exception as e: print(json.dumps(type(e).__name__))
`);
    expect(out).toBe('RasterioIOError');
  });

  it('bake.sh pone tiempo de espera a la descarga de OpenStreetMap', () => {
    expect(read(RECIPE)).toMatch(/curl [^\n]*--connect-timeout \d+[^\n]*--speed-time \d+/);
  });
});

describe.skipIf(!baked)('Tramo 5 en el mapa generado', () => {
  const G = join(ROOT, '.geo', 'trelew');
  const facts = () => python(`
import json, shapely, numpy as np, models
specs = models.load()
rows, ways = models.sources(${JSON.stringify(G)})
named, streets = models.places(${JSON.stringify(G)})
out = {}
for kind, paint in (('capilla', models.CHAPEL), ('municipalidad', models.CREAM), ('banco', models.BANK)):
    spec = specs[kind]
    block = models.locate(spec, rows, named)
    plan = models.plan(kind, spec, block, streets)
    near = [g for _, g in rows.values() if g.distance(block) < 100 and not g.equals(block)]
    out[kind] = {'name': spec['name'], 'paint': paint, 'old': models.byte(block), 'ring': list(block.exterior.coords),
      # otros edificios a los que el motor dio el mismo byte de color que al modelo
      'others': [list(g.minimum_rotated_rectangle.buffer(2.7).exterior.coords) for g in near if models.byte(g) == paint],
      'box': list(block.bounds),
      'street': [float(streets[n].distance(shapely.Point(plan['front']))) for n in spec.get('streets', [spec.get('street')])],
      'centre': [float(streets[n].distance(block.centroid)) for n in spec.get('streets', [spec.get('street')])]}
print(json.dumps(out))
`);
  let cached: ReturnType<typeof facts>;
  const data = () => (cached ??= facts());
  // vértices dibujados a menos de `radius` m del contorno de cada bloque reemplazado, con su byte de color
  const drawn = (kind: 'b' | 'm' | 'l', ring: [number, number][], radius: number) =>
    [...vertices(kind)].filter((v) => Math.hypot(v.x - ring[0][0], v.n - ring[0][1]) < 100 && outside(v.x, v.n, ring) <= radius);

  for (const [kind, highest] of [['capilla', 7.5], ['municipalidad', 11], ['banco', 24]] as const) {
    it(`Escenario 26: ${kind}, con su altura, dentro de 1,5 m del contorno y sin el bloque original`, () => {
      const m = data()[kind];
      expect(m.old).not.toBe(m.paint);
      // el modelo, por su byte de color, hasta 6 m del contorno
      const mine = drawn('b', m.ring, 6).filter((v) => v.byte === m.paint && m.others.every((r: [number, number][]) => outside(v.x, v.n, r) > 0));
      expect(mine.length).toBeGreaterThan(0);
      expect(Math.max(...mine.map((v) => outside(v.x, v.n, m.ring)))).toBeLessThanOrEqual(1.5);
      // los muros bajan hasta 4 m por debajo del suelo del frente
      const zs = mine.map((v) => v.z);
      expect(Math.abs(Math.max(...zs) - Math.min(...zs) - 4 - highest)).toBeLessThanOrEqual(0.5);
      for (const k of ['b', 'm', 'l'] as const) expect(drawn(k, m.ring, 0).filter((v) => v.byte === m.old), k).toEqual([]);
    });

    it(`Escenario 26: ${kind}, aparece con su nombre al tocarlo y sin el registro viejo`, () => {
      const m = data()[kind];
      const records = mapRecords();
      expect(records.filter((r) => r.name === m.name).length).toBeGreaterThan(1);
      expect(records.filter((r) => r.box.every((v, k) => Math.abs(v - m.box[k]) <= 0.25))).toEqual([]);
    });
  }

  it('Escenario 26: el frente de la capilla está sobre Belgrano y la ochava, entre San Martín y Rivadavia', () => {
    const { capilla, municipalidad } = data();
    expect(capilla.street[0]).toBeLessThan(capilla.centre[0] - 8);
    for (const k of [0, 1]) expect(municipalidad.street[k]).toBeLessThan(municipalidad.centre[k]);
  });

  it('Escenario 26: la entrada del banco es la ochava de 25 de Mayo y Avenida Fontana, sobre el contorno de OpenStreetMap', () => {
    const { banco } = data();
    for (const k of [0, 1]) expect(banco.street[k]).toBeLessThan(banco.centre[k] - 8);
  });
});

// Plaza inventada: senderos en círculo de 10 m con una panza hacia el este, y el bloque corrido 4,5 m como en OpenStreetMap.
const bandstandFixture = `
import json, math, os, tempfile, numpy as np, shapely, codec, models, pitches
specs = models.load()
spec = specs['glorieta']
C = np.array((500.0, 600.0))
turn = lambda t, r: tuple(C + r * np.array((math.cos(math.radians(t)), math.sin(math.radians(t)))))
loop = [turn(t, 10) for t in range(40, 320, 10)] + [turn(t, 12.5) for t in (-30, -15, 0, 15)]
paths = shapely.Polygon(loop)
square = shapely.box(C[0] - 60, C[1] - 60, C[0] + 60, C[1] + 60)
ways = {spec['pathWay']: paths, spec['plazaWay']: square}
footprint = shapely.Polygon([tuple(C + np.array(p) + (3, -3)) for p in ((-3, 0), (1, 2), (7, 3), (10, -5), (1, -9))])
plan = models.plan('glorieta', spec, footprint, ways)
h = {k: e['value'] for k, e in spec['values'].items()}
pieces = models.parts(plan, spec, 0)
B = math.radians(spec['frontBearing']['value'])
F = np.array((math.sin(B), math.cos(B)))  # hacia donde mira la escalera
R = np.array((F[1], -F[0]))
# cada punto como (hacia la derecha, hacia el frente, altura), desde el centro
local = lambda v: np.column_stack([(v[:, :2] - plan['centre']) @ R, (v[:, :2] - plan['centre']) @ F, v[:, 2]])
`;
type Part = { points: [number, number, number][]; tris: [number, number, number][]; style: number; tint: number; far: boolean };
const bandstand = () => python(`${bandstandFixture}
out = [{'points': local(v).tolist(), 'tris': t.tolist(), 'style': st, 'tint': tint, 'far': far} for v, t, st, tint, top, vv, far in pieces]
print(json.dumps({'pieces': out, 'h': h, 'plan': {'off': float(np.linalg.norm(plan['centre'] - C)), 'circle': float(plan['circle'])}}))
`) as { pieces: Part[]; h: Record<string, any>; plan: { off: number; circle: number } };
// los triángulos de una pieza, en metros
const faces = (p: Part) => p.tris.map((t) => t.map((i) => p.points[i]));
const upward = ([a, b, c]: number[][]) => {
  const [u, w] = [b, c].map((q) => q.map((v, k) => v - a[k]));
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  return { up: Math.abs(n[2]) / Math.hypot(...n), flatArea: Math.abs(n[2]) / 2, area: Math.hypot(...n) / 2 };
};
const reach = (p: Part, k: number) => [Math.min(...p.points.map((q) => q[k])), Math.max(...p.points.map((q) => q[k]))];

describe('Escenario 27: la glorieta se ubica por su nombre y los senderos', () => {
  it.skipIf(!existsSync(PY))('si falta un sendero o el centro no coincide con la plaza, el bake se detiene y la nombra', () => {
    const out: string[] = python(`${bandstandFixture}
def fails(w):
    try: models.plan('glorieta', spec, footprint, w)
    except SystemExit as e: return str(e)
    return ''
away = shapely.transform(square, lambda c: c + (2, 0))
print(json.dumps([fails({spec['plazaWay']: square}), fails({spec['pathWay']: paths}), fails({**ways, spec['plazaWay']: away}),
                  fails({**ways, spec['pathWay']: shapely.transform(paths, lambda c: C + (c - C) * 0.5)}),
                  fails({**ways, spec['pathWay']: shapely.Polygon([turn(47 * i, 4 + i) for i in range(30)])})]))
`);
    for (const why of out) expect(why).toContain('La Glorieta');
    expect(out[0]).toContain('823661326');
    expect(out[1]).toContain('823661319');
    expect(out[2]).toMatch(/2\.\d m/);
    expect(out[3]).toMatch(/outside the circle of the paths/);
    expect(out[4]).toMatch(/the paths do not draw a circle/);
  });
});

describe('Escenario 26: la glorieta reemplaza a su bloque', () => {
  it.skipIf(!existsSync(PY))('va en el centro del círculo de los senderos, sin salirse, y llega a 10 m la aguja y 12 m el mástil', () => {
    const { pieces, plan } = bandstand();
    expect(plan.off).toBeLessThan(0.1);
    expect(plan.circle).toBeCloseTo(10, 1);
    const all = pieces.flatMap((p) => p.points);
    expect(Math.max(...all.map(([x, y]) => Math.hypot(x, y)))).toBeLessThanOrEqual(plan.circle);
    expect(Math.max(...all.map((q) => q[2]))).toBeCloseTo(12, 2);
    expect(Math.max(...pieces.filter((p) => p.tint === 10).flatMap((p) => p.points.map((q) => q[2])))).toBeCloseTo(10, 2);
  });

  it.skipIf(!existsSync(PY))('tiene plataforma de 1 m, ocho postes con aire entre ellos y una escalera corta al frente', () => {
    const { pieces, h } = bandstand();
    // los postes: piezas angostas que van de la plataforma a la viga
    const posts = pieces.filter((p) => reach(p, 2)[0] === h.floor && reach(p, 2)[1] > 4 && reach(p, 0)[1] - reach(p, 0)[0] < 0.5);
    expect(posts).toHaveLength(8);
    for (const p of posts) {
      expect(reach(p, 0)[1] - reach(p, 0)[0]).toBeGreaterThanOrEqual(0.25); // que no desaparezcan de lejos
      expect(p.far).toBe(true);
    }
    // aire: entre la baranda y la viga solo hay postes
    const between = pieces.filter((p) => reach(p, 2)[0] < 3 && reach(p, 2)[1] > 3 && !posts.includes(p));
    expect(between).toEqual([]);
    const steps = pieces.filter((p) => reach(p, 2)[0] < 0 && reach(p, 2)[1] > 0 && reach(p, 2)[1] < h.floor);
    expect(steps).toHaveLength(h.steps);
    for (const step of steps) expect(reach(step, 1)[0]).toBeGreaterThan(h.platformRadius * 0.9);
    // nada de la baranda tapa la subida
    const rails = pieces.filter((p) => reach(p, 2)[0] >= h.floor && reach(p, 2)[1] <= h.floor + 1.2);
    expect(rails.length).toBeGreaterThan(8);
    expect(rails.filter((p) => reach(p, 1)[0] > 3 && reach(p, 0)[0] < 0.9 && reach(p, 0)[1] > -0.9)).toEqual([]);
  });

  it.skipIf(!existsSync(PY))('el techo rojo es ancho y de poca pendiente, con frontón claro al frente, cuerpo angosto y aguja', () => {
    const { pieces, h } = bandstand();
    const red = pieces.filter((p) => p.tint === 10);
    // todas sus caras miran lo bastante arriba como para pintarse de rojo (up > 0,32 en el motor)
    for (const t of red.flatMap(faces).filter((f) => upward(f).area > 0.01)) expect(upward(t).up).toBeGreaterThan(0.36);
    const main = red.find((p) => Math.abs(reach(p, 2)[0] - h.eave) < 0.01)!;
    expect(reach(main, 0)[1] - reach(main, 0)[0]).toBeGreaterThan(9.5);
    // sin caras superpuestas: visto desde arriba, el techo y el del frontón cubren el octógono una sola vez
    const area = faces(main).reduce((sum, t) => sum + upward(t).flatArea, 0);
    expect(area).toBeCloseTo(2 * Math.SQRT2 * h.roofRadius ** 2, 0);
    // el frontón: un triángulo claro, vertical, sobre la entrada
    const front = pieces.filter((p) => p.tint === 0 && Math.abs(reach(p, 2)[0] - h.eave) < 0.01 && Math.abs(reach(p, 2)[1] - h.gableApex) < 0.01);
    expect(front.length).toBeGreaterThan(0);
    for (const p of front) expect(reach(p, 1)[0]).toBeGreaterThan(h.roofRadius * 0.85);
    const lantern = pieces.find((p) => p.tint === 0 && Math.abs(reach(p, 2)[1] - h.lanternEave) < 0.01)!;
    expect(reach(lantern, 0)[1]).toBeLessThan(h.roofRadius / 3);
  });

  it.skipIf(!existsSync(PY))('cada cara del techo queda casi plana en el tile, sin cuñas', () => {
    const tilts: number[] = python(`${bandstandFixture}
out = []
for v, t, st, tint, top, vv, far in pieces:
    if tint != models.RED: continue
    q = np.round(v * 16) / 16
    for tri in t:
        n, m = (np.cross(a[tri[1]] - a[tri[0]], a[tri[2]] - a[tri[0]]) for a in (v, q))
        if np.linalg.norm(n) > 0.05: out.append(math.degrees(math.acos(min(1.0, abs(float(n @ m)) / np.linalg.norm(n) / np.linalg.norm(m)))))
print(json.dumps(out))
`);
    expect(tilts.length).toBeGreaterThan(20);
    expect(Math.max(...tilts)).toBeLessThan(4);
  });

  it.skipIf(!existsSync(PY))('quita el bloque, pone el modelo con su nombre, despeja los árboles que la tocan y repetir da lo mismo', () => {
    const out = python(`${bandstandFixture}${tileHelpers}
import shutil
os.makedirs(OUT + '/t')
beside = shapely.box(540, 600, 550, 610)
record = lambda g, h, name: [*[round((v - 500) * 4) for v in g.bounds], 0, h * 4, name]
old, neighbour = block(footprint, 7, models.byte(footprint)), block(beside, 6, 200)
tile(OUT + '/b/0_0.bin', [old, neighbour], 1000, ['', spec['name']], [record(footprint, 7, 1), record(beside, 6, 0)])
tile(OUT + '/m/0_0.bin', [old, neighbour], 1000, None, None)
tile(OUT + '/l/0_0.bin', [neighbour], 4000, None, None)
# árboles: (metros hacia el frente, hacia la derecha, altura)
trees = [(0, 1, 8), (0, 8, 8.1), (0, -11, 14), (0, -13.5, 8.3), (25, 0, 8.4), (25, -12, 8.5), (-25, 0, 8.6), (60, 0, 9)]
spots = [C + F * f + R * r for f, r, _ in trees]
t = np.array([[round((x - 500) * 16), 0, round(-(y - 500) * 16), round(tree[2] * 10)] for (x, y), tree in zip(spots, trees)], 'i2')
codec.write(OUT + '/t/0_0.bin', {}, {'t': t, 'l': np.array([[1, 2, 3, 4]], 'i2')})
again = tempfile.mkdtemp(); shutil.copytree(OUT, again, dirs_exist_ok=True)
for d in (OUT, again): models.build(d, spec, plan, [footprint])
result = {'old': [], 'neighbour': []}
for k in 'bm':
    q = pitches.read_tile(OUT + '/' + k + '/0_0.bin')[1]
    result['old'].append(int((q['a'][:, 1] == models.byte(footprint)).sum()))
    result['neighbour'].append(int((q['a'][:, 1] == 200).sum()))
result['far'] = int((pitches.read_tile(OUT + '/l/0_0.bin')[1]['a'][:, 1] == models.GAZEBO).sum())
head, s = pitches.read_tile(OUT + '/b/0_0.bin')
result['records'] = sorted({(head['names'][r[6]], (r[5] - r[4]) / 4) for r in s['info'].reshape(-1, 7).tolist()})
left = pitches.read_tile(OUT + '/t/0_0.bin')[1]
result['trees'] = sorted((left['t'][:, 3] / 10).tolist()); result['lamps'] = left['l'].tolist()
result['same'] = all(open(OUT + '/' + k + '/0_0.bin.gz', 'rb').read() == open(again + '/' + k + '/0_0.bin.gz', 'rb').read() for k in 'bmlt')
for d in (OUT, again): shutil.rmtree(d)
print(json.dumps(result))
`);
    expect(out.old).toEqual([0, 0]);
    expect(out.neighbour).toEqual([8, 8]);
    expect(out.far).toBe(0); // tan chica que el motor no la guarda a lo lejos
    expect(out.records).toEqual([['', 6], ['La Glorieta', 10]]);
    // quedan el de 13,5 m al costado, el del frente corrido 12 m, el de atrás y el que está más allá de la franja
    expect(out.trees).toEqual([8.3, 8.5, 8.6, 9]);
    expect(out.lamps).toEqual([[1, 2, 3, 4]]);
    expect(out.same).toBe(true);
  });
});

describe('Escenario 28: la glorieta también se dice estimada', () => {
  it('registry/map.json y "About" dicen de dónde sale su posición y que el tamaño y el frente son estimados', () => {
    const r = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'modelled-buildings');
    expect(r.coverage).toContain('La Glorieta');
    expect(r.limitations).toMatch(/Glorieta[^.]*position[^.]*paths[^.]*OpenStreetMap/);
    expect(r.limitations).toMatch(/size is estimated, and the side its stairs face is local knowledge/);
    const about: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ');
    expect(about).toMatch(/Glorieta[^.]*centre of the paths[^.]*size[^.]*estimated/);
  });
  it('el frente y el tamaño figuran como estimados', () => {
    const spec = JSON.parse(read(join(CITY_DIR, 'bake', 'models.json'))).glorieta;
    expect(spec.frontBearing.estimated).toBe(true);
    for (const k of ['platformRadius', 'postRadius', 'roofRadius']) expect(spec.values[k].estimated).toBe(true);
  });
});

describe.skipIf(!baked)('Tramo 8 en el mapa generado', () => {
  const G = join(ROOT, '.geo', 'trelew');
  const facts = () => python(`
import json, math, numpy as np, shapely, models, pitches
spec = models.load()['glorieta']
rows, ways = models.sources(${JSON.stringify(G)})
named, streets = models.places(${JSON.stringify(G)})
old = models.locate(spec, rows, named)
plan = models.plan('glorieta', spec, old, ways)
c = plan['centre']
# hacia dónde queda Rivadavia, como rumbo de brújula desde el centro
dx, dn = np.array(shapely.shortest_line(shapely.Point(c), streets['Rivadavia']).coords[1]) - c
print(json.dumps({'rivadavia': math.degrees(math.atan2(dx, dn)) % 360, 'bearing': plan['bearing'], 'centre': c.tolist(), 'circle': float(plan['circle']), 'plaza': float(shapely.distance(ways[spec['plazaWay']].centroid, shapely.Point(c))),
  'old': models.byte(old), 'ring': list(old.exterior.coords), 'paint': models.GAZEBO}))
`);
  let cached: ReturnType<typeof facts>;
  const data = () => (cached ??= facts());
  const near = (kind: 'b' | 'm', radius: number) => [...vertices(kind)].filter((v) => Math.hypot(v.x - data().centre[0], v.n - data().centre[1]) <= radius);

  it('Escenario 26: a menos de 1 m del centro de la plaza, dentro del círculo, con 12 m hasta el mástil y sin el bloque', () => {
    const g = data();
    expect(g.plaza).toBeLessThan(1);
    const mine = near('b', 30).filter((v) => v.byte === g.paint);
    expect(mine.length).toBeGreaterThan(0);
    expect(Math.max(...mine.map((v) => Math.hypot(v.x - g.centre[0], v.n - g.centre[1])))).toBeLessThanOrEqual(g.circle);
    const zs = mine.map((v) => v.z);
    expect(Math.abs(Math.max(...zs) - Math.min(...zs) - 4 - 12)).toBeLessThanOrEqual(0.5);
    for (const k of ['b', 'm'] as const) expect(near(k, 30).filter((v) => v.byte === g.old), k).toEqual([]);
    expect(mapRecords().filter((r) => r.name === 'La Glorieta')).toHaveLength(1);
  });

  it('Escenario 26: la escalera mira hacia el lado de Rivadavia', () => {
    const g = data();
    expect(Math.abs(((g.bearing - g.rivadavia + 540) % 360) - 180)).toBeLessThan(10);
  });

  it('Escenario 26: ningún árbol la atraviesa ni la tapa del todo: ninguna copa llega sobre ella ni sobre la franja del frente', () => {
    const [x, n] = data().centre;
    const spec = JSON.parse(read(join(CITY_DIR, 'bake', 'models.json'))).glorieta;
    const bearing = (spec.frontBearing.value * Math.PI) / 180, open: number = spec.openFront;
    // distancia a la franja: desde el centro hacia donde mira la escalera
    const away = (dx: number, dn: number) => {
      const s = Math.max(0, Math.min(open, dx * Math.sin(bearing) + dn * Math.cos(bearing)));
      return Math.hypot(dx - s * Math.sin(bearing), dn - s * Math.cos(bearing));
    };
    const close = drawnTrees().map(([a, b, h]) => [away(a - x, b - n), h]).filter(([d]) => d < 40);
    expect(close.length).toBeGreaterThan(10);
    expect(close.filter(([d, h]) => d - Math.min(0.5 * h, 6.4) < 5.6)).toEqual([]);
  });
});

// Los dos museos y la Dirección de Turismo, sobre contornos inventados. s: metros desde la izquierda mirando el frente; d: hacia afuera (0 en lo más saliente).
const museumFixture = `
import json, math, numpy as np, shapely, models
specs = models.load()
def frame(kind):
    b = math.radians(specs[kind].get('frontBearing', {'value': 67})['value'])  # la de Turismo sale de su calle
    F = np.array((math.sin(b), math.cos(b)))
    return np.array((-F[1], F[0])), F
SHAPES = {
  'artes': [(0, 0), (12, 0), (12, -3.5), (20, -3.5), (20, 0), (27, 0), (27, -17), (20, -17), (20, -14), (12, -14), (12, -21), (0, -21)],
  'regional': [(0, -3), (7.4, -3), (7.4, 0), (11, 0), (11, -2), (22.6, -2), (22.6, -10.5), (26.4, -10.5), (26.4, -15.5), (0, -15.5)],
  'turismo': [(0, 0), (16.4, 0), (16.4, -15.9), (0, -15.9)]}
O = np.array((300.0, 300.0))
def footprint(kind):
    R, F = frame(kind)
    return shapely.Polygon([O + R * s + F * d for s, d in SHAPES[kind]])
R, F = frame('turismo')
STREETS = {'Mitre': shapely.LineString([O + F * 20 - R * 60, O + F * 20 + R * 60])}
plans = {k: models.plan(k, specs[k], footprint(k), STREETS) for k in SHAPES}
def local(kind, v):
    R, F = frame(kind)
    return np.column_stack([(v[:, :2] - O) @ R, (v[:, :2] - O) @ F, v[:, 2]])
`;
type Museum = { pieces: (Part & { top: number; engine: boolean })[]; h: Record<string, any> };
const museum = (kind: 'artes' | 'regional' | 'turismo') => python(`${museumFixture}
kind = '${kind}'
out = [{'points': local(kind, v).tolist(), 'tris': t.tolist(), 'style': st, 'tint': tint, 'far': far, 'top': top, 'engine': vv is None} for v, t, st, tint, top, vv, far in models.parts(plans[kind], specs[kind], 0)]
print(json.dumps({'pieces': out, 'h': {k: e['value'] for k, e in specs[kind]['values'].items()}}))
`) as Museum;
const size = (p: Part, k: number) => reach(p, k)[1] - reach(p, k)[0];
const highest = (pieces: Part[]) => Math.max(...pieces.flatMap((p) => p.points.map((q) => q[2])));
const within = (points: number[][], shape: number[][], margin: number) => {
  // `outside` necesita el anillo cerrado; cerrar uno que ya lo está suma un lado de largo cero, que da NaN
  const [first, last] = [shape[0], shape[shape.length - 1]];
  const ring = (first[0] === last[0] && first[1] === last[1] ? shape : [...shape, first]) as [number, number][];
  return points.every(([x, y]) => outside(x, y, ring) <= margin);
};
it('within cuenta el margen igual con el contorno abierto o cerrado', () => {
  const open = [[0, 0], [10, 0], [10, 10], [0, 10]];
  for (const shape of [open, [...open, open[0]]]) {
    expect(within([[5, 5]], shape, 0)).toBe(true);
    expect(within([[-2, 5]], shape, 3)).toBe(true); // junto al lado que cierra el contorno
    expect(within([[-2, 5]], shape, 1)).toBe(false);
  }
});
// cuánto techo borravino hay sobre cada punto visto desde arriba: 1 es una sola cara, sin superpuestas
const coverage = (pieces: Part[], x: number, y: number) =>
  pieces.filter((p) => p.tint === 11).flatMap(faces).filter(([a, b, c]) => {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 1e-6) return false;
    const u = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
    const v = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
    return u > 0 && v > 0 && u + v < 1;
  }).length;

describe('Escenario 27: los museos se ubican por su nombre', () => {
  it.skipIf(!existsSync(PY))('si el edificio no está o el contorno no tiene esos frentes, el bake se detiene y lo nombra', () => {
    const out: string[] = python(`${museumFixture}
def fails(f):
    try: f()
    except SystemExit as e: return str(e)
    return ''
box = shapely.box(0, 0, 20, 10)
print(json.dumps([fails(lambda: models.locate(specs['artes'], {}, {})), fails(lambda: models.locate(specs['regional'], {}, {})),
                  fails(lambda: models.plan('artes', specs['artes'], box, {})), fails(lambda: models.plan('regional', specs['regional'], box, {}))]))
`);
    expect(out[0]).toContain('Museo Municipal de Artes Visuales');
    expect(out[1]).toContain('Museo Regional Pueblo de Luis');
    for (const why of out.slice(2)) expect(why).toMatch(/Museo.*fronts/);
  });
});

describe('Escenario 26: el Museo de Artes Visuales reemplaza a su bloque', () => {
  const SHAPE = [[0, 0], [12, 0], [12, -3.5], [20, -3.5], [20, 0], [27, 0], [27, -17], [20, -17], [20, -14], [12, -14], [12, -21], [0, -21]];

  it.skipIf(!existsSync(PY))('llega a 7 m en el hastial del frente, con techo borravino a dos aguas, sin salirse del contorno', () => {
    const { pieces, h } = museum('artes');
    expect(highest(pieces)).toBeCloseTo(h.ridge + 0.08, 2); // el borde blanco va 8 cm sobre el techo
    const roof = pieces.filter((p) => p.tint === 11);
    expect(highest(roof)).toBeCloseTo(h.ridge, 2);
    expect(within(pieces.flatMap((p) => p.points), SHAPE, 0.35)).toBe(true);
    // sin caras superpuestas: cada punto del edificio, bajo un solo techo
    for (const [x, y] of [[6, -10], [6, -15], [16, -9], [23, -10], [12.5, -9.3], [19, -8]]) expect(coverage(roof.filter((p) => highest([p]) > 3.5), x, y), `${x} ${y}`).toBe(1);
    // el hastial del frente, con borde blanco, está retirado la galería
    const verge = pieces.filter((p) => p.tint === 9 && highest([p]) > h.ridge - 0.01 && reach(p, 1)[1] < 0);
    expect(verge.length).toBeGreaterThanOrEqual(2);
    expect(Math.max(...verge.map((p) => reach(p, 0)[1]))).toBeLessThan(12.5);
  });

  it.skipIf(!existsSync(PY))('la galería baja sigue cada frente, con postes blancos que se ven a media distancia, riostras y baranda', () => {
    const { pieces, h } = museum('artes');
    const [depth, eave, back] = h.gallery;
    const posts = pieces.filter((p) => p.tint === 9 && size(p, 0) < 0.3 && size(p, 2) > 2 && reach(p, 2)[1] <= eave + 0.01);
    expect(posts.length).toBeGreaterThanOrEqual(10);
    for (const p of posts) {
      expect(size(p, 0)).toBeGreaterThanOrEqual(0.17);
      expect(p.far).toBe(true);
      expect(reach(p, 2)[1]).toBeCloseTo(eave, 2); // llegan al techo, sin quedar colgando en el aire
    }
    // uno junto a cada frente: -0,15 donde sale y -3,65 en el entrante
    expect([...new Set(posts.map((p) => Math.round(reach(p, 1)[1] * 100) / 100))].sort()).toEqual([-0.06, -3.56].sort());
    const roofs = pieces.filter((p) => p.tint === 11 && highest([p]) <= back + 0.2);
    expect(roofs).toHaveLength(3);
    for (const r of roofs) expect(size(r, 1)).toBeCloseTo(depth, 1);
    // casi plano: solo el material 0 queda borravino; a los demás el motor les pinta parches o los vuelve gris (buildings.ts)
    for (const r of roofs) expect(r.style).toBe(0);
    const braces = pieces.filter((p) => p.tint === 9 && size(p, 1) < 0.15 && size(p, 0) > 0.3 && size(p, 0) < 0.7 && size(p, 2) > 0.5 && highest([p]) <= eave + 0.01);
    expect(braces.length).toBeGreaterThanOrEqual(posts.length);
    const rails = pieces.filter((p) => p.tint === 9 && reach(p, 2)[0] >= 0.2 && reach(p, 2)[1] <= 0.25 + h.railing + 0.01);
    expect(rails.length).toBeGreaterThan(20);
    // las paredes, crema (sin tinte)
    expect(pieces.some((p) => p.tint === 0 && p.style === 3)).toBe(true);
  });
});

describe('Escenario 26: el Museo Regional reemplaza a su bloque', () => {
  const SHAPE = [[0, -3], [7.4, -3], [7.4, 0], [11, 0], [11, -2], [22.6, -2], [22.6, -10.5], [26.4, -10.5], [26.4, -15.5], [0, -15.5]];

  it.skipIf(!existsSync(PY))('paredes blancas, techo borravino largo, dos hastiales de 6,5 m y dos chimeneas anchas de 7 m', () => {
    const { pieces, h } = museum('regional');
    expect(within(pieces.flatMap((p) => p.points), SHAPE, 0.35)).toBe(true);
    const roof = pieces.filter((p) => p.tint === 11);
    expect(highest(roof)).toBeCloseTo(h.gableApex, 2);
    for (const [x, y] of [[3, -6], [15, -6], [9.2, -8], [1, -14], [24, -13], [20, -4]]) expect(coverage(roof, x, y), `${x} ${y}`).toBe(1);
    const chimneys = pieces.filter((p) => p.tint === 9 && Math.abs(highest([p]) - h.chimneyTop) < 0.01);
    expect(chimneys).toHaveLength(2);
    for (const c of chimneys) expect(size(c, 0)).toBeGreaterThanOrEqual(1.5);
    const porch = 9.2;
    expect((reach(chimneys[0], 0)[0] + reach(chimneys[1], 0)[1]) / 2).toBeCloseTo(porch, 1);
    // los dos hastiales, uno a cada lado del pórtico
    const verges = pieces.filter((p) => p.tint === 0 && p.style === 8 && Math.abs(highest([p]) - h.gableApex - 0.08) < 0.01);
    expect(verges).toHaveLength(4);
    expect(verges.filter((p) => reach(p, 0)[1] < porch + 0.5)).toHaveLength(2);
    expect(pieces.some((p) => p.tint === 9 && p.style === 3)).toBe(true);
  });

  it.skipIf(!existsSync(PY))('el pórtico central queda abierto, con frontón escalonado y un mástil de 10 m', () => {
    const { pieces, h } = museum('regional');
    expect(highest(pieces)).toBeCloseTo(h.mast, 2);
    const [beam, , apex] = h.portico;
    const pediment = pieces.find((p) => p.tint === 9 && Math.abs(reach(p, 2)[0] - beam) < 0.01 && Math.abs(highest([p]) - apex) < 0.01)!;
    expect(size(pediment, 0)).toBeCloseTo(3.6, 1);
    const pillars = pieces.filter((p) => p.tint === 9 && size(p, 0) < 1 && reach(p, 2)[0] < 0 && Math.abs(highest([p]) - beam) < 0.01);
    expect(pillars).toHaveLength(2);
    // aire entre las columnas: nada más baja hasta el suelo delante de la pared
    const ahead = pieces.filter((p) => !pillars.includes(p) && reach(p, 1)[1] > -2.6 && reach(p, 0)[0] > 7.3 && reach(p, 0)[1] < 11.1 && reach(p, 2)[0] < 2.5);
    expect(ahead).toEqual([]);
  });
  it.skipIf(!existsSync(PY))('la pared llega hasta la punta de cada hastial aunque el contorno esté torcido unos centímetros', () => {
    const peaks: number[] = python(`${museumFixture}
R, F = frame('regional')
skew = [(s, d - 0.12 if (s, d) == (22.6, -2) else d + 0.12 if (s, d) == (0, -3) else d) for s, d in SHAPES['regional']]
crooked = models.plan('regional', specs['regional'], shapely.Polygon([O + R * s + F * d for s, d in skew]), {})
walls = [local('regional', v) for v, t, st, tint, top, vv, far in models.parts(crooked, specs['regional'], 0) if st == models.STONE]
top = specs['regional']['values']['gableApex']['value']
print(json.dumps([sum(1 for v in walls for s, d, z in v if abs(s - peak) < 0.1 and d > -4 and abs(z - top) < 0.01) for peak in (2.9, 15.5)]))
`);
    for (const found of peaks) expect(found).toBeGreaterThan(0);
  });
});

describe('Escenario 26: la franja despejada deja árboles delante', () => {
  it.skipIf(!existsSync(PY))('en Artes Visuales tiene el ancho del hastial principal, en Turismo 8 m al centro y en el Regional todo el frente', () => {
    const out = python(`${museumFixture}
def open_at(kind, s):
    R, F = frame(kind)
    return plans[kind]['clear'][0].contains(shapely.Point(O + R * s + F * 11))
print(json.dumps({k: [open_at(k, s) for s in spots] for k, spots in
  (('artes', (0.5, 11.5, 13, 23)), ('turismo', (3.7, 4.7, 11.7, 12.7)), ('regional', (0.5, 26)))}))
`);
    expect(out).toEqual({ artes: [true, true, false, false], turismo: [false, true, true, false], regional: [true, true] });
  });
});

describe('Escenario 39: ventanas propias en los museos y la Dirección de Turismo', () => {
  const GLASS = 2;
  // cada vidrio como [desde, hasta, d, abajo, arriba]
  const panes = (pieces: Part[]) => pieces.filter((p) => p.tint === GLASS).map((p) => ({ s: reach(p, 0), d: reach(p, 1), z: reach(p, 2), p }));

  it.skipIf(!existsSync(PY))('ninguna pared lleva las ventanas del motor', () => {
    for (const kind of ['artes', 'regional', 'turismo'] as const) expect(museum(kind).pieces.filter((p) => p.engine), kind).toEqual([]);
  });

  it.skipIf(!existsSync(PY))('Artes Visuales y Turismo tienen ventanas rectangulares en cada tramo del frente, bajo la galería', () => {
    for (const [kind, fronts] of [['artes', [[0, 12, 0], [12, 20, -3.5], [20, 27, 0]]], ['turismo', [[0, 16.4, 0]]]] as const) {
      const { pieces, h } = museum(kind);
      const [depth, low] = h.gallery;
      const posts = pieces.filter((p) => p.tint === 9 && size(p, 2) > 1.5 && size(p, 0) < 0.3 && size(p, 1) < 0.3 && reach(p, 2)[1] <= low + 0.01);
      for (const [s0, s1, d] of fronts) {
        const front = panes(pieces).filter((w) => size(w.p, 1) < 0.8 && w.s[0] >= s0 && w.s[1] <= s1 && Math.abs(w.d[0] - (d - depth + 0.27)) < 0.1);
        expect(front.length, `${kind} ${s0}`).toBeGreaterThanOrEqual(2);
        for (const w of front) {
          expect(w.p.points).toHaveLength(5); // cuatro esquinas y el centro del abanico
          expect(w.z[1]).toBeLessThan(low);
          // ningún poste delante
          for (const post of posts.filter((q) => Math.abs(reach(q, 1)[0] - d) < 0.3)) expect(reach(post, 0)[1] < w.s[0] || reach(post, 0)[0] > w.s[1]).toBe(true);
        }
      }
      // y en las demás paredes
      expect(panes(pieces).filter((w) => size(w.p, 0) < 0.3).length, kind).toBeGreaterThanOrEqual(4);
    }
  });

  it.skipIf(!existsSync(PY))('Artes Visuales y Turismo tienen una puerta de madera al centro, sin ventana, poste ni baranda delante', () => {
    for (const [kind, s0, s1, d] of [['artes', 0, 12, 0], ['turismo', 0, 16.4, 0]] as const) {
      const { pieces, h } = museum(kind);
      const [depth, , high] = h.gallery;
      const [width, height] = h.door;
      const doors = pieces.filter((p) => p.style === 2 && p.tint === 0);
      expect(doors, kind).toHaveLength(1);
      const [from, to] = reach(doors[0], 0);
      expect((from + to) / 2, kind).toBeCloseTo((s0 + s1) / 2, 0);
      expect(to - from).toBeCloseTo(width, 0);
      expect(reach(doors[0], 1)[0]).toBeCloseTo(d - depth + 0.12, 1);
      expect(reach(doors[0], 2)[0]).toBeCloseTo(h.floor, 2);
      expect(reach(doors[0], 2)[1]).toBeCloseTo(h.floor + height, 2);
      expect(reach(doors[0], 2)[1]).toBeLessThan(high);
      // delante, a la altura de una persona: nada en el plano de los postes ni vidrios en la pared (el borde del alero va arriba)
      const ahead = pieces.filter((p) => p !== doors[0] && reach(p, 1)[1] > d - depth + 0.05 && reach(p, 0)[1] > from && reach(p, 0)[0] < to
        && reach(p, 2)[1] > h.floor + 0.05 && reach(p, 2)[0] < h.floor + 1.5);
      expect(ahead.filter((p) => reach(p, 1)[0] < d + 0.1), kind).toEqual([]);
    }
  });

  it.skipIf(!existsSync(PY))('las del Regional son más anchas que altas y en arco rebajado, y hay una puerta en el pórtico', () => {
    const { pieces, h } = museum('regional');
    const windows = panes(pieces).filter((w) => Math.abs(w.z[0] - h.window[0]) < 0.01); // las de la puerta arrancan más arriba
    expect(windows.length).toBeGreaterThanOrEqual(8);
    const [, spring, rise] = h.window;
    for (const w of windows) {
      const width = Math.max(size(w.p, 0), size(w.p, 1));
      expect(width).toBeGreaterThan(w.z[1] - w.z[0]);
      expect(w.z[1]).toBeCloseTo(spring + rise, 2);
      expect(rise).toBeLessThan(width / 2);
      expect(w.z[1]).toBeLessThan(h.eave);
      expect(w.p.points.filter((q) => q[2] > spring + 0.05).length).toBeGreaterThanOrEqual(5); // el arco
    }
    // la puerta: entre las columnas (7,4 a 11), sobre la pared del fondo (d = -3), desde el suelo
    const door = pieces.filter((p) => p.tint === 0 && p.style === 8 && reach(p, 2)[0] === 0 && reach(p, 0)[0] > 7.9 && reach(p, 0)[1] < 10.5);
    expect(door).toHaveLength(1);
    expect(reach(door[0], 1)[0]).toBeGreaterThan(-3); // delante de la pared del fondo
    expect(reach(door[0], 1)[0]).toBeLessThan(-2.7);
    expect(highest(door)).toBeLessThan(h.portico[0]);
  });

  it.skipIf(!existsSync(PY))('ninguna ventana del Regional queda cortada por una esquina ni detrás de un poste del pórtico', () => {
    const out = python(`${museumFixture}
spec = specs['regional']
glass = [local('regional', v)[:, :2] for v, t, st, tint, *_ in models.parts(plans['regional'], spec, 0) if tint == models.GLASS]
R, F = frame('regional')
corners = np.array([((q - O) @ R, (q - O) @ F) for q in shapely.get_coordinates(plans['regional']['walls'].exterior)])
def on_one_wall(ends):
    # el vidrio y su marco caben enteros en un tramo de pared, apenas delante
    for a, b in zip(corners, corners[1:]):
        length = np.linalg.norm(b - a)
        u = (b - a) / length
        if all(models.FRAME <= (q - a) @ u <= length - models.FRAME and abs(u[0] * (q - a)[1] - u[1] * (q - a)[0]) < 0.45 for q in ends): return True
    return False
s0, s1 = SHAPES['regional'][2][0], SHAPES['regional'][3][0]
side = spec['values']['pillar']['value']
cut, hidden = [], []
for p in glass:
    ends = max(((a, b) for a in p for b in p), key=lambda e: np.linalg.norm(e[0] - e[1]))
    lo, hi = sorted(q[0] for q in ends)
    at = [round(float(lo), 2), round(float(hi), 2)]
    if not on_one_wall(ends): cut.append(at)
    # de frente: nada en el ancho de las columnas
    if hi - lo > 0.3 and any(lo - models.FRAME < a + side and hi + models.FRAME > a for a in (s0, s1 - side)): hidden.append(at)
print(json.dumps({'panes': len(glass), 'cut': cut, 'hidden': hidden}))
`);
    expect(out.panes).toBeGreaterThanOrEqual(10);
    expect(out.cut).toEqual([]);
    expect(out.hidden).toEqual([]);
  });

  it.skipIf(!existsSync(PY))('la Dirección de Turismo es más baja que Artes Visuales y su hastial mira al lado de Mitre', () => {
    const { pieces, h } = museum('turismo');
    const roof = pieces.filter((p) => p.tint === 11);
    expect(highest(roof)).toBeCloseTo(h.ridge, 1);
    expect(h.ridge).toBeLessThan(museum('artes').h.ridge);
    expect(within(pieces.flatMap((p) => p.points), [[0, 0], [16.4, 0], [16.4, -15.9], [0, -15.9]], 0.35)).toBe(true);
    // el borde blanco del hastial: 6 m de ancho, centrado, hasta 5 m, en la pared del frente
    const verge = pieces.filter((p) => p.tint === 9 && size(p, 1) < 0.4 && Math.abs(highest([p]) - h.gableApex - 0.08) < 0.01);
    expect(verge).toHaveLength(2);
    expect(Math.min(...verge.map((p) => reach(p, 0)[0]))).toBeCloseTo(8.2 - h.gableWidth / 2, 1);
    expect(Math.max(...verge.map((p) => reach(p, 0)[1]))).toBeCloseTo(8.2 + h.gableWidth / 2, 1);
    for (const p of verge) expect(reach(p, 1)[0]).toBeCloseTo(-h.gallery[0] - 0.05, 1);
    for (const [x, y] of [[3, -5], [8.2, -4], [8.2, -12], [14, -9]]) expect(coverage(roof.filter((p) => highest([p]) > 2.9), x, y), `${x} ${y}`).toBe(1);
  });
});

describe('Escenario 27: la Dirección de Turismo se ubica por su nombre', () => {
  it.skipIf(!existsSync(PY))('si no está o falta Mitre, el bake se detiene y la nombra', () => {
    const out: string[] = python(`${museumFixture}
def fails(f):
    try: f()
    except SystemExit as e: return str(e)
    return ''
print(json.dumps([fails(lambda: models.locate(specs['turismo'], {}, {})), fails(lambda: models.plan('turismo', specs['turismo'], footprint('turismo'), {}))]))
`);
    expect(out[0]).toContain('Dirección de Turismo');
    expect(out[1]).toMatch(/Dirección de Turismo.*Mitre/);
  });
});

describe('Escenario 26: los museos de noche', () => {
  it.skipIf(!existsSync(PY))('su número de color no les enciende el brillo de local comercial', () => {
    const paints: number[] = python(`import json, models; print(json.dumps([models.PAINTS['artes'], models.PAINTS['regional'], models.PAINTS['turismo']]))`);
    // la misma cuenta que buildings.ts: r3 = fract(r * 17.7 + .41), y brilla si pasa de 0,45
    for (const byte of paints) expect(((byte / 255) * 17.7 + 0.41) % 1).toBeLessThanOrEqual(0.45);
  });
});

describe('Escenario 26: los museos sobre los tiles', () => {
  it.skipIf(!existsSync(PY))('quitan su bloque, ponen el modelo con su nombre, despejan árboles sin tocar al vecino y repetir da lo mismo', () => {
    const out = python(`${museumFixture}${tileHelpers}
import shutil
os.makedirs(OUT + '/t')
beside = shapely.box(600, 300, 610, 310)
record = lambda g, h, name: [*[round((v - 500) * 4) for v in g.bounds], 0, h * 4, name]
old = [block(footprint('artes'), 6, models.byte(footprint('artes'))), block(beside, 5, 200)]
tile(OUT + '/b/0_0.bin', old, 1000, ['', specs['artes']['name']], [record(footprint('artes'), 6, 1), record(beside, 5, 0)])
tile(OUT + '/m/0_0.bin', old, 1000, None, None)
tile(OUT + '/l/0_0.bin', old, 4000, None, None)
R, F = frame('artes')
# (s, d, altura): encima, delante, en el entrante, lejos al frente, al costado y detrás
trees = [(6, -10, 8), (13, 8, 8.1), (16, -1, 8.2), (13, 22, 8.3), (-9, -10, 8.4), (13, -30, 8.5), (18, 8, 8.6)]
t = np.array([[round((p[0] - 500) * 16), 0, round(-(p[1] - 500) * 16), round(h * 10)] for p, h in ((O + R * s + F * d, h) for s, d, h in trees)], 'i2')
codec.write(OUT + '/t/0_0.bin', {}, {'t': t})
again = tempfile.mkdtemp(); shutil.copytree(OUT, again, dirs_exist_ok=True)
for d in (OUT, again): models.build(d, specs['artes'], plans['artes'], [footprint('artes')])
q = pitches.read_tile(OUT + '/b/0_0.bin')[1]
head, s = pitches.read_tile(OUT + '/b/0_0.bin')
result = {'old': int((q['a'][:, 1] == models.byte(footprint('artes'))).sum()), 'neighbour': int((q['a'][:, 1] == 200).sum()),
          'records': sorted({(head['names'][r[6]], (r[5] - r[4]) / 4) for r in s['info'].reshape(-1, 7).tolist()}),
          'trees': sorted((pitches.read_tile(OUT + '/t/0_0.bin')[1]['t'][:, 3] / 10).tolist()),
          'same': all(open(OUT + '/' + k + '/0_0.bin.gz', 'rb').read() == open(again + '/' + k + '/0_0.bin.gz', 'rb').read() for k in 'bmlt')}
for d in (OUT, again): shutil.rmtree(d)
print(json.dumps(result))
`);
    expect(out.old).toBe(0);
    expect(out.neighbour).toBe(8);
    expect(out.records).toEqual([['', 5], ['Museo Municipal de Artes Visuales', 7]]);
    expect(out.trees).toEqual([8.3, 8.4, 8.5, 8.6]);
    expect(out.same).toBe(true);
  });
});

describe('Escenario 28: los museos también se dicen estimados', () => {
  it('registry/map.json y "About" los nombran, con el frente de los museos por conocimiento local y las ventanas estimadas', () => {
    const r = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'modelled-buildings');
    const about: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ');
    for (const name of ['Museo Municipal de Artes Visuales', 'Museo Regional Pueblo de Luis', 'Dirección de Turismo']) {
      expect(r.coverage).toContain(name);
      expect(about).toContain(name);
    }
    for (const text of [r.limitations, about]) {
      expect(text).toMatch(/front of (each|the two) museums?[^.]*local knowledge/i);
      expect(text).toMatch(/windows[^.]*second gable[^.]*estimated/i);
      expect(text).toMatch(/Dirección de Turismo[^.]*outline and name[^.]*OpenStreetMap/i);
      expect(text).toMatch(/front faces Mitre[^.]*roof slopes on all four sides[^.]*local knowledge[^.]*estimated without a photo/i);
      expect(text).toMatch(/doors[^.]*Artes Visuales[^.]*Dirección de Turismo[^.]*estimated/i);
    }
  });
});

describe.skipIf(!baked)('Tramo 9 en el mapa generado', () => {
  const G = join(ROOT, '.geo', 'trelew');
  const facts = () => python(`
import json, numpy as np, shapely, models
rows, ways = models.sources(${JSON.stringify(G)})
named, streets = models.places(${JSON.stringify(G)})
out = {}
for kind in ('artes', 'regional', 'turismo'):
    spec = models.load()[kind]
    old = models.locate(spec, rows, named)
    plan = models.plan(kind, spec, old, streets)
    out[kind] = {'name': spec['name'], 'ring': list(old.exterior.coords), 'paint': models.PAINTS[kind], 'old': models.byte(old),
                 'top': spec['values']['mast' if kind == 'regional' else 'ridge']['value'], 'area': list(plan['clear'][0].exterior.coords)}
print(json.dumps(out))
`);
  let cached: ReturnType<typeof facts>;
  const data = () => (cached ??= facts());
  const KINDS = ['artes', 'regional', 'turismo'] as const;

  it('Escenario 26: cada uno está una vez, sin el bloque, dentro de su contorno y con su altura', () => {
    for (const kind of KINDS) {
      const g = data()[kind];
      const close = (v: { x: number; n: number }) => within([[v.x, v.n]], g.ring, 3);
      const mine = [...vertices('b')].filter((v) => v.byte === g.paint && close(v));
      expect(mine.length, kind).toBeGreaterThan(0);
      expect(within(mine.map((v) => [v.x, v.n]), g.ring, 1.5), kind).toBe(true);
      const zs = mine.map((v) => v.z);
      expect(Math.abs(Math.max(...zs) - Math.min(...zs) - 4 - g.top), kind).toBeLessThanOrEqual(0.5);
      for (const k of ['b', 'm'] as const) expect([...vertices(k)].filter((v) => v.byte === g.old && close(v)), kind).toEqual([]);
      expect(mapRecords().filter((r) => r.name === g.name).length, kind).toBeGreaterThan(0);
    }
  });

  it('Escenario 26: el piso de la galería de Turismo queda sobre el suelo en todo su largo', () => {
    const out = python(`
import json, numpy as np, shapely, models, pitches
rows, ways = models.sources(${JSON.stringify(G)})
named, streets = models.places(${JSON.stringify(G)})
spec = models.load()['turismo']
plan = models.plan('turismo', spec, models.locate(spec, rows, named), streets)
face = plan['facade']
x, n = face.at(0, 0)
tx, ty = int(x // 1000), int(n // 1000)
tris = pitches._triangles(pitches.read_tile(${JSON.stringify(tiles)} + f'/g/{tx}_{ty}.bin')[1], tx * 1000 + 500, ty * 1000 + 500)
tree = shapely.STRtree(shapely.polygons(tris[:, :, :2]))
def ground(p): return max(float(pitches._plane(tris[k], *p)) for k in tree.query(shapely.Point(p), predicate='intersects'))
depth, floor = spec['values']['gallery']['value'][0], spec['values']['floor']['value']
top = ground(plan['front']) + floor
print(json.dumps({'floor': floor, 'gap': min(top - ground(face.at(s, -d)) for s in np.linspace(0, face.length, 80) for d in np.linspace(0, depth, 9))}))
`);
    expect(out.gap).toBeGreaterThan(0.05);
    expect(out.floor - 0.25).toBeLessThanOrEqual(0.5);
  });

  it('Escenario 26: ningún árbol los atraviesa ni los tapa del todo de frente', () => {
    const trees = drawnTrees();
    for (const kind of KINDS) {
      const { area } = data()[kind];
      expect(trees.filter(([x, n, h]) => within([[x, n]], area, Math.min(0.5 * h, 6.4) + 0.25)), kind).toEqual([]);
    }
  });
});

// Catedral inventada: un bloque con patio, girado 23 grados, con la forma del real. s va al este y n al norte, desde
// la esquina oeste del frente.
const churchFixture = `
import json, math, os, shutil, tempfile, numpy as np, shapely, shapely.affinity, codec, models, pitches
specs = models.load()
spec = specs['catedral']
O = np.array((300.0, 300.0))
def placed(points): return shapely.transform(shapely.affinity.rotate(points, 23, origin=(0, 0)), lambda c: c + O)
PATIO = [(14, -7.7), (15, -36), (34, -36), (34, -8), (17, -5)]
RING = [(0, 0), (0, -45), (40, -45), (48, -40), (40, 4), (30, 18), (11, 5.5), (12.5, 0)]
lot = placed(shapely.Polygon(RING, [PATIO]))
point = placed(shapely.Point(6, -20))
ways = {spec['point']: point}
rows = {'x': ('OpenStreetMap', lot)}
plan = models.plan('catedral', spec, lot, ways)
h = {k: e['value'] for k, e in spec['values'].items()}
a, b = np.array(plan['face'])
along = (b - a) / np.linalg.norm(b - a); ahead = np.array((-along[1], along[0]))
# cada punto como (metros por el frente desde su esquina oeste, hacia la calle, altura)
local = lambda v: np.column_stack([(v[:, :2] - a) @ along, (v[:, :2] - a) @ ahead, v[:, 2]])
`;
type ChurchPart = Part & { engine: boolean };
let churchCache: { pieces: ChurchPart[]; h: Record<string, any>; wing: number[][] } | undefined;
const church = () => (churchCache ??= python(`${churchFixture}
out = [{'points': local(v).tolist(), 'tris': t.tolist(), 'style': st, 'tint': tint, 'far': far, 'engine': vv is None} for v, t, st, tint, top, vv, far in models.parts(plan, spec, 0)]
ring = np.array(plan['whole'].exterior.coords)
ring = local(np.column_stack([ring, np.zeros(len(ring))]))[:, :2]
print(json.dumps({'pieces': out, 'h': h, 'wing': ring.tolist()}))
`) as { pieces: ChurchPart[]; h: Record<string, any>; wing: number[][] });

describe('Escenario 37: la catedral se separa del resto de su bloque', () => {
  it.skipIf(!existsSync(PY))('el ala mide 12,5 m al frente y 45 m al oeste, suma con el resto el bloque entero y contiene la torre', () => {
    const out = python(`${churchFixture}
wing, rest = plan['whole'], plan['rest']
print(json.dumps({'front': float(np.linalg.norm(b - a)), 'side': float(np.linalg.norm(a - np.array(placed(shapely.Point(0, -45)).coords[0]))),
  'north': float(ahead[1]), 'gap': float(lot.symmetric_difference(wing.union(rest)).area), 'overlap': float(wing.intersection(rest).area),
  'wing': float(wing.area), 'holes': len(rest.interiors), 'patio': float(rest.intersection(placed(shapely.Polygon(PATIO))).area),
  'tower': local(np.column_stack([np.array(plan['tower'].exterior.coords), np.zeros(5)]))[:, :2].tolist(),
  'inside': float(plan['tower'].difference(wing).area), 'point': bool(wing.contains(point))}))
`);
    expect(Math.abs(out.front - 12.5)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(out.side - 45)).toBeLessThanOrEqual(0.5);
    expect(out.north).toBeGreaterThan(0.8);
    for (const area of [out.gap, out.overlap, out.patio, out.inside]) expect(area).toBeLessThan(0.05);
    expect(out).toMatchObject({ holes: 0, point: true });
    // el ala: el frente por 45 m, ensanchada hacia el fondo
    expect(out.wing).toBeGreaterThan(12.5 * 45);
    expect(out.wing).toBeLessThan(15.5 * 45);
    // la torre, de 3 m de lado, en la esquina este del frente
    const s = out.tower.map((p: number[]) => p[0]), d = out.tower.map((p: number[]) => p[1]);
    expect([Math.min(...s), Math.max(...s)].map((v) => Math.round(v * 10) / 10)).toEqual([9.5, 12.5]);
    expect(Math.min(...d)).toBeCloseTo(-3, 1);
  });

  it.skipIf(!existsSync(PY))('si falta el punto, no cae en un solo edificio o una medida no se cumple, el bake se detiene y la nombra', () => {
    const out: string[] = python(`${churchFixture}
def fails(f):
    try: f()
    except SystemExit as e: return str(e)
    return ''
grown = lambda x, y: placed(shapely.Polygon([(s * x, n * y) for s, n in RING], [[(s * x, n * y) for s, n in PATIO]]))
print(json.dumps([fails(lambda: models.at_point(spec, rows, {})),
  fails(lambda: models.at_point(spec, {}, ways)), fails(lambda: models.at_point(spec, {**rows, 'y': rows['x']}, ways)),
  fails(lambda: models.plan('catedral', spec, grown(1.1, 1), ways)), fails(lambda: models.plan('catedral', spec, grown(1, 1.1), ways)),
  fails(lambda: models.plan('catedral', spec, shapely.Polygon(lot.exterior), ways))]))
`);
    for (const why of out) expect(why).toContain('Catedral María Auxiliadora');
    expect(out[0]).toContain('point');
    expect(out[1]).toContain('0 buildings');
    expect(out[2]).toContain('2 buildings');
    expect(out[3]).toContain('front');
    expect(out[4]).toContain('west side');
    expect(out[5]).toContain('courtyard');
  });

  it.skipIf(!existsSync(PY))('sobre los tiles: el resto queda como estaba, de cerca y de lejos, y solo el ala responde con el nombre', () => {
    const out = python(`${churchFixture}${tileHelpers}
old = block(shapely.Polygon(lot.exterior), 9, models.byte(lot))
record = [*[round((v - 500) * 4) for v in lot.bounds], 0, 36, 0]
tile(OUT + '/b/0_0.bin', [old], 1000, [''], [record])
tile(OUT + '/m/0_0.bin', [old], 1000, None, None)
tile(OUT + '/l/0_0.bin', [old], 4000, None, None)
again = tempfile.mkdtemp(); shutil.copytree(OUT, again, dirs_exist_ok=True)
for d in (OUT, again): models.build(d, spec, plan, [lot])
def surface(kind, size, mine):
    s = pitches.read_tile(OUT + '/' + kind + '/0_0.bin')[1]
    p, a = s['p'].astype(float), s['a']
    tris = [t for t in s['i'].reshape(-1, 3) if (a[t[0], 1] == models.byte(lot)) == mine]
    xy = np.column_stack([p[:, 0] / 16 + size / 2, -p[:, 2] / 16 + size / 2])
    return s, tris, p, xy
out = {}
for kind, size in (('b', 1000), ('m', 1000), ('l', 4000)):
    s, tris, p, xy = surface(kind, size, True)
    roof = shapely.union_all([shapely.Polygon(xy[t]) for t in tris if shapely.Polygon(xy[t]).area > 0.5])
    used = np.unique(np.concatenate(tris))
    out[kind] = {'area': float(roof.symmetric_difference(plan['rest']).area), 'attrs': np.unique(s['a'][used], axis=0).tolist(),
                 'v': [float(p[used, 3].min() / 8), float(p[used, 3].max() / 8)], 'z': [float(p[used, 1].min() / 16), float(p[used, 1].max() / 16)],
                 'model': int((s['a'][:, 1] == models.PAINTS['catedral']).sum())}
head, s = pitches.read_tile(OUT + '/b/0_0.bin')
boxes = [(head['names'][r[6]], shapely.box(r[0] / 4 + 500, r[1] / 4 + 500, r[2] / 4 + 500, r[3] / 4 + 500), (r[5] - r[4]) / 4) for r in s['info'].reshape(-1, 7).tolist()]
def answers(area):
    x0, y0, x1, y1 = area.bounds
    inner = area.buffer(-1.3)
    found, miss = set(), 0
    for x in np.arange(x0, x1, 0.7):
        for y in np.arange(y0, y1, 0.7):
            q = shapely.Point(x, y)
            if not inner.contains(q): continue
            names = {name for name, g, _ in boxes if g.covers(q)}
            found |= names
            miss += not names
    return [sorted(found), miss]
out['wing'], out['rest'] = answers(plan['whole']), answers(plan['rest'])
out['patio'] = answers(placed(shapely.Polygon(PATIO)).difference(plan['whole'].buffer(1.3)))[0]
out['heights'] = sorted({(name, height) for name, _, height in boxes})
out['same'] = all(open(OUT + '/' + k + '/0_0.bin.gz', 'rb').read() == open(again + '/' + k + '/0_0.bin.gz', 'rb').read() for k in 'bml')
for d in (OUT, again): shutil.rmtree(d)
print(json.dumps(out))
`);
    for (const k of ['b', 'm', 'l']) {
      // el patio incluido: se compara el techo del resto con su contorno
      expect(out[k].area, k).toBeLessThan(3);
      expect(out[k].attrs, k).toHaveLength(1);
      expect([out[k].attrs[0][0], out[k].attrs[0][2], out[k].attrs[0][3]], k).toEqual([3, 9, 0]);
      expect([out[k].z, out[k].v], k).toEqual([[0, 9], [0, 9]]);
      expect(out[k].model, k).toBeGreaterThan(0);
    }
    expect(out.wing).toEqual([['Catedral María Auxiliadora'], 0]);
    expect(out.rest).toEqual([[''], 0]);
    expect(out.patio).toEqual([]);
    expect(out.heights).toEqual([['', 9], ['Catedral María Auxiliadora', 11], ['Catedral María Auxiliadora', 20]]);
    expect(out.same).toBe(true);
  });
});

// arco de medio punto: los hombros quedan medio ancho por debajo de la clave, al centro, con una curva entre medio
const expectArch = (p: Part) => {
  const [[s0, s1], [, apex]] = [reach(p, 0), reach(p, 2)];
  const sides = p.points.filter((q) => q[0] - s0 < 0.01 || s1 - q[0] < 0.01);
  const shoulder = Math.max(...sides.map((q) => q[2]));
  expect(apex - shoulder).toBeCloseTo((s1 - s0) / 2, 1);
  for (const q of p.points.filter((q) => apex - q[2] < 0.01)) expect(q[0]).toBeCloseTo((s0 + s1) / 2, 1);
  expect(new Set(p.points.filter((q) => q[2] > shoulder + 0.01).map((q) => q[2].toFixed(2))).size).toBeGreaterThan(2);
};

describe('Escenario 26: la catedral tiene forma propia', () => {
  it.skipIf(!existsSync(PY))('nave blanca de 8 a 11 m con techo rojo, borde marrón claro y cruz hasta 13 m; torre de 17, 20 y 22 m', () => {
    const { pieces, h } = church();
    expect([h.eave, h.ridge, h.cross, h.towerWall, h.octagon, h.towerCross]).toEqual([8, 11, 13, 17, 20, 22]);
    const roof = pieces.filter((p) => p.tint === 10);
    expect(highest(roof)).toBeCloseTo(11, 2);
    const [[s0, s1], [d0]] = [0, 1].map((k) => reach({ ...roof[0], points: roof.flatMap((p) => p.points) }, k));
    expect(s0).toBeCloseTo(2.5, 0);
    expect(s1).toBeLessThan(10.5); // la nave de 7 m, apenas torcida respecto del frente
    expect(d0).toBeLessThan(-44);
    expect(Math.min(...roof.flatMap((p) => p.points.map((q) => q[2])))).toBeCloseTo(8, 2); // el alero
    // las paredes de la nave, blancas: abajo hasta el pórtico y arriba hasta el techo
    for (const [z0, z1] of [[-4, 4], [4, 11]]) {
      const walls = pieces.filter((p) => Math.abs(reach(p, 2)[0] - z0) < 0.01 && Math.abs(reach(p, 2)[1] - z1) < 0.01);
      expect(walls.map((p) => [p.style, p.tint]), `paredes de ${z0} a ${z1} m`).toEqual([[0, 9]]);
    }
    // el borde del hastial: color del material sin tinte, sobre los dos faldones
    const verge = pieces.filter((p) => p.tint === 0 && p.style === 0 && highest([p]) > 10.9);
    expect(verge.length).toBeGreaterThanOrEqual(2);
    // la cruz de la nave, al medio del frente, y la de la torre, sobre su centro
    const crosses = pieces.filter((p) => p.style === 8 && highest([p]) > 12);
    expect(highest(crosses.filter((p) => reach(p, 0)[1] < 8))).toBeCloseTo(13, 2);
    expect(highest(crosses.filter((p) => reach(p, 0)[0] > 9))).toBeCloseTo(22, 2);
    expect(highest(pieces)).toBeCloseTo(22, 2);
    // cuerpo de la torre, de 3 x 3 m al este del frente, y el octógono más angosto
    const tower = pieces.filter((p) => highest([p]) === 17);
    expect(tower.length).toBeGreaterThan(0);
    expect(reach(tower[0], 0)[1] - reach(tower[0], 0)[0]).toBeCloseTo(3, 1);
    const octagon = pieces.filter((p) => highest([p]) === 20);
    expect(octagon).toHaveLength(1);
    expect(new Set(octagon[0].points.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`)).size).toBe(8);
    expect(reach(octagon[0], 0)[1] - reach(octagon[0], 0)[0]).toBeLessThan(2.8);
  });

  it.skipIf(!existsSync(PY))('cuerpos bajos claros a los costados: el oeste de 7 m junto a la nave a 5 m, y el este de 5 m', () => {
    const { pieces } = church();
    const low = pieces.filter((p) => p.tint === 9 && reach(p, 1)[0] < -40 && highest([p]) <= 7.01);
    const west = low.filter((p) => reach(p, 0)[0] < 1), east = low.filter((p) => reach(p, 0)[1] > 11);
    expect(west).toHaveLength(1);
    expect(highest(west)).toBeCloseTo(7, 1);
    expect(Math.max(...west[0].points.filter((q) => q[0] < 0.5 && q[1] > -1).map((q) => q[2]))).toBeCloseTo(5, 1);
    expect(highest(east)).toBeCloseTo(5, 2);
  });

  it.skipIf(!existsSync(PY))('pórtico de 4 m con tres puertas en arco, ventana redonda, dos pares en arco y ranura oscura en la torre', () => {
    const { pieces } = church();
    const flatten = (p: Part) => ({ piece: p, s: (reach(p, 0)[0] + reach(p, 0)[1]) / 2, w: reach(p, 0)[1] - reach(p, 0)[0], z: reach(p, 2), d: reach(p, 1) });
    // las puertas: hojas de madera, retiradas en el pórtico
    const doors = pieces.filter((p) => p.style === 2).map(flatten);
    expect(doors.map((p) => Math.round(p.s * 10) / 10).sort((x, y) => x - y)).toEqual([3.7, 6, 8.3]);
    for (const door of doors) {
      expect(door.d[1]).toBeLessThan(-0.8);
      expect(door.z[1]).toBeLessThan(3.8);
      expectArch(door.piece);
    }
    // el pórtico: su techo y la pared de arriba empiezan a los 4 m, y el borde del frente sube 0,1 m más
    const front = pieces.filter((p) => reach(p, 0)[1] - reach(p, 0)[0] > 6 && reach(p, 2)[0] > 3.5 && reach(p, 2)[1] < 4.5);
    const spans = front.map((p) => [...reach(p, 1), ...reach(p, 2)].map((v) => Math.round(v * 100) / 100));
    expect(spans.sort((x, y) => x[0] - y[0])).toEqual([[-1.2, 0, 3.75, 4], [-0.05, 0.15, 3.7, 4.1]]);
    // cuatro pilares hasta el techo del pórtico, que deja tres vanos
    const pillars = pieces.filter((p) => reach(p, 2)[0] === -4 && reach(p, 0)[1] - reach(p, 0)[0] < 0.5 && reach(p, 1)[0] > -0.5).map(flatten);
    expect(pillars).toHaveLength(4);
    const glass = pieces.filter((p) => p.tint === 2).map(flatten);
    const round = glass.filter((p) => p.w > 1.5);
    expect(round).toHaveLength(1);
    expect(round[0].s).toBeCloseTo(6, 1);
    expect(Math.abs(round[0].w - (round[0].z[1] - round[0].z[0]))).toBeLessThan(0.15); // la cara se redondea a la grilla del tile
    const pairs = glass.filter((p) => p.w < 0.6 && p.z[1] < 8);
    expect(pairs.map((p) => p.s > 6).sort()).toEqual([false, false, true, true]);
    for (const pane of pairs) expectArch(pane.piece);
    const slot = glass.filter((p) => p.z[1] - p.z[0] > 5);
    expect(slot).toHaveLength(3); // al frente y a los dos costados de la torre; atrás queda lisa
    expect(slot.filter((p) => p.d[0] > 0)).toHaveLength(1);
  });

  it.skipIf(!existsSync(PY))('nada sale del ala más de 1,5 m, ninguna pared lleva ventanas del motor y de lejos quedan torre y nave', () => {
    const { pieces, wing } = church();
    expect(pieces.every((p) => !p.engine)).toBe(true);
    for (const p of pieces) expect(within(p.points, wing, 1.5), JSON.stringify([0, 1, 2].map((k) => reach(p, k)))).toBe(true);
    const far = pieces.filter((p) => p.far);
    expect(highest(far)).toBe(20);
    expect(far.some((p) => p.tint === 10)).toBe(true);
  });
});

describe('Escenario 28: la catedral también se dice estimada', () => {
  it('registry/map.json y "About" dicen que la separación y la torre son estimadas', () => {
    const r = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'modelled-buildings');
    const about: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ');
    for (const text of [r.limitations, about]) {
      expect(text).toMatch(/Catedral María Auxiliadora/);
      expect(text).toMatch(/which part of the block is the cathedral[^.]*tower[^.]*estimated/i);
    }
    expect(r.coverage).toContain('Catedral María Auxiliadora');
  });
});

describe.skipIf(!baked)('Tramo 15 en el mapa generado', () => {
  const G = join(ROOT, '.geo', 'trelew');
  const facts = () => python(`
import json, numpy as np, shapely, models, pitches
spec = models.load()['catedral']
rows, ways = models.sources(${JSON.stringify(G)})
old = models.at_point(spec, rows, ways)
plan = models.plan('catedral', spec, old, ways)
wing, rest = plan['whole'], plan['rest']
a, b = np.array(plan['face'])
others = [g for _, g in rows.values() if g is not old and g.area >= 12 and g.distance(wing) < 20]
print(json.dumps({'front': float(np.linalg.norm(b - a)), 'area': [float(wing.area), float(rest.area), float(old.area)],
  'overlap': float(sum(wing.intersection(g).area for g in [rest, *others])), 'paved': float(sum(g.area for g in pitches._paved(${JSON.stringify(tiles)}, wing))),
  'ring': list(wing.exterior.coords), 'paint': models.PAINTS['catedral'], 'old': models.byte(old)}))
`);
  let cached: ReturnType<typeof facts>;
  const data = () => (cached ??= facts());

  it('Escenario 37: 12,5 m de frente, unos 635 m² de ala y el resto sin hueco, sin pisar vecinos, veredas ni calzadas', () => {
    const g = data();
    expect(Math.abs(g.front - 12.5)).toBeLessThanOrEqual(0.5);
    const [wing, rest, block] = g.area;
    expect(Math.abs(wing - 635)).toBeLessThan(10);
    expect(Math.abs(wing + rest - block)).toBeLessThan(0.1);
    expect(g.overlap).toBeLessThan(0.05);
    expect(g.paved).toBeLessThan(0.05);
  });

  it('Escenario 26: 22 m hasta la cruz, sin salirse del ala, y al tocarla aparece su nombre', () => {
    const g = data();
    const close = (v: { x: number; n: number }, margin: number) => within([[v.x, v.n]], g.ring, margin);
    const mine = [...vertices('b')].filter((v) => v.byte === g.paint && close(v, 3));
    expect(mine.length).toBeGreaterThan(0);
    expect(within(mine.map((v) => [v.x, v.n]), g.ring, 1.5)).toBe(true);
    const zs = mine.map((v) => v.z);
    expect(Math.abs(Math.max(...zs) - Math.min(...zs) - 4 - 22)).toBeLessThanOrEqual(0.5);
    // el resto conserva su color y su altura
    const kept = [...vertices('b')].filter((v) => v.byte === g.old && within([[v.x, v.n]], g.ring, 40));
    expect(kept.length).toBeGreaterThan(0);
    expect(Math.abs(Math.max(...kept.map((v) => v.z)) - Math.min(...kept.map((v) => v.z)) - 4 - 9.8)).toBeLessThanOrEqual(0.2);
    expect(mapRecords().filter((r) => r.name === 'Catedral María Auxiliadora').length).toBeGreaterThan(0);
  });
});

const EXTRACT = join(ROOT, '.geo', 'trelew', 'osm', 'region.osm.pbf');

describe('Escenario 28: el sector de techos turquesas se dice estimado', () => {
  it('registry/map.json lo registra como "simulated" y "About" lo dice en inglés', () => {
    const r = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'turquoise-roofs');
    expect(r.class).toBe('simulated');
    expect(r.limitations).toMatch(/turquoise[^.]*whole sector[^.]*not house by house/i);
    expect(r.limitations).toMatch(/limits[^.]*approximate/i);
    expect(r.limitations).toMatch(/local knowledge/i);
    expect(r.license).toContain('ODbL');
    const about: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ');
    expect(about).toMatch(/turquoise roofs[^.]*whole sector[^.]*limits are approximate/i);
  });
});

describe('Escenario 30: casas con techo turquesa', () => {
  it('el sector es aproximado y la receta lo pinta después de los modelos y antes de renovar la versión', () => {
    const sector = JSON.parse(read(join(CITY_DIR, 'bake', 'roofs.json')));
    expect(sector.approximate).toBe(true);
    expect(sector.maxArea).toBe(500);
    const recipe = read(RECIPE);
    const at = recipe.indexOf('bake/roofs.py');
    expect(at).toBeGreaterThan(recipe.indexOf('bake/models.py'));
    expect(at).toBeLessThan(recipe.lastIndexOf('codec.py'));
  });

  it.skipIf(!existsSync(PY) || !existsSync(EXTRACT))('el sector toma las manzanas de los dos lados de Mario Abel Amaya y de Porcel de Peralta', () => {
    const inside = [[1600, 1300], [1550, 1180], [1400, 990], [1600, 1040], [1740, 1190]];
    const outside = [[1400, 1300], [1750, 1050], [1620, 950], [1850, 1150], [1300, 1100]];
    const script = `
import json, shapely, roofs
area = roofs.sector(roofs.load(), ${JSON.stringify(EXTRACT)})
print(json.dumps([bool(area.covers(shapely.Point(p))) for p in ${JSON.stringify([...inside, ...outside])}]))
`;
    expect(python(script)).toEqual([...inside.map(() => true), ...outside.map(() => false)]);
  });

  it.skipIf(!existsSync(PY))('solo cambia el color del techo de las casas de menos de 500 m² con el centro dentro', () => {
    // Un sector inventado con una casa, un galpón de 600 m² adentro y una casa afuera, escritos en tiles de cerca, medios y lejanos
    const script = `
import json, os, tempfile, numpy as np, shapely, codec, models, pitches, roofs
area = shapely.box(1000, 1000, 1200, 1200)
shapes = [shapely.box(1010, 1010, 1020, 1018), shapely.box(1050, 1050, 1080, 1070), shapely.box(1300, 1010, 1310, 1018)]
houses = roofs.houses(shapes, area, 500)
out = tempfile.mkdtemp()
def corners(g, size, k):
    x0, n0, x1, n1 = g.bounds
    ox = k * size + size / 2
    return [[round((x - ox) * 16), z * 16, round(-(n - ox) * 16), 8] for z in (0, 4) for x, n in ((x0, n0), (x1, n0), (x1, n1))]
files = [('b', 1000, 1), ('m', 1000, 1), ('l', 4000, 0)]
for kind, size, k in files:
    os.makedirs(f'{out}/{kind}')
    p = np.array([v for g in shapes for v in corners(g, size, k)], 'i2')
    a = np.array([(0, models.byte(g), 4, 0) for g in shapes for _ in range(6)], 'u1')
    i = np.array([j * 6 + v for j in range(3) for v in (0, 1, 2, 3, 4, 5)], 'u2')
    codec.write(f'{out}/{kind}/{k}_{k}.bin', {'names': ['']}, {'p': p, 'a': a, 'i': i})
def read():
    return {kind: pitches.read_tile(f'{out}/{kind}/{k}_{k}.bin')[1] for kind, size, k in files}
before = read()
roofs.paint(out, houses)
after = read()
roofs.paint(out, houses)
again = read()
same = lambda x, y: all(np.array_equal(x[f][s], y[f][s]) for f in x for s in x[f])
print(json.dumps({'houses': len(houses),
    'tints': {f: [sorted(set(after[f]['a'][j * 6:j * 6 + 6, 3].tolist())) for j in range(3)] for f in after},
    'untouched': all(np.array_equal(before[f]['p'], after[f]['p']) and np.array_equal(before[f]['i'], after[f]['i'])
                     and np.array_equal(before[f]['a'][:, :3], after[f]['a'][:, :3]) for f in after),
    'repeatable': same(after, again)}))
`;
    const only = [[12], [0], [0]];
    expect(python(script)).toEqual({ houses: 1, tints: { b: only, m: only, l: only }, untouched: true, repeatable: true });
  });
});

describe.skipIf(!baked || !existsSync(PY))('Tramo 10 en el mapa generado', () => {
  it('Escenario 30: todas las casas del sector tienen techo turquesa de cerca y a media distancia, y nada más lo tiene', () => {
    const script = `
import json, models, roofs
spec = roofs.load()
geo = ${JSON.stringify(join(ROOT, '.geo', 'trelew'))}
found = roofs.sector_houses(spec, geo)
print(json.dumps([{'byte': models.byte(g), 'x': g.centroid.x, 'n': g.centroid.y,
    'near': list(g.minimum_rotated_rectangle.buffer(0.3).exterior.coords),
    'far': list(g.minimum_rotated_rectangle.buffer(2.7).exterior.coords)} for g in found]))
`;
    type House = { byte: number; x: number; n: number; near: [number, number][]; far: [number, number][] };
    const houses: House[] = python(script);
    expect(houses.length).toBeGreaterThan(100);
    const byByte = new Map<number, House[]>();
    for (const h of houses) byByte.set(h.byte, [...(byByte.get(h.byte) ?? []), h]);
    for (const [kind, reach] of [['b', 'near'], ['m', 'far'], ['l', 'far']] as const) {
      const painted = new Set<House>();
      let stray = 0, missed = 0;
      // fuera de la caja de un contorno no se puede estar dentro de él: ahorra medir contra cada lado
      const boxes = new Map(houses.map((h) => {
        const xs = h[reach].map((p) => p[0]), ns = h[reach].map((p) => p[1]);
        return [h, [Math.min(...xs), Math.max(...xs), Math.min(...ns), Math.max(...ns)]];
      }));
      const holds = (h: House, x: number, n: number) => {
        const [west, east, south, north] = boxes.get(h)!;
        return x >= west && x <= east && n >= south && n <= north && outside(x, n, h[reach]) === 0;
      };
      for (const v of vertices(kind)) {
        const same = byByte.get(v.byte);
        const turquoise = v.tint === 12;
        if (!same && !turquoise) continue;
        const house = same?.find((h) => holds(h, v.x, v.n));
        if (turquoise && !house) stray++;
        if (turquoise && house) painted.add(house);
        if (!turquoise && house) missed++;
      }
      expect(stray, `${kind}: techos turquesas fuera del sector`).toBe(0);
      expect(missed, `${kind}: vértices de casas del sector sin pintar`).toBe(0);
      // a lo lejos el motor no guarda las construcciones chicas y bajas
      if (kind !== 'l') expect(painted.size, kind).toBe(houses.length);
    }
  });
});

// para mirar el diff (escenarios 20 y 29); sin .git no hay rama y esos tests se saltan
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
const branch = existsSync(join(ROOT, '.git')) ? git('branch', '--show-current').trim() : '';
const base = () => git('merge-base', 'origin/main', 'HEAD').trim();
const ROOF_BRANCH = 'mejora/colores-de-techo';
const WALL_BRANCH = 'nuevo/centro-de-encuentro';
const ENGINE = 'web/src/engine/buildings.ts';
const RUST_BRANCH = 'nuevo/escultura-dinosaurio';
const ENGINE_BRANCHES = [ROOF_BRANCH, WALL_BRANCH, RUST_BRANCH];
// sin comentarios: una línea comentada no cuenta
const engineCode = () => read(join(ROOT, ENGINE)).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');

// una regla de material de otra ciudad es [expresión, estilo, tinte]
function expectUnusedByOtherCities(tint: string) {
  const others = readdirSync(join(ROOT, 'cities'), { recursive: true, encoding: 'utf8' })
    .filter((f) => !f.startsWith('trelew') && /\.(py|json)$/.test(f) && /bake/.test(f));
  expect(others.length).toBeGreaterThan(0);
  for (const f of others) expect(read(join(ROOT, 'cities', f))).not.toMatch(new RegExp(`['"],\\s*['"][a-z]+['"],\\s*${tint}\\s*[\\])]`));
}

function expectSmallEngineDiff() {
  const diff = git('diff', '-U0', base(), '--', ENGINE).split('\n');
  const added = diff.filter((l) => /^\+(?!\+\+)/.test(l));
  expect(added.length).toBeGreaterThan(0);
  expect(added.length).toBeLessThanOrEqual(5);
  expect(diff.filter((l) => /^-(?!--)/.test(l))).toEqual([]);
  expect(added.join('\n')).not.toMatch(/trelew|boston|seattle|banco|glorieta|museo|museum|encuentro|laguna/i);
}

describe('Escenario 19: descripción propia', () => {
  const APPROVED = 'Trelew is a city in Argentine Patagonia, in Chubut, with Welsh roots and a dinosaur sculpture by the lake. Here it is in miniature, for you to explore.';
  const description: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).description;

  it('es el texto en inglés aprobado por la persona responsable, y no la genérica', () => {
    expect(description).toBe(APPROVED);
    expect(description).not.toBe("A miniature Trelew that runs on the real city's data.");
  });

  // se aplica el paso de Vite a la plantilla, que es lo que hace el build con dist/index.html
  it('aparece en las etiquetas "description" y "og:description" de la página', async () => {
    const config = (await import('../../../web/vite.config.ts')).default as unknown as { plugins: { transformIndexHtml(html: string): string }[] };
    const html = config.plugins[0].transformIndexHtml(read(join(ROOT, 'web', 'index.html')));
    expect(html).toContain(`<meta name="description" content="${APPROVED}">`);
    expect(html).toContain(`<meta property="og:description" content="${APPROVED}">`);
  });

  it('no nombra otra ciudad del repositorio ni promete trenes, colectivos o ferris', () => {
    const others = readdirSync(join(ROOT, 'cities'))
      .filter((id) => id !== 'trelew' && existsSync(join(ROOT, 'cities', id, 'city.json')))
      .map((id) => JSON.parse(read(join(ROOT, 'cities', id, 'city.json'))).name as string);
    expect(others.length).toBeGreaterThan(0);
    for (const name of others) expect(description).not.toMatch(new RegExp(`\\b${name}\\b`, 'i'));
    expect(description).not.toMatch(/\b(trains?|bus(es)?|ferr(y|ies))\b/i);
  });
});

describe('Escenario 20: no se rompe nada ni se toca el motor', () => {
  // typecheck, tests y build de las tres ciudades se corren a mano; acá se controla qué entra en el diff.
  // Solo en las ramas de la etapa 1: en otras (por ejemplo al traer cambios del original) no corresponde.
  const files = (...args: string[]) => git(...args).split('\n').filter(Boolean);
  const branches = ['nuevo/arboles-trelew', 'mejora/edificios-faltantes', 'nuevo/lineas-de-canchas', 'nuevo/salon-san-david', 'nuevo/capilla-y-municipalidad', ROOF_BRANCH, 'nuevo/banco-nacion', 'nuevo/glorieta', 'nuevo/museos', 'nuevo/catedral', 'mejora/techos-turquesa', 'nuevo/barrios-trelew', 'nuevo/estadios', 'nuevo/centro-astronomico', WALL_BRANCH, RUST_BRANCH, 'mejora/materiales-edificios', 'contenido/vistas-y-creditos', 'arreglo/calles-sin-cortes', 'contenido/descripcion-trelew'];
  const skip = !branches.includes(branch);
  const changed = () => [...files('diff', '--name-only', base()), ...files('ls-files', '--others', '--exclude-standard').filter((f) => !f.startsWith('revisiones/'))]; // informes locales de revisión

  it.skipIf(skip)('solo cambian archivos de cities/trelew, specs y ESTADO.md; en los tramos 6, 17 y 19, además, buildings.ts', () => {
    const extra = ENGINE_BRANCHES.includes(branch) ? [ENGINE] : [];
    expect(changed().filter((f) => !extra.includes(f) && !/^(cities\/trelew\/|specs\/|ESTADO\.md$)/.test(f))).toEqual([]);
  });
  it.skipIf(skip)('no entran mapas generados, descargas, imágenes ni claves', () => {
    expect(changed().filter((f) => /\.(png|jpe?g|webp|pbf|tiff?|parquet|pkl|npy|gz|bin|env)$/i.test(f))).toEqual([]);
    const key = /-----BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}/;
    expect(changed().filter((f) => existsSync(join(ROOT, f)) && key.test(read(join(ROOT, f))))).toEqual([]);
  });
});

describe('Escenario 29: tintes nuevos, mínimos y sin efecto en otras ciudades', () => {
  it('10, 11 y 12 pintan el techo de rojo, borravino y turquesa', () => {
    const code = engineCode();
    const line = code.match(/if\(tint>=10&&tint<=12\) roof=tint==10\?vec3\(([^)]*)\):tint==11\?vec3\(([^)]*)\):vec3\(([^)]*)\);/);
    expect(line).not.toBeNull();
    // antes de la línea del tinte 9, esta pisaría el color
    const white = code.indexOf('if(tint==9)');
    expect(white).toBeGreaterThan(-1);
    expect(line!.index).toBeGreaterThan(white);
    const [red, maroon, turquoise] = line!.slice(1).map((c) => c.split(',').map(Number));
    for (const [r, g, b] of [red, maroon]) expect(r).toBeGreaterThan(2 * Math.max(g, b));
    expect(maroon[0]).toBeLessThan(red[0]);
    expect(Math.min(turquoise[1], turquoise[2])).toBeGreaterThan(2 * turquoise[0]);
  });
  it('ninguna otra ciudad usa los números nuevos', () => expectUnusedByOtherCities('1[012]'));
  // el diff solo se puede mirar en la rama del tramo
  it.skipIf(branch !== ROOF_BRANCH)('suma 5 líneas o menos, sin quitar ni cambiar ninguna, y no nombra ciudades ni lugares', expectSmallEngineDiff);
});

describe('Escenario 44: colores de pared y techo casi negro, mínimos y sin efecto en otras ciudades', () => {
  it('13, 14 y 15 pintan la pared de rosa, azul y verde, y no el techo', () => {
    const code = engineCode();
    const line = code.match(/if\(tint>=13&&tint<=15\) wall=tint==13\?vec3\(([^)]*)\):tint==14\?vec3\(([^)]*)\):vec3\(([^)]*)\);/);
    expect(line).not.toBeNull();
    // va después de los demás tintes de pared y antes de que el motor matice el color
    expect(line!.index).toBeGreaterThan(code.indexOf('if(tint==9)'));
    expect(line!.index).toBeLessThan(code.indexOf('wall=mix(vec3(dot('));
    const [pink, blue, green] = line!.slice(1).map((c) => c.split(',').map(Number));
    expect(pink[0]).toBeGreaterThan(2 * Math.max(pink[1], pink[2]));
    expect([pink, blue, green]).toEqual([[1.6, 0.39, 0.42], [0.045, 0.12, 0.40], [0.10, 0.50, 0.29]]);
    expect(pink[1] - pink[2]).toBeLessThan(0.1); // sin llegar al naranja
    expect(blue[2]).toBeGreaterThan(2 * Math.max(blue[0], blue[1]));
    expect(green[1]).toBeGreaterThan(1.5 * Math.max(green[0], green[2]));
  });
  it('16 pinta solo el techo, de un casi negro neutro, más oscuro que cualquier otro techo del motor', () => {
    const code = engineCode();
    const line = code.match(/if\(tint==16\) roof=vec3\(([^)]*)\);/);
    expect(line).not.toBeNull();
    // va después del blanco del tinte 9, que si no lo pisaría
    expect(line!.index).toBeGreaterThan(code.indexOf('if(tint==9)'));
    const black = line![1].split(',').map(Number);
    const rgb = black.length === 1 ? [black[0], black[0], black[0]] : black;
    expect(Math.max(...rgb) - Math.min(...rgb)).toBeLessThanOrEqual(0.005); // ni rojizo ni azulado
    const others = code.replace(line![0], '').match(/roof=[^;]*;/g)!.flatMap((statement) => [...statement.matchAll(/vec3\(([^)]*)\)/g)].map((m) => m[1].split(',').map(Number)));
    expect(others.length).toBeGreaterThan(25);
    const light = (c: number[]) => (c[0] + c[1] + c[2]) / 3;
    expect(light(rgb)).toBeLessThan(Math.min(...others.map(light)) * 0.75);
  });
  it('ninguna otra ciudad usa los números nuevos', () => expectUnusedByOtherCities('1[3456]'));
  it.skipIf(branch !== WALL_BRANCH)('suma 5 líneas o menos, sin quitar ni cambiar ninguna, y no nombra ciudades ni lugares', expectSmallEngineDiff);
});

describe('Escenario 5: la receta propia no reemplaza al motor', () => {
  it('llama una sola vez a tools/bake/world.sh; después solo pasos de bake/ y, al final, codec.py', () => {
    const lines = read(RECIPE).split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
    const calls = lines.filter((l) => l.includes('world.sh'));
    expect(calls).toEqual(['sh tools/bake/world.sh']);
    const after = lines.slice(lines.indexOf(calls[0]) + 1);
    expect(after.at(-1)).toBe('"$PY" $B/codec.py "$OUT"');
    expect(after.length).toBeGreaterThan(1);
    for (const l of after.slice(0, -1)) expect(l).toMatch(/^"\$PY" "\$C\/bake\/\w+\.py" "\$G" "\$OUT"$/);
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

// distancia de un punto a un contorno (0 si está adentro)
function outside(x: number, n: number, ring: [number, number][]) {
  let inside = false, near = Infinity;
  for (let i = 0; i + 1 < ring.length; i++) {
    const [[ax, an], [bx, bn]] = [ring[i], ring[i + 1]];
    if ((an > n) !== (bn > n) && x < ((bx - ax) * (n - an)) / (bn - an) + ax) inside = !inside;
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (n - an) * (bn - an)) / ((bx - ax) ** 2 + (bn - an) ** 2)));
    near = Math.min(near, Math.hypot(x - ax - t * (bx - ax), n - an - t * (bn - an)));
  }
  return inside ? 0 : near;
}

// todos los vértices dibujados de los edificios, en metros locales, con su byte de color y su tinte
function* vertices(kind: 'b' | 'm' | 'l') {
  const size = kind === 'l' ? 4000 : 1000;
  for (const { tile, x: tx, y: ty } of each(kind))
    for (let v = 0; v < tile.a.length / 4; v++) {
      const x = tile.p[v * 4] / 16 + tx * size + size / 2, n = -tile.p[v * 4 + 2] / 16 + ty * size + size / 2;
      yield { x, n, z: tile.p[v * 4 + 1] / 16, byte: tile.a[v * 4 + 1], tint: tile.a[v * 4 + 3] };
    }
}

// las fichas que responden al tocar en el mapa generado
function mapRecords() {
  const records: { name: string; height: number; box: number[] }[] = [];
  for (const { tile, names, x: tx, y: ty } of each('b'))
    for (let i = 0; i < tile.info.length; i += 7) {
      const box = [0, 1, 2, 3].map((k) => tile.info[i + k] / 4 + (k % 2 ? ty : tx) * 1000 + 500);
      records.push({ name: names[tile.info[i + 6]], height: (tile.info[i + 5] - tile.info[i + 4]) / 4, box });
    }
  return records;
}

// Una pared lisa, como [material, tinte, alto, v]: sin ventanas y fuera de la sombra bajo los antepechos del motor.
function expectSmooth([style, tint, top, v]: [number, number, number, number]) {
  if (style === 8) return; // estructura: el motor no le pone ventanas
  // piso y alto de ventana de cada material, leídos del sombreado del motor
  const shader = read(join(ROOT, 'web', 'src', 'engine', 'buildings.ts'));
  const rule = tint === 2 ? 'tint==2' : `st==${style}`;
  const [, fh, wfh] = shader.match(new RegExp(`${rule}\\)\\{[^}]*?fh=([\\d.]+);[^}]*?wfh=([\\d.]+)`))!.map(Number);
  const what = `material ${style}, tinte ${tint}, alto ${top}, v ${v}`;
  expect(v, what).toBeGreaterThan(top - 0.5); // sin ventanas
  expect((v / fh) % 1, what).toBeGreaterThanOrEqual(0.54 - wfh / 2); // sin la sombra bajo el antepecho
}

function python(script: string) {
  const path = [join(CITY_DIR, 'bake'), join(ROOT, 'tools', 'bake')].join(':');
  return JSON.parse(execFileSync(PY, ['-B', '-c', script], { env: { ...process.env, CITY: 'trelew', PYTHONPATH: path }, encoding: 'utf8', maxBuffer: 1 << 26 }));
}

function* each(kind: 'b' | 'm' | 'l' | 'g' | 't') {
  for (const f of readdirSync(join(tiles, kind)).filter((n) => n.endsWith('.gz'))) {
    const [x, y] = f.split('.')[0].split('_').map(Number);
    const { s, head } = decoded(join(tiles, kind, f));
    yield { tile: s, names: (head as { names?: string[] }).names ?? [], x, y };
  }
}

// los árboles de los tiles, en metros locales: [x, n, altura]
function drawnTrees() {
  return [...each('t')].flatMap(({ tile, x, y }) => {
    const found: [number, number, number][] = [];
    for (let i = 0; tile.t && i < tile.t.length; i += 4)
      found.push([tile.t[i] / 16 + x * 1000 + 500, -tile.t[i + 2] / 16 + y * 1000 + 500, tile.t[i + 3] / 10]);
    return found;
  });
}

// Cuántos de los puntos quedan dentro de un triángulo dibujado: de un techo, de ciertos materiales del suelo o del agua.
// Con `covered` anota además los puntos que tocan un triángulo de `of` (suelo o techos), bordes incluidos: sirve para
// exigir cobertura total.
function drawnHits(points: [number, number, number][], material: (m: number) => boolean, covered?: Set<string>, of: 'roofs' | 'ground' = 'ground') {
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
            if (what === of && u > -0.001 && v > -0.001 && u + v < 1.001) covered?.add(`${px},${pn}`);
          }
    }
  };
  for (const { tile, x, y } of each('b')) check('roofs', tile.p, tile.i, x, y, () => true);
  for (const { tile, x, y } of each('g')) {
    if (tile.op) check('ground', tile.op, tile.oi, x, y, (v) => material(tile.oa[v * 4]));
    if (tile.wp) check('water', tile.wp, tile.wi, x, y, () => true);
  }
  return hits;
}

// Los 36 barrios de la spec, cada uno con las relaciones de OpenStreetMap de las que sale.
const RELATIONS: Record<string, number[]> = {
  Alberdi: [4675877], Amaya: [4673972], 'Arturo Illia': [4673944], 'Balcones del Valle': [6386704], Belgrano: [4673911],
  Centro: [4675878], Constitución: [4673973], Corradi: [4673974], Democracia: [4673975], 'Don Bosco': [4673976],
  Etchepare: [4673945], Guayra: [4673977], INTA: [4673978], 'Juan Manuel de Rosas': [4673946, 4673949], 'Juan Moreira': [4673979],
  'La Laguna': [4673980], 'Los Aromos': [4673982], 'Malvinas Argentinas': [4673984], Menfa: [4673985], Norte: [4673986],
  Oeste: [4673987], 'Padre Juan Muzzio': [4673988], Perón: [4673991], 'Planta de Gas': [4673990], 'Primera Junta': [4673992],
  Progreso: [4673993], 'San Benito': [4673948], 'San David': [4673983, 4675878], 'San Martín': [4673994],
  'Santa Catalina': [4673950], 'Santa Mónica': [4673995, 4675879, 4673947], Sarmiento: [4673996, 4673995], 'Tiro Federal': [4673997],
  Unión: [4673981], '22 de Agosto': [5385512], 'Villa Italia': [4673951, 4673943],
};
const HOODS = Object.keys(RELATIONS).sort();
// los que se unieron o cortaron, con la calle del corte
const ADJUSTED: Record<string, RegExp> = {
  Centro: /Soberanía Nacional/, 'San David': /Soberanía Nacional/, Sarmiento: /Centenario/, 'Santa Mónica': /Centenario/,
  'Juan Manuel de Rosas': /4673949/, 'Villa Italia': /4673943/,
};
// lee areas.geojson y, del recorte de OpenStreetMap, las relaciones de los barrios y las calles; todo en metros
const hoodGeometry = `
import json, duckdb, numpy as np, osmium, shapely
from geo import fwd, to_local
features = json.load(open('${join(CITY_DIR, 'areas.geojson')}', encoding='utf8'))['features']
hood = {f['properties']['name']: to_local(shapely.geometry.shape(f['geometry'])) for f in features}
fab = osmium.geom.WKBFactory(); relation, streets = {}, []
for o in osmium.FileProcessor('${EXTRACT}').with_locations().with_areas():
    if o.is_area() and not o.from_way() and o.tags.get('boundary') == 'administrative':
        relation[o.orig_id()] = to_local(shapely.from_wkb(bytes.fromhex(fab.create_multipolygon(o))))
    elif o.is_way() and 'highway' in o.tags:
        streets += [(p.location.lon, p.location.lat) for p in o.nodes]
`;
type Hood = { properties: { name: string; osmName?: string | string[]; approximate?: boolean; source?: string; adjustment?: string }; geometry: { type: string; coordinates: [number, number][][] } };
const hoods = (): { type: string; features: Hood[] } => JSON.parse(read(join(CITY_DIR, 'areas.geojson')));

describe('Escenario 6: barrios válidos', () => {
  it('es una FeatureCollection de polígonos, con cada barrio una vez y dentro de "bounds"', () => {
    const data = hoods();
    const { bounds: b } = JSON.parse(read(join(CITY_DIR, 'city.json')));
    expect(data.type).toBe('FeatureCollection');
    expect(HOODS).toHaveLength(36);
    expect(data.features.map((f) => f.properties.name).sort()).toEqual(HOODS);
    for (const f of data.features) {
      // un solo polígono sin huecos: el motor dibuja solo la parte más grande
      expect(f.geometry.type, f.properties.name).toBe('Polygon');
      expect(f.geometry.coordinates, f.properties.name).toHaveLength(1);
      for (const ring of f.geometry.coordinates) {
        expect(ring.length, f.properties.name).toBeGreaterThanOrEqual(4);
        expect(ring[0], f.properties.name).toEqual(ring[ring.length - 1]);
        expect(ring.filter(([x, y]) => !(x >= b.west && x <= b.east && y >= b.south && y <= b.north)), f.properties.name).toEqual([]);
      }
    }
  });
});

describe('Escenario 7: el centro sigue siendo zona urbana y los barrios no se pisan', () => {
  const at = (lon: number, lat: number) => hoods().features.filter((f) => outside(lon, lat, f.geometry.coordinates[0]) === 0).map((f) => f.properties.name);

  it('la Plaza Independencia cae dentro del Centro', () => {
    const { center } = JSON.parse(read(join(CITY_DIR, 'city.json')));
    // la plaza está 45 m al este y 347 m al sur del centro del mapa
    expect(at(center.lon + 45 / 81_100, center.lat - 347 / 111_100)).toEqual(['Centro']);
  });

  it('ningún punto de una grilla de 100 m cae en más de un barrio', () => {
    const { features } = hoods();
    const all = features.flatMap((f) => f.geometry.coordinates[0]);
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    let inside = 0;
    const twice: string[] = [];
    for (let lat = Math.min(...ys); lat <= Math.max(...ys); lat += 100 / 111_100) {
      for (let lon = Math.min(...xs); lon <= Math.max(...xs); lon += 100 / 81_100) {
        const found = features.filter((f) => outside(lon, lat, f.geometry.coordinates[0]) === 0);
        if (found.length) inside++;
        if (found.length > 1) twice.push(`${lon},${lat}: ${found.map((f) => f.properties.name).join(' y ')}`);
      }
    }
    expect(inside).toBeGreaterThan(1900); // los 36 suman unas 2.100 ha
    expect(twice).toEqual([]);
  });

  it.skipIf(!existsSync(PY) || !existsSync(EXTRACT))('los barrios armados cubren la misma superficie que sus relaciones, sin pisarse', () => {
    const out = python(`${hoodGeometry}
out = []
for names in [('Centro', 'San David'), ('Sarmiento', 'Santa Mónica'), ('Juan Manuel de Rosas',), ('Villa Italia',)]:
    ids = ${JSON.stringify(RELATIONS)}
    built = shapely.union_all([hood[n] for n in names])
    source = shapely.union_all([relation[i] for n in names for i in ids[n]])
    out.append([built.symmetric_difference(source).area / 1e4, (sum(hood[n].area for n in names) - built.area) / 1e4])
cuts = [relation[i].intersection(hood[n]).area / 1e4 for i, n in [(4675878, 'San David'), (4673995, 'Sarmiento')]]
print(json.dumps([out, cuts]))
`);
    const [pairs, [toSanDavid, toSarmiento]] = out;
    for (const [difference, overlap] of pairs) {
      expect(difference).toBeLessThan(0.1);
      expect(overlap).toBeLessThan(0.1);
    }
    // la unión de cada par daría igual sin los cortes: se mide lo que cambia de barrio
    expect(Math.abs(toSanDavid - 9.9)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(toSarmiento - 24.2)).toBeLessThanOrEqual(0.1);
  });

  it.skipIf(!existsSync(PY) || !existsSync(EXTRACT))('en zona urbana no quedan menos edificios que los 37.625 del círculo anterior', () => {
    const count = python(`${hoodGeometry}
rows = duckdb.connect().execute("select wkb from '${join(ROOT, '.geo', 'trelew', 'overture', 'building.parquet')}'").fetchall()
xy = shapely.get_coordinates(shapely.centroid(shapely.from_wkb([bytes(r[0]) for r in rows])))
tree = shapely.STRtree(shapely.points(*fwd(xy[:, 0], xy[:, 1])))
print(json.dumps(len(tree.query(shapely.union_all(list(hood.values())), predicate='contains'))))
`);
    expect(count).toBeGreaterThanOrEqual(37_625);
  });
});

describe('Escenario 8: límite de barrio sin fuente oficial', () => {
  it('cada barrio se marca como aproximado, con todas sus relaciones y, si se unió o cortó, cómo', () => {
    for (const { properties: p } of hoods().features) {
      expect(p.approximate, p.name).toBe(true);
      const [kind, ...ids] = p.source!.replace('OpenStreetMap ', '').split(/[ ,]+/);
      expect(kind, p.name).toMatch(/^relations?$/);
      expect(ids.map(Number), p.name).toEqual(RELATIONS[p.name]);
      if (p.name in ADJUSTED) {
        expect(p.adjustment, p.name).toMatch(ADJUSTED[p.name]);
        expect(p.adjustment, p.name).toContain('local knowledge');
      } else expect(p.adjustment, p.name).toBeUndefined();
    }
    expect(read(join(CITY_DIR, 'areas.geojson'))).not.toMatch(/https?:/);
  });

  it.skipIf(!existsSync(PY) || !existsSync(EXTRACT))('cada vértice sale de una relación o de una calle de OpenStreetMap', () => {
    expect(python(`${hoodGeometry}
known = [c for g in relation.values() for c in shapely.get_coordinates(g)]
x, n = fwd([p[0] for p in streets], [p[1] for p in streets])
tree = shapely.STRtree(shapely.points(np.concatenate([np.array(known), np.column_stack([x, n])])))
points = shapely.points(np.concatenate([shapely.get_coordinates(g) for g in hood.values()]))
_, distance = tree.query_nearest(points, return_distance=True, all_matches=False)
print(json.dumps(int((distance > 1).sum())))
`)).toBe(0);
  });

  it('el registro y "About" dicen que los contornos aproximados no son límites oficiales', () => {
    const r = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'neighbourhoods');
    expect(r.license).toContain('ODbL');
    expect(r.limitations).toMatch(/approximate.*not official/i);
    expect(r.limitations).toMatch(/local knowledge/);
    expect(r.coverage).toMatch(/36/);
    expect(r.limitations).toMatch(/Centro.*Presidente Dr\. Raúl Ricardo Alfonsín/);
    const about: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ');
    expect(about).toMatch(/neighborhood outlines.*approximate.*not official (limits|boundaries).*local knowledge/i);
    expect(about).not.toMatch(/closest to Plaza Independencia/);
  });
});

describe('Escenario 9: los barrios se ven', () => {
  it.skipIf(!existsSync(PY))('la receta quita los puntos que darían una segunda etiqueta o nombran un barrio absorbido', () => {
    expect(inFixture(`
names = ['Presidente Dr. Raúl Ricardo Alfonsín', 'Padre Juan', 'Los Olmos', 'San David', 'San José', 'Los Sauces', '12 de Octubre', 'Unión']
layers['place'] = [(0, 0, 'suburb', n, '') for n in names] + [(0, 0, 'city', 'Trelew', '')]
print(json.dumps([p[3] for p in fixes.dress(layers, G, [])['place']]))
`)).toEqual(['Unión', 'Trelew']);
  });

  it.skipIf(!existsSync(PY))('un barrio con dos puntos en OpenStreetMap queda con uno solo, aunque no tenga contorno', () => {
    expect(inFixture(`
layers['place'] = [(0, 0, k, n, '') for k, n in [('neighbourhood', 'Villa Italia'), ('suburb', 'Villa Italia'), ('neighbourhood', 'Comercio')]]
print(json.dumps([[p[2], p[3]] for p in fixes.dress(layers, G, [])['place']]))
`)).toEqual([['suburb', 'Villa Italia'], ['neighbourhood', 'Comercio']]);
  });

  describe.skipIf(!baked)('en el mapa generado', () => {
    const json = (name: string) => JSON.parse(read(join(tiles, name)));

    it('"hoods" tiene los nombres de areas.geojson, con sus tildes', () => {
      expect(json('meta.json').hoods.map((q: { n: string }) => q.n).sort()).toEqual(HOODS);
    });

    it('ningún barrio tiene además una etiqueta de punto con otro nombre, y los absorbidos no aparecen', () => {
      const places: { n: string; k: string; x: number; y: number }[] = json('places.json').places;
      const names = places.map((p) => p.n);
      const others = hoods().features.flatMap((f) => f.properties.osmName ?? []).sort();
      expect(others).toEqual(['12 de Octubre', 'Los Olmos', 'Los Sauces', 'Padre Juan', 'Presidente Dr. Raúl Ricardo Alfonsín', 'San David', 'San José']);
      expect(names.filter((n) => others.includes(n))).toEqual([]);
      expect(names.filter((n) => n === 'Villa Italia')).toHaveLength(1);
    });
  });
});

// Los estadios. Cada grada por su way, con el de la cancha a la que mira.
const STANDS: [string, number, number, boolean, number][] = [
  // nombre, way de la grada, way de su cancha, con techo, punto más alto
  ['Estadio de Huracán', 1360447665, 1360447664, true, 7],
  ['Estadio de Huracán', 1360447666, 1360447664, false, 3],
  ['Estadio de Racing', 1360445974, 261755887, true, 8],
  ['Estadio de Racing', 1360445970, 261755887, false, 3],
  ['Estadio de Racing', 1360445971, 261755887, false, 3],
  ['Estadio de Racing', 1360445972, 261755887, false, 3],
  ['Estadio de Racing', 1360445973, 261755887, false, 3],
  ['Estadio de Racing', 1360445975, 261755887, false, 3],
];
const standSpecs = () => Object.values(JSON.parse(read(join(CITY_DIR, 'bake', 'models.json'))) as Record<string, { name: string; kind?: string; way: number; pitchWay: number }>).filter((s) => s.kind === 'grada');

// Gradas inventadas y giradas, con la cancha del lado V: a a lo largo y b hacia la cancha. La "central" tiene un saliente al frente.
// una pieza de un modelo, con sus puntos en los ejes del test y la normal de cada triángulo
const packPiece = `
def pack(points, tris, style, tint, top, v, far, *own):
    normals = np.cross(points[tris[:, 1]] - points[tris[:, 0]], points[tris[:, 2]] - points[tris[:, 0]])
    length = np.maximum(np.linalg.norm(normals, axis=1), 1e-9)
    return {'points': points.tolist(), 'tris': tris.tolist(), 'normals': (normals / length[:, None]).tolist(),
      'style': style, 'tint': tint, 'top': top, 'v': v, 'far': far, 'paint': own[0] if own else None}
`;
const standFixture = `${chapelFixture}${packPiece}
def turned(points): return shapely.Polygon([at(a, b) for a, b in points])
pitch = box(-30, 30, 4, 60)
outlines = {'huracan-noroeste': box(-20, 20, -10, 0), 'huracan-sudoeste': box(-12.5, 12.5, -15, 0),
  'racing-central': turned([(-20, -15), (20, -15), (20, 0), (5, 0), (5, 6), (-4, 6), (-4, 0), (-20, 0)])}
def stand(key, base=0):
    spec = specs[key]
    plan = models.plan('grada', spec, outlines[key], pitch)
    pieces = []
    for verts, tris, style, tint, top, v, far in models.parts(plan, spec, base):
        rel = verts[:, :2] - 300
        points = np.column_stack([rel @ U, rel @ V, verts[:, 2]])
        pieces.append(pack(points, tris, style, tint, top, v, far))
    outside = max(float(shapely.distance(outlines[key], shapely.points(verts[:, :2])).max()) for verts, *_ in models.parts(plan, spec, base))
    return {'pieces': pieces, 'outside': outside}
`;
type ModelPiece = { points: Pt[]; tris: number[][]; normals: Pt[]; style: number; tint: number; top: number; v: number; far: boolean; paint: number | null };
const standParts = (key: string): { pieces: ModelPiece[]; outside: number } => python(`${standFixture}
print(json.dumps(stand('${key}')))
`);
const top = (pieces: ModelPiece[]) => Math.max(...pieces.flatMap((p) => p.points.map((q) => q[2])));
const extent = (p: ModelPiece, k: number) => [Math.min(...p.points.map((q) => q[k])), Math.max(...p.points.map((q) => q[k]))];

describe('Escenario 40: las gradas de los dos estadios', () => {
  it('models.json tiene las ocho gradas, cada una con su way y el de la cancha de su estadio', () => {
    expect(standSpecs().map((s) => [s.name, s.way, s.pitchWay]).sort()).toEqual(STANDS.map(([n, way, pitch]) => [n, way, pitch]).sort());
  });

  it.skipIf(!existsSync(PY))('sin techo: blanca, con escalones que suben alejándose de la cancha y una franja roja en todo el borde superior', () => {
    const { pieces, outside } = standParts('huracan-noroeste');
    expect(outside).toBeLessThanOrEqual(1.5);
    expect(top(pieces)).toBeCloseTo(3, 1);
    expect(pieces.every((p) => p.style === 0 && (p.tint === 9 || p.tint === 10) && p.far)).toBe(true);
    // los escalones: las caras planas de arriba, más altas cuanto más lejos de la cancha (b más chico)
    const treads = pieces.filter((p) => p.tint === 9).flatMap((p) => p.tris.map((t, i) => ({ t, n: p.normals[i], p })))
      .filter((f) => Math.abs(f.n[2]) > 0.99).map((f) => ({ z: f.p.points[f.t[0]][2], b: f.t.reduce((s, k) => s + f.p.points[k][1] / 3, 0) }));
    const levels = [...new Set(treads.map((t) => Math.round(t.z * 100) / 100))].sort((a, b) => a - b);
    expect(levels.length).toBeGreaterThanOrEqual(4);
    const middles = levels.map((z) => { const at = treads.filter((t) => Math.abs(t.z - z) < 0.006); return at.reduce((s, t) => s + t.b / at.length, 0); });
    for (let i = 1; i < middles.length; i++) expect(middles[i]).toBeLessThan(middles[i - 1]);
    // una sola franja: se ve desde arriba y desde la cancha (el motor la toma por techo si mira más de 0,32 hacia arriba)
    const red = pieces.filter((p) => p.tint === 10);
    expect(red).toHaveLength(1);
    for (const n of red[0].normals) {
      expect(Math.abs(n[2])).toBeGreaterThan(0.6);
      expect(Math.abs(n[2])).toBeLessThan(0.8);
      expect(n[1] * n[2]).toBeGreaterThan(0.4); // inclinada hacia +b, donde está la cancha
    }
    expect(extent(red[0], 0)[0]).toBeCloseTo(-20, 1);
    expect(extent(red[0], 0)[1]).toBeCloseTo(20, 1);
    expect(extent(red[0], 1)[0]).toBeCloseTo(-10, 1); // en el borde de atrás
    expect(extent(red[0], 2)[1]).toBeCloseTo(3, 1);
    expect(Math.hypot(extent(red[0], 1)[1] - extent(red[0], 1)[0], extent(red[0], 2)[1] - extent(red[0], 2)[0])).toBeCloseTo(0.9, 1);
  });

  it.skipIf(!existsSync(PY))('con techo: franjas rojas y blancas alternadas, sobre columnas y con aire entre la grada y el techo', () => {
    for (const [key, back, front, seats] of [['huracan-sudoeste', 7, 6, 3], ['racing-central', 8, 7, 4]] as const) {
      const { pieces, outside } = standParts(key);
      expect(outside, key).toBeLessThanOrEqual(1.5);
      expect(top(pieces), key).toBeCloseTo(back, 1);
      // el techo: piezas que no bajan hasta la grada
      const roof = pieces.filter((p) => extent(p, 2)[0] > seats + 1).sort((a, b) => extent(a, 0)[0] - extent(b, 0)[0]);
      expect(roof.length, key).toBeGreaterThanOrEqual(3);
      expect(roof.map((p) => p.tint), key).toEqual(roof.map((_, i) => (i % 2 ? 9 : 10)));
      expect(Math.min(...roof.map((p) => extent(p, 2)[0])), key).toBeCloseTo(front - 0.2, 1);
      // nada rojo fuera del techo, y entre la grada y el techo solo hay columnas angostas
      expect(pieces.filter((p) => p.tint === 10 && !roof.includes(p)), key).toEqual([]);
      const between = pieces.filter((p) => !roof.includes(p) && extent(p, 2)[1] > seats + 0.1);
      expect(between.length, key).toBeGreaterThanOrEqual(8);
      for (const p of between) for (const k of [0, 1]) expect(extent(p, k)[1] - extent(p, k)[0], key).toBeLessThan(0.6);
      expect(Math.max(...pieces.filter((p) => !roof.includes(p) && !between.includes(p)).map((p) => extent(p, 2)[1])), key).toBeCloseTo(seats, 1);
    }
  });

  it.skipIf(!existsSync(PY))('si un way falta o no coincide con un solo edificio, el bake se detiene y nombra el estadio', () => {
    const out = python(`${chapelFixture}
spec = specs['racing-central']
g = box(0, 40, 0, 15)
ways = {spec['way']: g, spec['pitchWay']: box(0, 40, 20, 80)}
out = []
for rows, found in (({'a': ('OpenStreetMap', g)}, ways), ({}, ways), ({'a': ('OpenStreetMap', g), 'b': ('OpenStreetMap', g)}, ways),
                    ({'a': ('OpenStreetMap', g)}, {spec['pitchWay']: ways[spec['pitchWay']]}), ({'a': ('OpenStreetMap', g)}, {spec['way']: g})):
    try: models.stand(spec, rows, found); out.append('ok')
    except SystemExit as e: out.append(str(e))
print(json.dumps(out))
`);
    expect(out[0]).toBe('ok');
    for (const message of out.slice(1)) expect(message).toMatch(/Estadio de Racing/);
  });

  it.skipIf(!existsSync(PY))('sobre los tiles reemplaza a su bloque, se apoya en el terreno, responde con el nombre y repetir da lo mismo', () => {
    const out = python(`${chapelFixture}${tileHelpers}
import shutil
spec = specs['racing-central']
g = box(-20, 20, -15, 0); other = box(-20, 20, -30, -17)
mine, neighbour = (*block(g, 8, models.byte(g))[:2], models.byte(g), 8), block(other, 6, 200)
record = lambda g, h, name: [*[round((v - 500) * 4) for v in g.bounds], 0, h * 4, name]
tile(OUT + '/b/0_0.bin', [mine, neighbour], 1000, ['', 'x'], [record(g, 8, 0), record(other, 6, 0)])
tile(OUT + '/m/0_0.bin', [mine, neighbour], 1000, None, None)
tile(OUT + '/l/0_0.bin', [mine, neighbour], 4000, None, None)
# un suelo inclinado: la grada se asienta sobre el punto más alto bajo su contorno
slope = lambda x: 5 + 0.02 * (x - 300)
bp = np.column_stack([(flat[:, 0] - 500) * 16, slope(flat[:, 0]) * 16, -(flat[:, 1] - 500) * 16, np.zeros(4)]).astype('i2')
codec.write(OUT + '/g/0_0.bin', {}, {'bp': bp, 'ba': np.zeros((4, 4), 'u1'), 'bi': np.array((0, 1, 2, 0, 2, 3), 'u2')})
again = tempfile.mkdtemp(); shutil.copytree(OUT, again, dirs_exist_ok=True)
plan = models.plan('grada', spec, g, box(-30, 30, 4, 60))
for d in (OUT, again): models.build(d, spec, plan, [g])
head, s = pitches.read_tile(OUT + '/b/0_0.bin')
info = s['info'].reshape(-1, 7)
named = [r for r in info.tolist() if head['names'][r[6]] == 'Estadio de Racing']
result = {'old': int((s['a'][:, 1] == models.byte(g)).sum()), 'neighbour': int((s['a'][:, 1] == 200).sum()),
  'top': float(s['p'][s['a'][:, 1] == models.STAND][:, 1].max() / 16), 'ground': float(max(slope(x) for x, _ in g.exterior.coords)),
  'named': len(named), 'records': len(info), 'm': int((pitches.read_tile(OUT + '/m/0_0.bin')[1]['a'][:, 1] == models.STAND).sum()),
  'same': all(open(OUT + '/' + k + '/0_0.bin.gz', 'rb').read() == open(again + '/' + k + '/0_0.bin.gz', 'rb').read() for k in 'bml')}
for d in (OUT, again): shutil.rmtree(d)
print(json.dumps(result))
`);
    expect(out).toMatchObject({ old: 0, neighbour: 8, same: true });
    expect(out.top).toBeCloseTo(out.ground + 8, 0);
    expect(out.named).toBeGreaterThan(0);
    expect(out.records).toBe(out.named + 1);
    expect(out.m).toBeGreaterThan(0);
  });
});

describe('Escenario 41: las canchas de los estadios y sus vecinas se ven enteras', () => {
  it.skipIf(!existsSync(PY))('el paso de las canchas las apoya de nuevo sobre el suelo, sin líneas ni arcos', () => {
    const [before, out, inside] = python(`${pitchFixture}
${samples}
import shutil
before = tempfile.mkdtemp(); shutil.copytree(OUT, before, dirs_exist_ok=True)
pitches.relay(OUT, [surface])
print(json.dumps([before, OUT, every_metre(surface.buffer(-0.2))]))
`);
    try {
      const [a, b] = [before, out].map((d) => tileAt(join(d, 'g', '0_0.bin.gz')));
      const only = (s: Sec): Tiles => () => [{ tile: s, x: 0, y: 0 }];
      expect(badHeights(inside, only(a), 4).length).toBeGreaterThan(0);
      expect(badHeights(inside, only(b), 4)).toEqual([]);
      expect([...b.oa].filter((m, i) => i % 4 === 0 && m === 33)).toEqual([]);
      expect(triangles(b, 'o', [3, 30])).toEqual(triangles(a, 'o', [3, 30]));
      expect(JSON.parse(read(join(out, 'meta.json'))).tiles.b).toEqual([]);
    } finally {
      for (const d of [before, out]) rmSync(d, { recursive: true, force: true });
    }
  });

  // con las dos teselas tocándose justo en la junta, o solapadas pocos centímetros, se ve una línea clara en la cancha
  it.skipIf(!existsSync(PY))('una cancha que cruza dos teselas se solapa en la junta', () => {
    const [left, right, outside] = python(`
import json, os, tempfile, numpy as np, shapely, codec, pitches
OUT = tempfile.mkdtemp(); os.makedirs(OUT + '/g')
def p16(points, ox): v = np.array(points, float); return np.column_stack([np.round((v[:, 0] - ox) * 16), np.zeros(len(v)), np.round(-(v[:, 1] - 500) * 16), np.zeros(len(v))]).astype('i2')
for tx in (0, 1):
    x0, x1 = tx * 1000, tx * 1000 + 1000
    square = [(x0, 0), (x1, 0), (x1, 1000), (x0, 1000)]
    side = lambda x: 0.4 * (x - 950)  # los costados cruzan la junta en diagonal
    half = [(x, n + side(x)) for x, n in ((max(x0, 950), 100), (min(x1, 1050), 100), (min(x1, 1050), 160), (max(x0, 950), 160))]
    index = np.array((0, 1, 2, 0, 2, 3), 'u2')
    codec.write(f'{OUT}/g/{tx}_0.bin', {}, {'bp': p16(square, x0 + 500), 'ba': np.zeros((4, 4), 'u1'), 'bi': index,
      'op': p16(half, x0 + 500), 'oa': np.tile(np.array((4, 128, 0, 7), 'u1'), (4, 1)), 'oi': index})
surface = shapely.Polygon([(950, 100), (1050, 140), (1050, 200), (950, 160)])
pitches.relay(OUT, [surface])
xs, outside = [], []
for tx in (0, 1):
    p = pitches.read_tile(f'{OUT}/g/{tx}_0.bin')[1]['op']
    x = p[:, 0] / 16 + tx * 1000 + 500
    xs.append(x.tolist())
    outside.append(float(shapely.distance(surface, shapely.points(x, -p[:, 2] / 16 + 500)).max()))
print(json.dumps([*xs, max(outside)]))
`);
    expect(Math.max(...left)).toBeCloseTo(1001, 4);
    expect(Math.min(...right)).toBeCloseTo(999, 4);
    expect([Math.min(...left), Math.max(...right)]).toEqual([950, 1050]);
    expect(outside).toBeLessThan(0.1); // sin muescas en el borde
  });
});

describe('Escenario 45: lo estimado de los estadios se dice estimado', () => {
  const texts = () => {
    const r = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'modelled-buildings');
    return { r, about: JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ') as string };
  };

  it('registry/map.json y "About" dicen qué es estimado, qué sale de OpenStreetMap y qué es conocimiento local', () => {
    const { r, about } = texts();
    for (const name of ['Estadio de Huracán', 'Estadio de Racing']) expect(r.coverage).toContain(name);
    for (const text of [r.limitations, about]) {
      expect(text).toMatch(/grandstands[^.]*heights, shapes and colours are estimated from photos and local knowledge/);
      expect(text).toMatch(/outlines of the grandstands[^.]*OpenStreetMap/);
      expect(text).toMatch(/white with red details[^.]*local knowledge/);
      expect(text).toMatch(/where the red stripe goes[^.]*estimated/);
    }
  });
});

describe.skipIf(!baked)('Tramo 12 en el mapa generado', () => {
  const G = join(ROOT, '.geo', 'trelew');
  const facts = () => python(`
import json, math, numpy as np, shapely, models, pitches
${samples}${highestGround}
specs = [s for s in models.load().values() if s.get('kind') == 'grada']
rows, ways = models.sources(${JSON.stringify(G)})
out = ${JSON.stringify(tiles)}
def tile_of(g): c = g.centroid; return math.floor(c.x / 1000), math.floor(c.y / 1000)
stands = []
for s in specs:
    g, pitch = ways[s['way']], ways[s['pitchWay']]
    tx, ty = tile_of(g)
    head, secs = pitches.read_tile(f'{out}/b/{tx}_{ty}.bin')
    p, a = secs['p'], secs['a']
    xy = np.column_stack([p[:, 0] / 16 + tx * 1000 + 500, -p[:, 2] / 16 + ty * 1000 + 500])
    on = shapely.contains_xy(g.buffer(0.3), xy[:, 0], xy[:, 1])
    mine = on & (a[:, 1] == models.STAND)
    block = models._matcher(s, rows)(g, 'its outline')
    old = on & (a[:, 1] == models.byte(block))
    ground = highest_ground(out, tx, ty, block)
    # ningún vértice del color de las gradas queda cerca de esta pero fuera de ella
    near = (a[:, 1] == models.STAND) & shapely.contains_xy(g.buffer(2.5), xy[:, 0], xy[:, 1])
    info = secs['info'].reshape(-1, 7)
    box = [round(v) for v in ((np.array(block.bounds) - [tx * 1000 + 500, ty * 1000 + 500] * 2) * 4)]
    # al tocar: cada punto de adentro cae en una ficha con el nombre; las cajas sin nombre son de vecinos
    boxes = [(head['names'][r[6]], shapely.box(*(r[:4] / 4 + [tx * 1000 + 500, ty * 1000 + 500] * 2))) for r in info]
    inside = shapely.points([q[:2] for q in every_metre(g.buffer(-1))])
    covered = np.any([shapely.intersects(b, inside) for n, b in boxes if n == s['name']], axis=0)
    names = {n for n, b in boxes if n and shapely.intersects(b, inside).any()}
    stands.append({'way': s['way'], 'old': int(old.sum()), 'top': float(p[mine][:, 1].max() / 16 - ground), 'red': int((mine & (a[:, 3] == 10)).sum()),
      'styles': sorted({int(v) for v in a[mine][:, 0]}), 'tints': sorted({int(v) for v in a[mine][:, 3]}),
      'outside': float(shapely.distance(g, shapely.points(xy[near])).max()), 'names': sorted(names), 'untouchable': int((~covered).sum()),
      'onPitch': int(shapely.contains_xy(shapely.union_all([ways[x['pitchWay']] for x in specs]).buffer(-0.3), xy[mine][:, 0], xy[mine][:, 1]).sum())})
surfaces = pitches.stadium_surfaces(${JSON.stringify(G)})
fourth = max((a[0] for a in pitches.layers(${JSON.stringify(G)})['area'] if a[1] == 'pitch'), key=lambda g: g.intersection(pitches.way_outlines(${JSON.stringify(G)}, [261755891])[261755891]).area)
every = [*surfaces, fourth]
import duckdb, fixes
shapes = fixes._shapes([r[0] for r in duckdb.connect().execute("select wkb from '${G}/overture/building.parquet'").fetchall()])
built = shapely.union_all(shapes[shapely.intersects(shapes, shapely.union_all(every))])
crowns = 0
for g in every:
    for tx, ty in {(math.floor(x / 1000), math.floor(n / 1000)) for x, n in g.buffer(8).exterior.coords}:
        try: t = pitches.read_tile(f'{out}/t/{tx}_{ty}.bin')[1].get('t')
        except FileNotFoundError: continue
        if t is None: continue
        at = shapely.points(np.column_stack([t[:, 0] / 16 + tx * 1000 + 500, -t[:, 2] / 16 + ty * 1000 + 500]))
        crowns += int((shapely.distance(g, at) < models.crown(t[:, 3] / 10)).sum())
# la del noroeste de Racing tiene líneas y arcos desde el tramo 3
streets = pitches.sources(${JSON.stringify(G)}, out)[1]
marks, goals = pitches.plan(fourth, streets)
print(json.dumps({'stands': stands, 'pitches': [every_metre(g.buffer(-0.2)) for g in every], 'built': float(built.intersection(shapely.union_all(every).buffer(-1)).area), 'crowns': crowns,
  'fourth': {'bounds': list(fourth.bounds), 'lines': len(marks), 'onLines': along(marks, shapely.union_all(streets).buffer(0.3)), 'goals': [[float(v) for v in g['at']] + [g['height']] for g in goals]}}))
`);
  let cached: ReturnType<typeof facts>;
  const data = () => (cached ??= facts());

  it('Escenario 40: cada grada reemplaza a su bloque, dentro de su contorno, con su altura, sus colores y su nombre', () => {
    expect(data().stands).toHaveLength(8);
    for (const [name, way, , roofed, height] of STANDS) {
      const s = data().stands.find((x: { way: number }) => x.way === way);
      const what = `${name} ${way}`;
      expect(s.old, what).toBe(0);
      expect(Math.abs(s.top - height), what).toBeLessThanOrEqual(0.5);
      expect(s.outside, what).toBeLessThanOrEqual(1.5);
      expect(s.onPitch, what).toBe(0);
      expect([s.styles, s.tints], what).toEqual([[0], [9, 10]]);
      expect(s.names, what).toEqual([name]);
      expect(s.untouchable, what).toBe(0);
      if (!roofed) expect(s.red, what).toBeGreaterThan(0);
    }
  });

  it('Escenario 41: las cuatro canchas quedan sobre el suelo base, sin edificios ni copas encima', () => {
    expect(data().pitches).toHaveLength(4);
    for (const points of data().pitches) expect(badHeights(points, () => each('g'), 4)).toEqual([]);
    expect(data().built).toBe(0);
    expect(data().crowns).toBe(0);
  });

  it('Escenario 41: la cancha del noroeste de Racing conserva sus líneas, pintadas, y sus arcos', () => {
    const { bounds, lines, onLines, goals } = data().fourth;
    expect(lines).toBe(7);
    expect(badHeights(onLines, () => each('g'), 33)).toEqual([]); // las siete están dibujadas en el mapa
    const painted = [...each('g')].flatMap(lineVertices).filter((v) => inBounds(v, bounds));
    expect(new Set(painted.map((v) => v.along))).toEqual(new Set([180]));
    expect(goals).toHaveLength(2);
    expectGoalHeights(goals);
  });
});

// Un edificio inventado, con el frente mirando 10° al oeste del norte: s a lo largo del frente, positivo a la derecha de
// quien lo mira, y d hacia afuera.
const astroFixture = `${chapelFixture}${packPiece}
B = math.radians(-10)
OUT_ = np.array((math.sin(B), math.cos(B))); RIGHT = np.array((-OUT_[1], OUT_[0]))
spot = lambda s, d: np.array((300.0, 300.0)) + RIGHT * s + OUT_ * d
house = shapely.Polygon([spot(*p) for p in ((-8, 15), (8, 15), (8, 10.5), (19, 7), (20, -9), (10, -15), (-14, -15), (-19, 1), (-14, 10), (-8, 10.5))])
centre = np.asarray(house.centroid.coords[0])
spec = specs['centro']
def local(points):
    rel = np.asarray(points)[:, :2] - centre
    return np.column_stack([rel @ RIGHT, rel @ OUT_, np.asarray(points)[:, 2]])
`;
const astroParts = (): { pieces: ModelPiece[]; outside: number; bearing: number; middle: [number, number] } => python(`${astroFixture}
plan = models.plan('centro', spec, house, None)
found = models.parts(plan, spec, 0)
out = plan['facade'].out
print(json.dumps({'pieces': [pack(local(v), *piece) for v, *piece in found],
  'outside': max(float(shapely.distance(house, shapely.points(v[:, :2])).max()) for v, *_ in found),
  'bearing': math.degrees(math.atan2(out[0], out[1])), 'middle': local([(*spot(0, 0), 0)])[0][:2].tolist()}))
`);

describe('Escenario 42: el Centro Astronómico tiene forma propia', () => {
  let cached: ReturnType<typeof astroParts>;
  const model = () => (cached ??= astroParts());
  const BROWNSTONE = 2, METAL = 5, GREY = 6, WHITE = 9, GLASS = 2;
  const mid = (p: ModelPiece, k: number) => (extent(p, k)[0] + extent(p, k)[1]) / 2;

  it('models.json lo ubica por su way, con todo estimado y sin el nombre completo de OpenStreetMap', () => {
    const spec = JSON.parse(read(join(CITY_DIR, 'bake', 'models.json'))).centro;
    expect(spec).toMatchObject({ name: 'Centro Astronómico', kind: 'centro', way: 524691617 });
    for (const v of Object.values(spec.values) as { estimated: boolean; origin: string }[]) expect(v).toMatchObject({ estimated: true, origin: 'photo' });
  });

  it.skipIf(!existsSync(PY))('el ángulo del frente sale del contorno', () => {
    expect(model().bearing).toBeCloseTo(-10, 1);
  });

  it.skipIf(!existsSync(PY))('la cúpula plateada, a la derecha y hacia el fondo, es lo más alto: 9 m de diámetro y 13 m', () => {
    const { pieces } = model();
    const highest = top(pieces);
    expect(Math.abs(highest - 13)).toBeLessThanOrEqual(0.5);
    const dome = pieces.filter((p) => extent(p, 2)[1] > 10);
    const xs = dome.flatMap((p) => p.points.map((q) => q[0])), ys = dome.flatMap((p) => p.points.map((q) => q[1]));
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(9, 0);
    expect((Math.max(...xs) + Math.min(...xs)) / 2).toBeGreaterThan(6); // a la derecha
    expect((Math.max(...ys) + Math.min(...ys)) / 2).toBeLessThan(0); // hacia el fondo
    // gris azulado, distinto de las paredes blancas y del techo gris claro
    expect(dome.filter((p) => p.style === METAL && p.tint === 0 && p.far)).toHaveLength(1);
  });

  it.skipIf(!existsSync(PY))('el tambor bajo y claro va del lado opuesto, a 9 m', () => {
    const drum = model().pieces.filter((p) => Math.abs(extent(p, 2)[1] - 9) < 0.01);
    expect(drum.length).toBeGreaterThan(0);
    for (const p of drum) {
      expect(mid(p, 0)).toBeLessThan(-6);
      expect(mid(p, 1)).toBeLessThan(0);
      expect(p.far).toBe(true);
    }
  });

  it.skipIf(!existsSync(PY))('frente blanco y curvo, con dos bandas de ventanas oscuras', () => {
    const { pieces } = model();
    // las bandas: piezas de vidrio del tramo central, en dos alturas, que se ven también de lejos
    const bands = pieces.filter((p) => p.tint === GLASS && extent(p, 2)[0] > 3.6 && Math.abs(mid(p, 0)) < 8.2);
    const levels = [...new Set(bands.map((p) => extent(p, 2).join('-')))];
    expect(levels).toHaveLength(2);
    for (const level of levels) {
      const band = bands.filter((p) => extent(p, 2).join('-') === level);
      expect(band.every((p) => p.far)).toBe(true);
      // curva: en el medio sale más que en las puntas
      const centre = Math.max(...band.filter((p) => Math.abs(mid(p, 0)) < 2.5).map((p) => extent(p, 1)[1]));
      const ends = Math.max(...band.filter((p) => Math.abs(mid(p, 0)) > 6).map((p) => extent(p, 1)[1]));
      expect(centre - ends).toBeGreaterThan(1.5);
      expect(Math.min(...band.map((p) => extent(p, 0)[0]))).toBeLessThan(-7);
      expect(Math.max(...band.map((p) => extent(p, 0)[1]))).toBeGreaterThan(7);
    }
    expect(pieces.some((p) => p.tint === WHITE && extent(p, 2)[1] === 8 && extent(p, 1)[1] > 14)).toBe(true);
  });

  it.skipIf(!existsSync(PY))('pilares de ladrillo rojizo a los dos lados', () => {
    const brick = model().pieces.filter((p) => p.style === BROWNSTONE && p.tint === 0);
    for (const side of [-1, 1]) {
      const mine = brick.filter((p) => side * mid(p, 0) > 8);
      expect(mine.length, `lado ${side}`).toBeGreaterThan(0);
      expect(Math.max(...mine.map((p) => extent(p, 2)[1]))).toBeGreaterThanOrEqual(8);
      expect(mine.every((p) => p.far)).toBe(true);
    }
  });

  it.skipIf(!existsSync(PY))('entrada vidriada al centro, desde el suelo, bajo un alero', () => {
    const { pieces } = model();
    const door = pieces.filter((p) => p.tint === GLASS && extent(p, 2)[0] <= 0 && Math.abs(mid(p, 0)) < 3.6);
    expect(door.length).toBeGreaterThan(0);
    const front = Math.max(...door.map((p) => extent(p, 1)[1])), head = Math.max(...door.map((p) => extent(p, 2)[1]));
    const canopy = pieces.filter((p) => extent(p, 2)[0] >= head && extent(p, 2)[1] < 4.2 && extent(p, 1)[1] > front + 0.8 && Math.abs(mid(p, 0)) < 3.6);
    expect(canopy.length).toBeGreaterThan(0);
  });

  it.skipIf(!existsSync(PY))('techo gris claro a 8 m', () => {
    const roof = model().pieces.filter((p) => p.style === GREY && p.tint === 0 && extent(p, 2)[0] === 8 && extent(p, 2)[1] === 8);
    expect(roof).toHaveLength(1);
    expect(extent(roof[0], 0)[1] - extent(roof[0], 0)[0]).toBeGreaterThan(30);
  });

  it.skipIf(!existsSync(PY))('ninguna pared lleva las ventanas del motor', () => {
    for (const p of model().pieces) expectSmooth([p.style, p.tint, p.top, p.v]);
  });

  it.skipIf(!existsSync(PY))('ningún vértice sale más de 1,5 m del contorno', () => {
    expect(model().outside).toBeLessThanOrEqual(1.5);
  });

  it.skipIf(!existsSync(PY))('si el way falta o no coincide con un solo edificio, el bake se detiene y lo nombra', () => {
    const out = python(`${astroFixture}
way = spec['way']
out = []
for rows, ways in (({'a': ('OpenStreetMap', house)}, {way: house}), ({'a': ('OpenStreetMap', house)}, {}), ({}, {way: house}),
                   ({'a': ('OpenStreetMap', house), 'b': ('OpenStreetMap', house)}, {way: house})):
    try: models.by_way(spec, rows, ways); out.append('ok')
    except SystemExit as e: out.append(str(e))
print(json.dumps(out))
`);
    expect(out[0]).toBe('ok');
    for (const message of out.slice(1)) expect(message).toMatch(/Centro Astronómico/);
  });

  it.skipIf(!existsSync(PY))('sobre los tiles reemplaza a su bloque, conserva el nombre que ya tenía y repetir da lo mismo', () => {
    const out = python(`${astroFixture}${tileHelpers}
import shutil
other = shapely.Polygon([spot(*p) for p in ((-12, -30), (12, -30), (12, -20), (-12, -20))])
mine, neighbour = (*block(house, 8, models.byte(house))[:2], models.byte(house), 8), block(other, 6, 200)
record = lambda g, h, name: [*[round((v - 500) * 4) for v in g.bounds], 0, h * 4, name]
tile(OUT + '/b/0_0.bin', [mine, neighbour], 1000, ['', 'Nombre del mapa'], [record(house, 8, 1), record(other, 6, 0)])
tile(OUT + '/m/0_0.bin', [mine, neighbour], 1000, None, None)
tile(OUT + '/l/0_0.bin', [mine, neighbour], 4000, None, None)
again = tempfile.mkdtemp(); shutil.copytree(OUT, again, dirs_exist_ok=True)
plan = models.plan('centro', spec, house, None)
for d in (OUT, again): models.build(d, spec, plan, [house])
head, s = pitches.read_tile(OUT + '/b/0_0.bin')
info = s['info'].reshape(-1, 7).tolist()
named = [r for r in info if r[6]]
result = {'old': int((s['a'][:, 1] == models.byte(house)).sum()), 'neighbour': int((s['a'][:, 1] == 200).sum()),
  'names': sorted({head['names'][r[6]] for r in named}), 'others': len(info) - len(named), 'height': max(r[5] - r[4] for r in named) / 4,
  'far': [int((pitches.read_tile(OUT + '/' + k + '/0_0.bin')[1]['a'][:, 1] == models.ASTRO).sum()) for k in 'ml'],
  'same': all(open(OUT + '/' + k + '/0_0.bin.gz', 'rb').read() == open(again + '/' + k + '/0_0.bin.gz', 'rb').read() for k in 'bml')}
for d in (OUT, again): shutil.rmtree(d)
print(json.dumps(result))
`);
    expect(out).toMatchObject({ old: 0, neighbour: 8, names: ['Nombre del mapa'], others: 1, height: 13, same: true });
    for (const count of out.far) expect(count).toBeGreaterThan(0);
  });
});

describe('Escenario 45: lo estimado del Centro Astronómico se dice estimado', () => {
  it('registry/map.json y "About" dicen qué es estimado y qué sale de OpenStreetMap', () => {
    const r = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'modelled-buildings');
    const about: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ');
    expect(r.coverage).toContain('Centro Astronómico');
    for (const text of [r.limitations, about]) {
      expect(text).toMatch(/Centro Astronómico is a simplified model[^.]*heights, shape and colours are estimated from photos and local knowledge/);
      expect(text).toMatch(/Centro Astronómico is a simplified model[^.]*\. Its outline and name come from OpenStreetMap/);
      expect(text).toMatch(/which side is its front is estimated/i);
    }
  });
});

describe.skipIf(!baked)('Tramo 16 en el mapa generado', () => {
  const facts = () => python(`
import json, math, numpy as np, shapely, osmium, models, pitches
from geo import fwd
${highestGround}
G = ${JSON.stringify(join(ROOT, '.geo', 'trelew'))}; out = ${JSON.stringify(tiles)}
spec = models.load()['centro']
rows, ways = models.sources(G)
g = ways[spec['way']]; block = models.by_way(spec, rows, ways)
tags = {}
class Tags(osmium.SimpleHandler):
    def way(self, w):
        if w.id == spec['way']: tags.update(dict(w.tags))
Tags().apply_file(G + '/osm/region.osm.pbf')
c = g.centroid; tx, ty = math.floor(c.x / 1000), math.floor(c.y / 1000)
origin = np.array((tx * 1000 + 500, ty * 1000 + 500))
head, s = pitches.read_tile(f'{out}/b/{tx}_{ty}.bin')
p, a = s['p'], s['a']
xy = np.column_stack([p[:, 0] / 16 + origin[0], -p[:, 2] / 16 + origin[1]])
near = shapely.contains_xy(g.buffer(4), xy[:, 0], xy[:, 1])
mine = near & (a[:, 1] == models.ASTRO)
ground = highest_ground(out, tx, ty, block)
info = s['info'].reshape(-1, 7)
boxes = [(head['names'][r[6]], shapely.box(*(r[:4] / 4 + [*origin, *origin]))) for r in info]
inside = [shapely.Point(x, n) for x in np.arange(g.bounds[0], g.bounds[2]) for n in np.arange(g.bounds[1], g.bounds[3]) if g.buffer(-2).contains(shapely.Point(x, n))]
# hacia dónde queda la laguna: el agua dibujada a menos de 300 m
water = []
for ix in (tx - 1, tx, tx + 1):
    for iy in (ty - 1, ty, ty + 1):
        try: t = pitches.read_tile(f'{out}/g/{ix}_{iy}.bin')[1]
        except FileNotFoundError: continue
        if 'wp' not in t: continue
        w = np.column_stack([t['wp'][:, 0] / 16 + ix * 1000 + 500, -t['wp'][:, 2] / 16 + iy * 1000 + 500]) - (c.x, c.y)
        water += list(w[np.linalg.norm(w, axis=1) < 300])
lake = np.mean(water, axis=0)
front = models.plan('centro', spec, block, None)['facade'].out
print(json.dumps({'old': int((near & (a[:, 1] == models.byte(block))).sum()), 'top': float(p[mine][:, 1].max() / 16 - ground),
  'outside': float(shapely.distance(g, shapely.points(xy[mine])).max()), 'styles': sorted({int(v) for v in a[mine][:, 0]}),
  'names': sorted({n for n, b in boxes if n and any(b.intersects(q) for q in inside)}), 'name': tags['name'],
  'untouchable': sum(not any(b.intersects(q) for n, b in boxes if n == tags['name']) for q in inside),
  'facing': float(front @ lake / np.linalg.norm(lake))}))
`);
  let cached: ReturnType<typeof facts>;
  const data = () => (cached ??= facts());

  it('Escenario 42: reemplaza a su bloque, dentro de su contorno y a 13 m', () => {
    expect(data().old).toBe(0);
    expect(Math.abs(data().top - 13)).toBeLessThanOrEqual(0.5);
    expect(data().outside).toBeLessThanOrEqual(1.5);
    expect(data().styles.length).toBeGreaterThan(2);
  });

  it('Escenario 42: sobre el contorno real, el vidrio y las pilastras de las dos alas quedan por fuera del muro', () => {
    const wings = python(`
import json, numpy as np, shapely, models
spec = models.load()['centro']
rows, ways = models.sources(${JSON.stringify(join(ROOT, '.geo', 'trelew'))})
block = models.by_way(spec, rows, ways)
plan = models.plan('centro', spec, block, None)
face, half = plan['facade'], spec['values']['curve']['value'][0]
centre = np.asarray(block.centroid.coords[0])
wings = {side: {'glass': 0, 'brick': 0, 'buried': 0} for side in ('izquierda', 'derecha')}
for v, t, style, tint, *_ in models.parts(plan, spec, 0):
    kind = 'glass' if (style, tint) == (models.BRICK, models.GLASS) else 'brick' if (style, tint) == (models.BROWNSTONE, 0) else None
    s, d = (v[:, :2] - centre) @ face.along, (v[:, :2] - centre) @ face.out
    if not kind or abs(s.min() + s.max()) / 2 <= half: continue
    wing = wings['derecha' if s.max() > 0 else 'izquierda']
    wing[kind] += 1
    # la cara de delante: el punto más saliente de cada extremo, y todo lo que hay entre los dos
    a, b = (np.array((s[end].mean(), d[end].max())) for end in (np.isclose(s, s.min()), np.isclose(s, s.max())))
    wing['buried'] += int(any(block.covers(shapely.Point(face.at(*(a + (b - a) * k)))) for k in np.linspace(0, 1, 21)))
print(json.dumps(wings))
`);
    for (const wing of Object.values(wings)) expect(wing).toEqual({ glass: 2, brick: 2, buried: 0 });
  });

  it('Escenario 42: el frente queda del lado opuesto a la laguna', () => {
    expect(data().facing).toBeLessThan(-0.6);
  });

  it('Escenario 42: al tocarlo aparece el nombre de OpenStreetMap, que no está escrito en el repositorio', () => {
    expect(data().names).toEqual([data().name]);
    expect(data().untouchable).toBe(0);
    const honoured: string = data().name.match(/"(.+)"/)![1];
    const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter((f) => f && !f.startsWith('revisiones/') && existsSync(join(ROOT, f)));
    for (const word of [honoured, honoured.split(' ').at(-1)!]) expect(files.filter((f) => read(join(ROOT, f)).includes(word)), word).toEqual([]);
  });
});

// El Centro de Encuentro con detecciones redondeadas, a metros de un punto inventado: el plano sale de estas.
const meetingFixture = `${chapelFixture}${packPiece}
moved = lambda points: shapely.Polygon(np.array(points, float) + 300)
spec = specs['encuentro']
blocks = {'blue': moved([(-13, 76), (17, 82), (12, 108), (-18, 102)]),
  'pink': moved([(30, 15), (44, 30), (35, 39), (21, 26)]),
  'greenCylinder': moved([(3, 45), (-7, 46), (-7, 41), (2, 39)]),
  'green': [moved([(23, 56), (17, 70), (9, 69), (16, 53)]), moved([(24, 34), (27, 36), (15, 57), (12, 55)])]}
# las mismas como filas del mapa, por su identificador
rows = {i: ('Google Open Buildings', g) for part, ids in spec['detections'].items()
        for i, g in (zip(ids, blocks[part]) if isinstance(ids, list) else [(ids, blocks[part])])}
`;
// Lo que se comprueba del plano y de las piezas, igual con el contorno inventado y con el real.
const meetingFacts = `
def meeting(plan, spec, blocks):
    P, h = plan['parts'], {k: e['value'] for k, e in spec['values'].items()}
    blue, body, pink, cylinder, ring, wall = (P[k] for k in ('blue', 'body', 'pink', 'greenCylinder', 'ring', 'southWall'))
    green = shapely.union_all(P['green'])
    sides = [(p, q) for p, q in models._edges(blue) if (q[1] - p[1]) / np.linalg.norm(q - p) > 0.7]
    p, q = max(sides, key=lambda e: np.linalg.norm(e[1] - e[0]))
    south, north = sorted((p, q), key=lambda c: c[1])
    up = (north - south) / np.linalg.norm(north - south)
    touch = body.boundary.intersection(shapely.LineString([south, north]).buffer(0.05))
    reach = (shapely.get_coordinates(touch) - south) @ up
    axis = np.asarray(plan['axis'])
    step = np.diff(axis, axis=0)
    turns = np.diff(np.degrees(np.unwrap(np.arctan2(step[:, 1], step[:, 0]))))
    chord = (axis[-1] - axis[0]) / np.linalg.norm(axis[-1] - axis[0])
    off = (axis - axis[0]) @ np.array((-chord[1], chord[0]))
    solids = [(blue, h['blueHeight']), (body, h['bodyHeights'][0]), (pink, h['pinkHeight']), (cylinder, h['greenCylinder'][0]),
              (ring, h['ring'][1]), (wall, h['southWall'][0]), *[(g, h['greenHeight']) for g in P['green']]]
    pieces = models.parts(plan, spec, 0)
    buried, details = 0, 0
    for v, t, style, tint, top, vv, far, *_ in pieces:
        if far: continue
        details += 1
        for point in [*v, v.mean(axis=0)]:
            buried += any(z > point[2] + 0.02 and g.buffer(-0.03).covers(shapely.Point(point[:2])) for g, z in solids)
    others = [blue, body, green, pink, cylinder, wall]
    def near(part, v): return part.distance(shapely.Point(v.mean(axis=0)[:2])) < 0.5
    def windows(part, ranges):
        return [int(sum(t == models.GLASS and not far and np.allclose((v[:, 2].min(), v[:, 2].max()), r) and near(part, v)
                        for v, _, _, t, _, _, far, *_ in pieces)) for r in ranges]
    posts = [0, 0]
    for v, _, _, t, _, _, far, *_ in pieces:
        if t != models.WHITE or far or abs(v[:, 2].min()) > 0.01 or not near(body, v): continue
        m = v.mean(axis=0)[:2]
        k = int(np.argmin(np.linalg.norm(axis - m, axis=1)))
        posts[int((m - axis[k]) @ plan['across'][k] > 0)] += 1
    # el único vidrio que se ve de lejos y baja al suelo es el del cuerpo curvo (su centro cae fuera del plano, por la curva)
    glass = sum(t == models.GLASS and far and v[:, 2].min() < 0 for v, _, _, t, _, _, far, *_ in pieces)
    return {'pinkWindows': windows(pink, h['pinkWindows']), 'greenWindows': windows(green, h['greenWindows']),
      'glass': int(glass), 'posts': posts,
      'contact': float(reach.max() - reach.min()), 'north': float(reach.max()),
      'inside': float(body.intersection(blue.buffer(-0.1)).area), 'gaps': [float(body.distance(g)) for g in (blue, pink, green, ring, wall)],
      'ringOthers': float(min(ring.distance(g) for g in others if g is not body)),
      'ringEast': bool(ring.centroid.x > shapely.LineString(axis).interpolate(shapely.LineString(axis).project(ring.centroid)).x),
      'loose': float(min(cylinder.distance(g) for g in [blue, body, green, pink, ring, wall])),
      'sharpest': float(np.abs(turns).max()), 'back': float(turns.min()), 'sag': float(np.abs(off).max()),
      'endBearing': float(np.degrees(np.arctan2(*step[-1])) % 360),
      'greenOnSpot': float(green.distance(shapely.Point(np.array((5.3, 67.1)) + 300))),
      'buried': int(buried), 'details': details,
      'outside': max(float(shapely.distance(plan['whole'], shapely.points(v[:, :2])).max()) for v, *_ in pieces)}
`;
type MeetingFacts = { contact: number; north: number; inside: number; gaps: number[]; ringOthers: number; ringEast: boolean; loose: number; sharpest: number; back: number; sag: number; endBearing: number; greenOnSpot: number; buried: number; details: number; outside: number; pinkWindows: number[]; greenWindows: number[]; glass: number; posts: number[] };
function expectMeetingContour(f: MeetingFacts) {
  expect(Math.abs(f.north - 20), 'arranca 20 m al norte de la esquina sudeste').toBeLessThanOrEqual(1);
  expect(f.contact, 'corre pegado al bloque azul').toBeGreaterThanOrEqual(19);
  expect(f.inside).toBe(0);
  for (const gap of f.gaps) expect(gap).toBeLessThan(0.01);
  expect(f.ringOthers).toBeGreaterThan(0.5);
  expect(f.ringEast).toBe(true);
  expect(f.loose).toBeGreaterThan(1);
  // una sola curva, sin quiebre ni contracurva (hacia el sur gira siempre al este), y más marcada que un arco de círculo
  expect(f.sharpest).toBeLessThan(5);
  expect(f.back).toBeGreaterThan(-0.01);
  expect(Math.abs(f.sag - 6), 'la curva se aparta unos 6 m de la cuerda').toBeLessThanOrEqual(0.5);
  expect(Math.abs(f.endBearing - 135)).toBeLessThan(5);
}

// _sheet descarta sin aviso las piezas que otro volumen tapa: se comprueba que estén
function expectMeetingOpenings(f: MeetingFacts) {
  for (const count of [...f.pinkWindows, ...f.greenWindows]) expect(count).toBeGreaterThan(0);
  expect(f.glass, 'vidrio en los dos lados y en las dos puntas').toBe(4);
  // al oeste, el bloque azul, el tramo verde y el cilindro rosa tapan casi todo: solo quedan los del hueco entre los dos primeros
  const [west, east] = f.posts;
  expect(west, 'parantes al oeste').toBeGreaterThanOrEqual(2);
  expect(east, 'parantes al este').toBeGreaterThan(10);
}

describe('Escenario 43: el Centro de Encuentro tiene forma propia', () => {
  const PINK = 13, BLUE = 14, GREEN = 15, ROOF_BLACK = 16, GLASS = 2, WHITE = 9, STONE = 3, BROWNSTONE = 2;
  let cached: { pieces: ModelPiece[]; facts: MeetingFacts; wallTop: number };
  const model = (): typeof cached => (cached ??= python(`${meetingFixture}${meetingFacts}
plan = models.plan('encuentro', spec, blocks, None)
print(json.dumps({'pieces': [pack(v - (300, 300, 0), *piece) for v, *piece in models.parts(plan, spec, 0)], 'facts': meeting(plan, spec, blocks),
  'wallTop': spec['values']['southWall']['value'][0]}))
`));
  const highestOf = (keep: (p: ModelPiece) => boolean) => {
    const found = model().pieces.filter(keep);
    expect(found.length).toBeGreaterThan(0);
    return top(found);
  };

  it('models.json lo nombra, con sus cinco detecciones y todo estimado', () => {
    const spec = JSON.parse(read(join(CITY_DIR, 'bake', 'models.json'))).encuentro;
    expect(spec).toMatchObject({ name: 'Centro de Encuentro Trelew Laguna', kind: 'encuentro' });
    expect(Object.values(spec.detections).flat().map((i) => (i as string).slice(0, 8)).sort()).toEqual(['34e54e08', '8c3eb026', '8fe19831', '98bc60fc', 'e970c512']);
    for (const v of Object.values(spec.values) as { estimated: boolean }[]) expect(v.estimated).toBe(true);
  });

  it.skipIf(!existsSync(PY))('el cuerpo curvo corre pegado al bloque azul y toca el cilindro rosa, el tramo verde, el anillo y el muro', () => {
    expectMeetingContour(model().facts);
  });

  it.skipIf(!existsSync(PY))('están las ventanas del cilindro rosa y del tramo verde, y el vidrio y los parantes del cuerpo curvo', () => {
    expectMeetingOpenings(model().facts);
  });

  it.skipIf(!existsSync(PY))('el tramo verde no cubre el lugar de la detección que se quita', () => {
    expect(model().facts.greenOnSpot).toBeGreaterThan(1);
  });

  it.skipIf(!existsSync(PY))('las alturas: azul 9, curvo 8, verde 6, rosa 10, cilindro verde 8 y anillo 4', () => {
    expect(highestOf((p) => p.tint === BLUE)).toBeCloseTo(9);
    expect(highestOf((p) => p.tint === ROOF_BLACK)).toBeCloseTo(9); // el disco hundido del rosa
    expect(highestOf((p) => p.tint === ROOF_BLACK && extent(p, 2)[0] < 8)).toBeCloseTo(8);
    expect(highestOf((p) => p.tint === PINK)).toBeCloseTo(10);
    expect(highestOf((p) => p.tint === GREEN && extent(p, 1)[0] < 47 && extent(p, 0)[1] < 5)).toBeCloseTo(8);
    expect(highestOf((p) => p.tint === GREEN && extent(p, 0)[0] > 5)).toBeCloseTo(6);
    expect(highestOf((p) => p.style === STONE)).toBeCloseTo(4);
    expect(top(model().pieces)).toBeCloseTo(10);
  });

  it.skipIf(!existsSync(PY))('el techo curvo baja hacia la calle', () => {
    const roof = model().pieces.filter((p) => p.tint === ROOF_BLACK && extent(p, 2)[0] < 8);
    const south = roof.flatMap((p) => p.points).filter((q) => q[1] < 40);
    expect(Math.max(...south.map((q) => q[2]))).toBeLessThan(7.5);
  });

  // el color que el motor le da a una pared de un estilo, según el byte de color (web/src/engine/buildings.ts)
  const wallColour = (style: number, paint: number) => {
    const line = engineCode().match(new RegExp(`st==${style}\\)\\{ wall=pick\\(((?:vec3\\([^)]*\\),){4})r\\)`));
    const colours = [...line![1].matchAll(/vec3\(([^)]*)\)/g)].map((m) => m[1].split(',').map(Number));
    return colours[Math.floor((paint / 255) * 4)];
  };

  it.skipIf(!existsSync(PY))('el techo casi negro va en el cuerpo curvo y en el disco del cilindro rosa, y en nada más', () => {
    const black = model().pieces.filter((p) => p.tint === ROOF_BLACK);
    const flat = black.filter((p) => extent(p, 2)[0] === extent(p, 2)[1]);
    expect(flat.map((p) => extent(p, 2)[0])).toEqual([9]); // el disco
    const vault = black.filter((p) => extent(p, 2)[0] !== extent(p, 2)[1]);
    expect(vault).toHaveLength(6); // las seis franjas de la bóveda
    // el motor solo pinta de techo las caras que miran bastante hacia arriba, y se ve también de lejos
    for (const p of black) {
      expect(p.far).toBe(true);
      for (const n of p.normals) expect(Math.abs(n[2])).toBeGreaterThan(0.32);
    }
  });

  it.skipIf(!existsSync(PY))('la base del cilindro rosa y el muro sur llevan la misma piedra, cálida y marrón', () => {
    const stone = model().pieces.filter((p) => p.paint !== null && p.style === BROWNSTONE);
    expect(stone.some((p) => extent(p, 2)[1] === 2)).toBe(true); // la base
    expect(stone.some((p) => extent(p, 2)[1] === model().wallTop)).toBe(true); // el muro sur
    expect(new Set(stone.map((p) => `${p.style} ${p.tint} ${p.paint}`)).size).toBe(1);
    expect(stone[0].tint).toBe(0);
    const [r, g, b] = wallColour(BROWNSTONE, stone[0].paint!);
    expect(r).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(b);
    expect(r / b).toBeGreaterThan(1.4);
    // no queda nada en la piedra gris de las primeras capturas a la altura de la base
    expect(model().pieces.filter((p) => p.paint === null && p.tint === 0 && extent(p, 2)[1] === 2)).toEqual([]);
  });

  it.skipIf(!existsSync(PY))('el anillo lleva un crema del motor más claro que el de la piedra de los museos', () => {
    const ring = model().pieces.filter((p) => p.style === STONE);
    expect(new Set(ring.map((p) => p.paint)).size).toBe(1);
    const [r, g, b] = wallColour(STONE, ring[0].paint!);
    expect(r).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(b);
    expect(r + g + b).toBeGreaterThan(0.72 + 0.67 + 0.58);
    // de noche no enciende la luz de local: la misma cuenta que buildings.ts, r3 = fract(r * 17.7 + .41)
    const r3 = ((ring[0].paint! / 255) * 17.7 + 0.41) % 1;
    for (const p of ring) expect(r3 <= 0.45 || p.v! >= 4).toBe(true);
  });

  it.skipIf(!existsSync(PY))('techo blanco en el bloque azul y en el anillo, y el anillo sin los tonos nuevos', () => {
    const white = model().pieces.filter((p) => p.tint === WHITE && extent(p, 2)[0] === extent(p, 2)[1]);
    expect(white.some((p) => extent(p, 2)[0] === 9)).toBe(true);
    const inner = white.filter((p) => extent(p, 2)[0] > 3 && extent(p, 2)[0] < 4);
    expect(inner).toHaveLength(1); // techo claro por debajo del borde del anillo
    expect(model().pieces.filter((p) => p.style === STONE).every((p) => p.tint === 0)).toBe(true);
  });

  it.skipIf(!existsSync(PY))('el anillo tiene aberturas verticales', () => {
    const slots = model().pieces.filter((p) => p.tint === GLASS && !p.far && extent(p, 2)[1] < 4 && extent(p, 0)[0] > 28); // al este: las del anillo
    expect(slots.length).toBeGreaterThan(6);
    for (const p of slots) expect(extent(p, 2)[1] - extent(p, 2)[0]).toBeGreaterThan(2);
  });

  it.skipIf(!existsSync(PY))('ninguna pared lleva las ventanas del motor', () => {
    for (const p of model().pieces) expectSmooth([p.style, p.tint, p.top, p.v]);
  });

  it.skipIf(!existsSync(PY))('ninguna ventana ni pieza queda enterrada en un muro, y nada sale más de 0,5 m del plano', () => {
    expect(model().facts.details).toBeGreaterThan(20);
    expect(model().facts.buried).toBe(0);
    expect(model().facts.outside).toBeLessThanOrEqual(0.5);
  });

  it.skipIf(!existsSync(PY))('si una detección ya no está, o el modelo pisa una calle u otro edificio, el bake se detiene y lo nombra', () => {
    const out = python(`${meetingFixture}
out = []
def run(f):
    try: f(); out.append('ok')
    except SystemExit as e: out.append(str(e))
run(lambda: models.detected(spec, rows))
run(lambda: models.detected(spec, {k: v for k, v in rows.items() if not k.startswith('98bc60fc')}))
plan = models.plan('encuentro', spec, blocks, None)
run(lambda: models.clear_of(spec, plan['whole'], {'a street or sidewalk': [box(100, 110, 100, 110)]}))
run(lambda: models.clear_of(spec, plan['whole'], {'a street or sidewalk': [plan['parts']['pink']]}))
print(json.dumps(out))
`);
    expect(out[0]).toBe('ok');
    expect(out[1]).toMatch(/Centro de Encuentro.*98bc60fc/);
    expect(out[2]).toBe('ok');
    expect(out[3]).toMatch(/Centro de Encuentro.*street/);
  });

  it.skipIf(!existsSync(PY))('sobre los tiles reemplaza a los cinco bloques, con su nombre, y repetir da lo mismo', () => {
    const out = python(`${meetingFixture}${tileHelpers}
import shutil
five = models.detected(spec, rows)
old = models.flat_blocks(five)
shed = box(90, 100, 30, 46)
everything = [*[(*block(g, 6, 0)[:2], models.byte(g), 6) for g in old], block(shed, 6, 200)]
record = lambda g, h, name: [*[round((v - 500) * 4) for v in g.bounds], 0, h * 4, name]
tile(OUT + '/b/0_0.bin', everything, 1000, [''], [*[record(g, 6, 0) for g in old], record(shed, 6, 0)])
tile(OUT + '/m/0_0.bin', everything, 1000, None, None)
tile(OUT + '/l/0_0.bin', everything, 4000, None, None)
again = tempfile.mkdtemp(); shutil.copytree(OUT, again, dirs_exist_ok=True)
plan = models.plan('encuentro', spec, five, None)
for d in (OUT, again): models.build(d, spec, plan, old)
head, s = pitches.read_tile(OUT + '/b/0_0.bin')
info = s['info'].reshape(-1, 7).tolist()
named = [r for r in info if r[6]]
result = {'old': sum(int((s['a'][:, 1] == models.byte(g)).sum()) for g in old), 'shed': int((s['a'][:, 1] == 200).sum()),
  'names': sorted({head['names'][r[6]] for r in named}), 'others': len(info) - len(named), 'height': max(r[5] - r[4] for r in named) / 4,
  'far': [int((pitches.read_tile(OUT + '/' + k + '/0_0.bin')[1]['a'][:, 1] == models.MEETING).sum()) for k in 'ml'],
  'same': all(open(OUT + '/' + k + '/0_0.bin.gz', 'rb').read() == open(again + '/' + k + '/0_0.bin.gz', 'rb').read() for k in 'bml')}
for d in (OUT, again): shutil.rmtree(d)
print(json.dumps(result))
`);
    expect(out).toMatchObject({ old: 0, shed: 8, names: ['Centro de Encuentro Trelew Laguna'], others: 1, height: 10, same: true });
    for (const count of out.far) expect(count).toBeGreaterThan(0);
  });
});

describe('Escenario 45: lo estimado del Centro de Encuentro se dice estimado', () => {
  it('registry/map.json y "About" dicen qué es estimado, de dónde sale el contorno y qué es conocimiento local', () => {
    const r = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'modelled-buildings');
    const about: string = JSON.parse(read(join(CITY_DIR, 'city.json'))).text.more.join(' ');
    expect(r.coverage).toContain('Centro de Encuentro Trelew Laguna');
    for (const text of [r.limitations, about]) {
      expect(text).toMatch(/Centro de Encuentro Trelew Laguna is a simplified model[^.]*heights, shapes? and colours are estimated/);
      expect(text).toMatch(/Centro de Encuentro Trelew Laguna is a simplified model[^.]*\. Its outline is estimated[^.]*modified version[^.]*Google Open Buildings \(CC BY 4\.0/);
      expect(text).toMatch(/Google Open Buildings \(CC BY 4\.0.{0,60}\) through Overture Maps, and we decided which part of the building each detected shape corresponds to/);
      expect(text).toMatch(/Its name is local knowledge/);
      expect(text).toMatch(/curved body and the cream ring[^.]*no open source[^.]*place, shape and size are estimated by eye/);
    }
  });
});

describe.skipIf(!baked)('Tramo 17 en el mapa generado', () => {
  const facts = () => python(`
import json, math, duckdb, numpy as np, shapely, models, pitches
${highestGround}
${meetingFacts}
G = ${JSON.stringify(join(ROOT, '.geo', 'trelew'))}; out = ${JSON.stringify(tiles)}
spec = models.load()['encuentro']
rows, ways = models.sources(G)
blocks = models.detected(spec, rows); old = models.flat_blocks(blocks)
plan = models.plan('encuentro', spec, blocks, None)
whole = plan['whole']
c = whole.representative_point(); tx, ty = math.floor(c.x / 1000), math.floor(c.y / 1000)
origin = np.array((tx * 1000 + 500, ty * 1000 + 500))
head, s = pitches.read_tile(f'{out}/b/{tx}_{ty}.bin')
p, a = s['p'], s['a']
xy = np.column_stack([p[:, 0] / 16 + origin[0], -p[:, 2] / 16 + origin[1]])
x0, n0, x1, n1 = whole.bounds
near = shapely.contains_xy(shapely.box(x0 - 5, n0 - 5, x1 + 5, n1 + 5), xy[:, 0], xy[:, 1])
mine = near & np.isin(a[:, 1], [models.MEETING, models.WARM_STONE, models.LIGHT_CREAM])
info = s['info'].reshape(-1, 7)
boxes = [(head['names'][r[6]], shapely.box(*(r[:4] / 4 + [*origin, *origin]))) for r in info]
inside = [q for g in (*plan['parts']['green'], *[g for k, g in plan['parts'].items() if k not in ('green', 'southWall')])
          for q in shapely.points([(x, n) for x in np.arange(g.bounds[0], g.bounds[2], 2) for n in np.arange(g.bounds[1], g.bounds[3], 2)]) if g.buffer(-1.5).contains(q)]
ground = max(highest_ground(out, tx, ty, g) for g in shapely.get_parts(whole))
# los demás edificios de alrededor, entre ellos los galpones del este: el bloque que dibujó el motor sigue ahí
others = [g for _, g in rows.values() if g.area >= 40 and g.distance(whole) < 80 and not any(g is o for o in old)]
of = models.vertices_of(s, 1000, tx, ty, 0.3)
removed = [r for r in models.fixes.listed() if r['id'].startswith('428a8d52')]
# el lugar real de la detección quitada, leído de los datos originales de Overture: fixes.py ya la sacó de rows
wkb = duckdb.connect().execute(f"select wkb from '{models.fixes._original(G)}' where id like '428a8d52%'").fetchone()[0]
gone = models.fixes._shapes([wkb])[0]
def drawn(g):
    "Cuántos triángulos de edificios, sin contar las paredes, caen sobre un lugar."
    p = s['p'].astype('f8')
    t = np.column_stack([p[:, 0] / 16 + origin[0], -p[:, 2] / 16 + origin[1]])[s['i'].reshape(-1, 3).astype('i8')]
    u, v = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]
    flat = t[np.abs(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]) > 0.5]
    return len(shapely.STRtree(shapely.polygons(flat)).query(g, predicate='intersects'))
print(json.dumps({'facts': meeting(plan, spec, blocks),
  'old': [int(sum((near & (a[:, 1] == models.byte(g))).sum() for g in old))],
  'top': float(p[mine][:, 1].max() / 16 - ground), 'outside': float(shapely.distance(whole, shapely.points(xy[mine])).max()),
  'names': sorted({n for n, b in boxes if n and any(b.intersects(q) for q in inside)}),
  'untouchable': sum(not any(b.intersects(q) for n, b in boxes if n == spec['name']) for q in inside),
  'paved': float(sum(g.intersection(whole).area for g in pitches._paved(out, whole))),
  'others': float(sum(g.intersection(whole).area for g in others)), 'kept': [int(of(g).sum()) > 0 for g in others],
  'removed': len(removed), 'removedRows': sum(i.startswith('428a8d52') for i in rows),
  'onSpot': drawn(gone), 'onBlue': drawn(plan['parts']['blue'])}))
`);
  let cached: ReturnType<typeof facts>;
  const data = () => (cached ??= facts());

  it('Escenario 43: reemplaza a las cinco detecciones, a 10 m, sin salirse de su plano', () => {
    expect(data().old).toEqual([0]);
    expect(Math.abs(data().top - 10)).toBeLessThanOrEqual(0.5);
    expect(data().outside).toBeLessThanOrEqual(0.5);
  });

  it('Escenario 43: sobre el contorno real, se cumplen las condiciones del plano y nada queda enterrado', () => {
    expectMeetingContour(data().facts);
    expectMeetingOpenings(data().facts);
    expect(data().facts.details).toBeGreaterThan(20);
    expect(data().facts.buried).toBe(0);
  });

  it('Escenario 43: no pisa calzadas, veredas ni otros edificios, y los galpones siguen dibujados', () => {
    expect(data().paved).toBeLessThan(0.05);
    expect(data().others).toBeLessThan(0.05);
    expect(data().kept.length).toBeGreaterThanOrEqual(3);
    expect(data().kept.every(Boolean)).toBe(true);
  });

  it('Escenario 43: en el lugar de la detección quitada no hay ningún edificio', () => {
    expect(data().onBlue).toBeGreaterThan(0); // la búsqueda encuentra lo que sí está dibujado
    expect(data().onSpot).toBe(0);
  });

  it('Escenario 43: al tocarlo aparece su nombre', () => {
    expect(data().names).toEqual(['Centro de Encuentro Trelew Laguna']);
    expect(data().untouchable).toBe(0);
  });

  it('Escenario 22: la detección de 27 m² no llega al mapa', () => {
    expect([data().removed, data().removedRows]).toEqual([1, 0]);
  });
});

// La escultura en coordenadas del animal: s hacia la cabeza, w hacia su izquierda y z desde la planta de los pies.
const dinosaur = `
import json, math, os, numpy as np, shapely, models
spec = models.load()['dinosaurio']
P = models.dinosaur_parts(spec)
figure = [k for k in P if k != 'base']
pts = lambda *names: np.concatenate([P[n][0] for n in names])
span = lambda axis, *names: [float(pts(*names)[:, axis].min()), float(pts(*names)[:, axis].max())]
`;

describe('Escenario 46: la figura se reconoce como un Carnotaurus', () => {
  const facts = () => python(`${dinosaur}
def centres(name, k):
    "El centro de cada anillo de una pieza."
    return P[name][0].reshape(-1, k, 3).mean(axis=1)
def bones(name):
    c = centres(name, 4)
    return [float(np.linalg.norm(c[b] - c[a])) for a, b in ((0, 2), (2, 4), (4, 5))]
def side(name, top):
    "La línea de arriba o de abajo de una pieza de la boca, entre su primer y su último anillo."
    v = P[name][0]
    at = [v[v[:, 0] < v[:, 0].min() + 0.15], v[v[:, 0] > v[:, 0].max() - 0.15]]
    return [e[np.argmax(e[:, 2]) if top else np.argmin(e[:, 2])] for e in at]
slope = lambda a, b: math.degrees(math.atan2(b[2] - a[2], b[0] - a[0]))
upper, lower = side('head', False), side('jaw', True)
trunk = centres('trunk', 6)
axis = trunk[-1] - trunk[0]
mirrored = lambda a, b: max(float(np.linalg.norm(pts(*b) - q * (1, -1, 1), axis=1).min()) for q in pts(*a))
head = pts('head')
print(json.dumps({
  'length': float(np.ptp(pts(*figure)[:, 0])), 'height': float(pts(*figure)[:, 2].max()),
  'soles': [float(P[n][0][:, 2].min()) for n in ('footLeft', 'footRight')],
  'others': min(float(P[n][0][:, 2].min()) for n in figure if n not in ('footLeft', 'footRight')),
  'lean': math.degrees(math.atan2(axis[2], math.hypot(axis[0], axis[1]))),
  'tail': float(np.ptp(pts('tail')[:, 0])), 'neck': float(np.ptp(pts('neck')[:, 0])), 'tailLow': span(2, 'tail')[0],
  'eyes': float((head[:, 2].max() + head[:, 2].min()) / 2),
  'horns': [[span(2, n)[0], span(2, n)[1] - float(head[:, 2].max()), float(pts(n)[:, 1].mean())] for n in ('hornLeft', 'hornRight')],
  'gape': slope(*upper) - slope(*lower), 'air': float(upper[1][2] - lower[1][2]),
  'arms': [float(np.linalg.norm(np.diff(centres(n, 4), axis=0), axis=1).sum()) for n in ('armLeft', 'armRight')],
  'bones': [bones('legLeft'), bones('legRight')], 'feet': [float(pts(n)[:, 0].mean()) for n in ('footLeft', 'footRight')],
  'symmetry': max([mirrored((n,), (n,)) for n in ('tail', 'trunk', 'neck', 'head', 'jaw')]
                  + [mirrored(('hornLeft',), ('hornRight',)), mirrored(('armLeft',), ('armRight',))])}))
`);
  let cached: ReturnType<typeof facts>;
  const data = () => (cached ??= facts());

  it.skipIf(!existsSync(PY))('mide 7,5 m de largo y 2,6 m de alto, con dos pies apoyados y nada más sobre la base', () => {
    const { length, height, soles, others } = data();
    expect(Math.abs(length - 7.5)).toBeLessThanOrEqual(0.2);
    expect(Math.abs(height - 2.6)).toBeLessThanOrEqual(0.15);
    for (const sole of soles) expect(Math.abs(sole)).toBeLessThanOrEqual(0.07);
    expect(others).toBeGreaterThan(0.07);
  });
  it.skipIf(!existsSync(PY))('cuerpo casi horizontal y cola larga en el aire', () => {
    const { length, lean, tail, neck, tailLow } = data();
    expect(Math.abs(lean)).toBeLessThanOrEqual(20);
    expect(tail / length).toBeGreaterThanOrEqual(0.45);
    expect(tail / length).toBeLessThanOrEqual(0.55);
    expect(tail).toBeGreaterThan(3 * neck);
    expect(tailLow).toBeGreaterThanOrEqual(1);
  });
  it.skipIf(!existsSync(PY))('dos cuernos sobre los ojos y la boca abierta', () => {
    const { eyes, horns, gape, air } = data();
    for (const [foot, out] of horns) {
      expect(foot).toBeGreaterThan(eyes);
      expect(out).toBeGreaterThanOrEqual(0.2);
      expect(out).toBeLessThanOrEqual(0.3);
    }
    expect(horns[0][2] * horns[1][2]).toBeLessThan(0);
    expect(gape).toBeGreaterThanOrEqual(20);
    expect(air).toBeGreaterThan(0.15);
  });
  it.skipIf(!existsSync(PY))('brazos mínimos, patas iguales en posición de paso y lo demás simétrico', () => {
    const { arms, bones, feet, symmetry } = data();
    const leg = bones[0].reduce((a: number, b: number) => a + b, 0);
    for (const arm of arms) {
      expect(arm).toBeLessThanOrEqual(0.6);
      expect(arm).toBeLessThan(leg / 3);
    }
    bones[0].forEach((b: number, i: number) => expect(bones[1][i]).toBeCloseTo(b, 2));
    expect(Math.abs(feet[0] - feet[1])).toBeGreaterThan(0.6);
    expect(symmetry).toBeLessThanOrEqual(0.02);
  });
});

// Las piezas como van a los tiles: en el mundo y redondeadas a 1/16 m.
const writtenSculpture = `${dinosaur}
shape = models.plan('dinosaur', spec, None, None)
pieces = models.parts(shape, spec, 10.0)
written = [(np.round(v * 16) / 16, t, style, tint, top, vv, far) for v, t, style, tint, top, vv, far, *_ in pieces]
`;

describe('Escenario 47: la malla está bien construida y es liviana', () => {
  it.skipIf(!existsSync(PY))('cada pieza está cerrada, sin triángulos de superficie cero ni ventanas, y pesa poco', () => {
    const out = python(`${writtenSculpture}
open_edges, flat, count = 0, 0, {'b': 0, 'm': 0}
for v, t, style, tint, top, vv, far in written:
    _, same = np.unique(v, axis=0, return_inverse=True)
    w = same[t]
    edges = np.sort(np.concatenate([w[:, [0, 1]], w[:, [1, 2]], w[:, [2, 0]]]), axis=1)
    open_edges += int((np.unique(edges, axis=0, return_counts=True)[1] != 2).sum())
    flat += int((np.linalg.norm(models._normals(v, t), axis=1) < 1e-6).sum())
    count['b'] += len(t); count['m'] += len(t) if far else 0
windows = sum(vv is None or vv <= top - 0.5 for *_, top, vv, far in written)
kept = sum(bool(far) for *_, far in written)
print(json.dumps({'open': open_edges, 'flat': flat, 'count': count, 'windows': windows, 'far': kept,
  'styles': sorted({(style, tint) for _, _, style, tint, *_ in written})}))
`);
    expect(out).toMatchObject({ open: 0, flat: 0, windows: 0 });
    expect(out.count.b).toBeLessThanOrEqual(1500);
    expect(out.count.m).toBeLessThanOrEqual(400);
    // cuerpo (tronco y cuello), cabeza, patas con pies, cola y base
    expect(out.far).toBe(9);
    // la figura en óxido (estilo 0, tinte 17) y la base en el marrón de piedra, sin tinte
    expect(out.styles).toEqual([[0, 17], [2, 0]]);
  });
  it.skipIf(!existsSync(PY))('ninguna pieza está suelta: todas quedan unidas a la base', () => {
    const out = python(`${dinosaur}
def inside(mesh, q):
    "Si un punto cae dentro de una malla cerrada: un rayo la cruza un número impar de veces."
    v, t = mesh
    ray = np.array((0.5377, 0.6311, 0.5592))
    a, e1, e2 = v[t[:, 0]], v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]
    h = np.cross(ray, e2); det = (e1 * h).sum(axis=1)
    ok = np.abs(det) > 1e-9
    s = q - a[ok]; u = (s * h[ok]).sum(axis=1) / det[ok]; r = np.cross(s, e1[ok])
    w = (r * ray).sum(axis=1) / det[ok]; d = (r * e2[ok]).sum(axis=1) / det[ok]
    return int(((u >= 0) & (w >= 0) & (u + w <= 1) & (d > 0)).sum()) % 2 == 1
def samples(mesh):
    v, t = mesh
    k = [(i / 4, j / 4) for i in range(5) for j in range(5 - i)]
    return np.concatenate([v[t[:, 0]] * (1 - i - j) + v[t[:, 1]] * i + v[t[:, 2]] * j for i, j in k])
S = {n: samples(m) for n, m in P.items()}
box = {n: (m[0].min(axis=0), m[0].max(axis=0)) for n, m in P.items()}
near = lambda a, b: (box[a][0] <= box[b][1]).all() and (box[b][0] <= box[a][1]).all()
holds = lambda a, b: any(inside(P[b], q) for q in S[a] if (box[b][0] <= q).all() and (q <= box[b][1]).all())
touch = lambda a, b: near(a, b) and (holds(a, b) or holds(b, a))
joined = {'base'} | {n for n in ('footLeft', 'footRight') if P[n][0][:, 2].min() < 0.07}
while True:
    more = {n for n in P if n not in joined and any(touch(n, m) for m in joined if m != 'base')}
    if not more: break
    joined |= more
print(json.dumps(sorted(set(P) - joined)))
`);
    expect(out).toEqual([]);
  });
});

describe('Escenario 48: la escultura está en su lugar y no pisa nada', () => {
  it('models.json anota el punto que dio la persona responsable y el rumbo al sur, como estimado', () => {
    const spec = JSON.parse(read(join(CITY_DIR, 'bake', 'models.json'))).dinosaurio;
    expect(spec.name).toBe('Escultura de dinosaurio (Carnotaurus)');
    expect(spec.position).toEqual({ lat: -43.24754091478686, lon: -65.29870306099987, origin: 'local knowledge' });
    expect(spec.frontBearing).toEqual({ value: 180, origin: 'local knowledge', estimated: true });
    // largo, ancho sin la curva, alto y curva de la base: 8 x 3 x 1,5 m
    expect(spec.values.base.value).toEqual([8, 2.4, 1.5, 0.6]);
  });
  it.skipIf(!existsSync(PY))('queda centrada en el punto, de frente y de costado, y mira a su rumbo', () => {
    const out = python(`${dinosaur}
from geo import fwd
shape = models.plan('dinosaur', spec, None, None)
x, n = fwd([spec['position']['lon']], [spec['position']['lat']])
here = np.array((x[0], n[0]))
v = np.concatenate([p[0] for p in models.parts(shape, spec, 0.0)[1:]])
ahead = shape['place'](P['head'][0])[:, :2].mean(axis=0) - here
forward = ahead / np.linalg.norm(ahead)
# cuánto se aparta del punto el medio de la figura sobre un eje
def off(axis):
    along = v[:, :2] @ axis
    return float((along.max() + along.min()) / 2 - here @ axis)
print(json.dumps({'off': math.hypot(off(forward), off(np.array((-forward[1], forward[0])))), 'bearing': math.degrees(math.atan2(ahead[0], ahead[1])) % 360,
  'size': [float(shape['whole'].bounds[2] - shape['whole'].bounds[0]), float(shape['whole'].bounds[3] - shape['whole'].bounds[1])]}))
`);
    expect(out.off).toBeLessThan(0.5);
    expect(out.bearing).toBeCloseTo(180, 0);
    // con la cabeza al sur, la base de 8 x 3 m va de norte a sur
    expect(out.size[0]).toBeCloseTo(3, 1);
    expect(out.size[1]).toBeCloseTo(8, 1);
  });

  it.skipIf(!existsSync(PY))('si cae en el agua o sobre un sendero, el bake se detiene y la nombra', () => {
    const out = python(`${dinosaur}
import tempfile
from geo import fwd
shape = models.plan('dinosaur', spec, None, None)
x, n = fwd([spec['position']['lon']], [spec['position']['lat']])
# capas inventadas, con la forma de las de layers.pkl; east: metros al este del punto
def stopped(east=0, water=False, path=False):
    layers = {k: [] for k in ('osm_building', 'road', 'runway', 'water', 'area', 'rail', 'waterway')}
    here = np.array((x[0] + east, n[0]))
    if water: layers['water'].append((shapely.Point(here).buffer(2),))
    # un sendero de norte a sur: clase 7, sin túnel
    if path: layers['road'].append((shapely.LineString([here - (0, 20), here + (0, 20)]), 7, 0, 0, 0, 0, '', 0, 0, '', 0, 0, 'footway'))
    try:
        models.clear_of(spec, shape['whole'], models.ground_blockers(tempfile.gettempdir() + '/no-tiles', shape['whole'], {}, layers))
        return ''
    except SystemExit as e:
        return str(e)
print(json.dumps({'water': stopped(water=True), 'path': stopped(path=True), 'away': stopped(20, water=True, path=True)}))
`);
    const message = 'Escultura de dinosaurio (Carnotaurus): the outline overlaps ground the map already uses';
    expect(out.water).toContain(message);
    expect(out.path).toContain(message);
    expect(out.away).toBe('');
  });

  it.skipIf(!existsSync(PY))('sobre los tiles se suma sin quitar nada, no va en el nivel lejano y repetir da lo mismo', () => {
    const out = python(`${chapelFixture}${tileHelpers}
spec = specs['dinosaurio']
shed = box(90, 100, 30, 46)
# un byte de color que la escultura no usa
old = block(shed, 6, 100)
tile(OUT + '/b/0_0.bin', [old], 1000, [''], [[*[round((v - 500) * 4) for v in shed.bounds], 0, 24, 0]])
tile(OUT + '/m/0_0.bin', [old], 1000, None, None)
tile(OUT + '/l/0_0.bin', [old], 4000, None, None)
again = tempfile.mkdtemp(); shutil.copytree(OUT, again, dirs_exist_ok=True)
plan = models.plan('dinosaur', spec, None, None)
for d in (OUT, again): models.build(d, spec, plan, [])
read = lambda k: pitches.read_tile(OUT + '/' + k + '/0_0.bin')
head, s = read('b')
info = s['info'].reshape(-1, 7).tolist()
result = {'shed': [int((read(k)[1]['a'][:, 1] == 100).sum()) for k in 'bml'],
  'rust': [int((read(k)[1]['a'][:, 3] == models.RUST).sum()) for k in 'bml'],
  'names': sorted({head['names'][r[6]] for r in info}), 'others': sum(not r[6] for r in info),
  'same': all(open(OUT + '/' + k + '/0_0.bin.gz', 'rb').read() == open(again + '/' + k + '/0_0.bin.gz', 'rb').read() for k in 'bml')}
for d in (OUT, again): shutil.rmtree(d)
print(json.dumps(result))
`);
    expect(out).toMatchObject({ shed: [8, 8, 8], names: ['', 'Escultura de dinosaurio (Carnotaurus)'], others: 1, same: true });
    const [b, m, l] = out.rust;
    expect(m).toBeGreaterThan(0);
    expect(m).toBeLessThan(b);
    expect(l).toBe(0);
  });

  describe.skipIf(!baked)('en el mapa generado', () => {
    const facts = () => python(`${dinosaur}
import pitches, green
${highestGround}
G = ${JSON.stringify(join(ROOT, '.geo', 'trelew'))}; out = ${JSON.stringify(tiles)}
shape = models.plan('dinosaur', spec, None, None)
whole = shape['whole']
rows, _ = models.sources(G)
layers = pitches.layers(G)
c = whole.representative_point(); tx, ty = math.floor(c.x / 1000), math.floor(c.y / 1000)
ground = highest_ground(out, tx, ty, whole)
found = {}
for kind in ('b', 'm', 'l'):
    size = 4000 if kind == 'l' else 1000
    kx, ky = (tx, ty) if kind != 'l' else (math.floor(tx / 4), math.floor(ty / 4))
    _, s = pitches.read_tile(f'{out}/{kind}/{kx}_{ky}.bin')
    p, a = s['p'], s['a']
    mine = a[:, 1] == models.PAINTS['dinosaur']
    mine |= a[:, 1] == models.WARM_STONE
    near = shapely.contains_xy(whole.buffer(0.5), p[:, 0] / 16 + kx * size + size / 2, -p[:, 2] / 16 + ky * size + size / 2)
    mine &= near
    found[kind] = {'vertices': int(mine.sum()), 'low': float(p[mine][:, 1].min() / 16 - ground) if mine.any() else 0,
      'high': float(p[mine][:, 1].max() / 16 - ground) if mine.any() else 0, 'rust': int((a[mine][:, 3] == 17).sum())}
trees = []
for name in os.listdir(out + '/t'):
    if not name.endswith('.gz'): continue
    x, y = map(int, name.split('.')[0].split('_'))
    _, s = pitches.read_tile(f'{out}/t/{name[:-3]}')
    t = s.get('t', np.zeros((0, 4)))
    trees += [(a / 16 + x * 1000 + 500, -b / 16 + y * 1000 + 500, h / 10) for a, _, b, h in t]
trees = np.array(trees)
near = trees[np.hypot(*(trees[:, :2] - (c.x, c.y)).T) < 40]
print(json.dumps({'found': found, 'trees': int(models.crowded(whole, 0, near[:, :2], near[:, 2]).sum()),
  'water': float(sum(w[0].intersection(whole).area for w in layers['water'])),
  'blocked': float(sum(g.intersection(whole).area for g in green.blockers(layers, [], []))),
  'paved': float(sum(g.intersection(whole).area for g in pitches._paved(out, whole))),
  'buildings': sum(g.intersects(whole) for _, g in rows.values() if g.area >= 12)}))
`);
    let cached: ReturnType<typeof facts>;
    const data = () => (cached ??= facts());

    it('no pisa agua, senderos, calles, veredas, edificios ni copas', () => {
      expect(data()).toMatchObject({ trees: 0, water: 0, blocked: 0, paved: 0, buildings: 0 });
    });
    it('está dibujada de cerca y a media distancia, apoyada en el punto más alto y hundida para no dejar aire; de lejos no', () => {
      const { b, m, l } = data().found;
      for (const level of [b, m]) {
        expect(level.rust).toBeGreaterThan(0);
        // la base sigue 4 m bajo el punto más alto del suelo, con el redondeo de 1/16 m de los tiles
        expect(Math.abs(level.low + 4)).toBeLessThanOrEqual(1 / 16);
      }
      // de cerca, hasta la punta de los cuernos (2,73 m); a media distancia, sin ellos, hasta la cabeza (2,51 m)
      expect(Math.abs(b.high - (1.5 + 2.73))).toBeLessThanOrEqual(1 / 16);
      expect(Math.abs(m.high - (1.5 + 2.51))).toBeLessThanOrEqual(1 / 16);
      expect(m.vertices).toBeLessThan(b.vertices);
      expect(l.vertices).toBe(0);
    });
  });
});

describe('Escenario 49: color óxido parejo, mínimo y sin efecto en otras ciudades', () => {
  it('el tinte 17 fija un óxido después de las franjas y manchas del motor, sin luz propia', () => {
    const code = engineCode();
    const line = code.match(/if\(tint==17\) alb=vec3\(([^)]*)\);/);
    expect(line).not.toBeNull();
    // después de todo lo que cambia el color de techos y paredes, y antes de la nieve, la lluvia y la luz
    expect(line!.index).toBeGreaterThan(code.indexOf('if(tint==6)'));
    expect(line!.index).toBeLessThan(code.indexOf('float sn=uSnow'));
    expect(line![1]).toBe('.33,.125,.055'); // el tono aprobado sobre las capturas
    const [r, g, b] = line![1].split(',').map(Number);
    expect(r).toBeGreaterThan(2 * b);
    expect(g).toBeGreaterThan(b);
    expect(g).toBeLessThan(r);
    expect(code.match(/tint==17/g)).toHaveLength(1);
  });
  it('ninguna otra ciudad usa el número nuevo', () => expectUnusedByOtherCities('17'));
  it.skipIf(branch !== RUST_BRANCH)('suma 5 líneas o menos, sin quitar ni cambiar ninguna, y no nombra ciudades ni lugares', expectSmallEngineDiff);
});

describe('Escenario 50: el nombre aparece y lo estimado se dice estimado', () => {
  const texts = () => {
    const record = JSON.parse(read(join(CITY_DIR, 'registry', 'map.json'))).find((x: { id: string }) => x.id === 'dinosaur-sculpture');
    const { text } = JSON.parse(read(join(CITY_DIR, 'city.json')));
    const about: string[] = text.more.filter((t: string) => /dinosaur/i.test(t));
    return { record, about, card: text.buildingRest as string };
  };

  it('la ficha no afirma que todos los contornos salen de OpenStreetMap y Overture', () => {
    expect(texts().card).toMatch(/^Footprint: OpenStreetMap and Overture, estimated for some landmarks\. Height: /);
  });

  it('el registro, de clase "simulated", y "About" dicen que es un diseño propio y qué es estimado o conocimiento local', () => {
    const { record, about } = texts();
    expect(record.class).toBe('simulated');
    expect(about).toHaveLength(1);
    for (const text of [record.limitations, about[0]]) {
      expect(text).toMatch(/our own simple design, based on the anatomy of a Carnotaurus sastrei/);
      expect(text).toMatch(/not a copy/);
      expect(text).toMatch(/size is estimated, assuming [^.]*life size/);
      expect(text).toMatch(/stone base, the colour and the side it faces are estimated/);
      expect(text).toMatch(/place and the species [^.]*local knowledge/);
    }
  });

  it('ni el registro, ni "About", ni el modelo enlazan imágenes o el mapa donde se ven', () => {
    const { record, about } = texts();
    const spec = JSON.parse(read(join(CITY_DIR, 'bake', 'models.json'))).dinosaurio;
    expect(JSON.stringify([record, about, spec])).not.toMatch(/\.(jpe?g|png|webp|heic)|goo\.gl|maps\.app|google\.[a-z.]+\/maps/i);
  });

  it.skipIf(!baked)('al tocar la figura o la base responde su nombre, con cajas chicas', () => {
    const own = mapRecords().filter((r) => r.name === 'Escultura de dinosaurio (Carnotaurus)');
    // filas de 1 m, de hasta 3 m de ancho: no responden el agua ni el sendero
    for (const { box, height } of own) {
      expect(box[3] - box[1]).toBe(1);
      expect(box[2] - box[0]).toBeLessThanOrEqual(3);
      expect(height).toBe(4.25);
    }
    // de punta a punta, por el eje que va de la cabeza (al sur) a la cola
    for (let s = -3.5; s <= 3.5; s += 1)
      expect(own.some(({ box }) => box[0] <= 917.4 && 917.4 <= box[2] && box[1] <= 273.2 + s && 273.2 + s <= box[3]), `a ${s} m del centro`).toBe(true);
  });
});

const cityFile = () => JSON.parse(read(join(CITY_DIR, 'city.json')));
const records = (): { id: string; [key: string]: any }[] => JSON.parse(read(join(CITY_DIR, 'registry', 'map.json')));
const record = (id: string) => records().find((r) => r.id === id)!;
type View = { x: number; z: number; dist: number; az: number; tilt: number };
const views = (): [string, View][] => cityFile().places;

// lugares aprobados, más la escultura (tramo 19) y el cementerio
const PLACES = ['Plaza Independencia', 'Museo Paleontológico Egidio Feruglio', 'Museo Regional Pueblo de Luis', 'Teatro Español', 'Salón San David',
  'Laguna Chiquichano', 'Escultura de dinosaurio (Carnotaurus)', 'Cementerio Municipal', 'Capilla Moria', 'Shopping Portal Trelew', 'Puente Hendre', 'Aeropuerto', 'Whole city'];

describe('Escenario 13: vistas guardadas válidas', () => {
  it('están los lugares aprobados, sin nombres repetidos ni una vista "Centre" que se confunda con el barrio', () => {
    expect(views().map(([name]) => name).sort()).toEqual([...PLACES].sort());
  });
  it('cada uno tiene x, z, dist, az y tilt numéricos, cae dentro de "bounds" y respeta los límites de la cámara', () => {
    const { places, bounds, center } = cityFile();
    const M_LAT = 111132, M_LON = 111320 * Math.cos((center.lat * Math.PI) / 180);
    for (const [name, v] of places as [string, View][]) {
      for (const key of ['x', 'z', 'dist', 'az', 'tilt'] as const) expect(Number.isFinite(v[key]), `${name}: ${key}`).toBe(true);
      const lat = center.lat - v.z / M_LAT, lon = center.lon + v.x / M_LON;
      expect(lat > bounds.south && lat < bounds.north && lon > bounds.west && lon < bounds.east, name).toBe(true);
      expect(v.dist >= 220 && v.dist <= 130000, `${name}: dist`).toBe(true);
      expect(v.tilt >= 12 && v.tilt <= 89, `${name}: tilt`).toBe(true);
    }
  });
  it('la escultura se ve de perfil y a la distancia mínima del motor', () => {
    const [, v] = views().find(([name]) => name === 'Escultura de dinosaurio (Carnotaurus)')!;
    const bearing = JSON.parse(read(join(CITY_DIR, 'bake', 'models.json'))).dinosaurio.frontBearing.value;
    expect(v.dist).toBe(220);
    // centrada en la escultura: z va hacia el sur, así que un lugar al norte del centro es negativo
    const { position } = JSON.parse(read(join(CITY_DIR, 'bake', 'models.json'))).dinosaurio, { center } = cityFile();
    expect(Math.abs(v.x - (position.lon - center.lon) * 111320 * Math.cos((center.lat * Math.PI) / 180))).toBeLessThan(20);
    expect(Math.abs(v.z + (position.lat - center.lat) * 111132)).toBeLessThan(20);
    expect(Math.abs(Math.cos(((v.az - bearing) * Math.PI) / 180))).toBeLessThan(0.01);
  });
});

describe('Escenario 16: créditos completos', () => {
  it('"by" es The Peach Studio y se mantienen los créditos del motor', () => {
    expect(cityFile().by).toEqual({ name: 'The Peach Studio', url: 'https://the-peach-studio.com' });
    expect(cityFile().credit).not.toBe(false);
  });
  it('los créditos enlazan OpenStreetMap y adsb.fi y nombran el resto de las fuentes', () => {
    const credits: (string | [string, string])[] = cityFile().text.credits;
    const links = credits.filter(Array.isArray).map((c) => c[1]);
    for (const url of ['https://www.openstreetmap.org/copyright', 'https://adsb.fi/', 'https://creativecommons.org/licenses/by/4.0/']) expect(links).toContain(url);
    const text = credits.map((c) => (typeof c === 'string' ? c : c[0])).join('');
    for (const name of ['OpenStreetMap', 'Overture', 'Terrain Tiles', 'Meta and WRI', 'adsb.lol', 'Open-Meteo']) expect(text).toContain(name);
  });
  it('la URL de la licencia de los árboles va en el enlace de los créditos y no suelta en "About"', () => {
    const tree = cityFile().text.more.find((t: string) => t.includes('Meta and WRI'));
    expect(tree).not.toContain('https://');
  });
});

describe('Escenario 17: altura del geoide con fuente', () => {
  it('es la ondulación EGM96 del aeropuerto, en metros enteros y con su signo', () => {
    // 13,24 m calculados con egm96-universal 1.2.1; el mismo método da -28 en Boston y -22 en Seattle
    expect(cityFile().airport.geoidM).toBe(13);
  });
  it('registry/map.json indica modelo, herramienta y fecha', () => {
    const r = record('airport-geoid');
    expect(r.dataType).toContain('EGM96');
    expect(r.provider).toContain('egm96-universal 1.2.1');
    expect(r.tested.at).toBe('2026-12-29');
  });
});

describe('Tramo 13: pendientes de textos', () => {
  const about = (): string[] => cityFile().text.more;
  const about1 = (pattern: RegExp) => about().filter((t) => pattern.test(t));

  it('"About" separa lo estimado de cada modelo de la procedencia de los contornos, con parte propia para museos y catedral', () => {
    const [models] = about1(/^The Salón San David/), [outlines] = about1(/^Each of these outlines comes from OpenStreetMap/);
    expect(models).toContain('three parts');
    expect(models).not.toMatch(/Museo|Catedral|Each of these outlines/);
    expect(outlines).toMatch(/Glorieta/);
    expect(about1(/^The Museo Municipal de Artes Visuales/)).toHaveLength(1);
    expect(about1(/^The Catedral María Auxiliadora is a simplified model/)).toHaveLength(1);
  });
  it('el párrafo de árboles simulados nombra el predio en su primera frase', () => {
    expect(about1(/simulated/)[0].split('. ')[0]).toMatch(/Artes Visuales.*Dirección de Turismo/);
  });
  it('la altura de la escultura se explica con su base', () => {
    expect(about1(/dinosaur/)[0]).toMatch(/height[^.]*includes the stone base/i);
  });
  it('"form" avisa que hay árboles simulados', () => {
    expect(cityFile().text.form).toMatch(/trees[^.]*simulated/i);
  });
  it('no quedan las frases que se entendían mal, ni dos grafías de "neighborhood"', () => {
    const shown = [...about(), ...records().flatMap((r) => [r.name, r.coverage, r.dataType, r.limitations])].join(' ');
    expect(shown).not.toMatch(/is our reading|as is that one of them|hipped|neighbourhood|\bmeasures\b/i);
  });
  it('el registro de barrios dice que dos de los seis armados solo se unieron', () => {
    expect(record('neighbourhoods').dataType).toMatch(/30 as they are, 2 only joined and 4 cut/);
  });
  it('la documentación de la escultura y de los techos apunta a archivos propios que existen', () => {
    for (const [id, file] of [['dinosaur-sculpture', 'cities/trelew/bake/models.json'], ['turquoise-roofs', 'cities/trelew/bake/roofs.json']]) {
      expect(record(id).docs).toBe(`https://github.com/PeachStudioLabs/living-trelew/blob/main/${file}`);
      expect(existsSync(join(ROOT, file))).toBe(true);
    }
  });
});

// Dos tiles de suelo inventados, con un terreno alabeado y calles armadas como las del motor: planas a lo ancho,
// con un punto cada 24 m. Se escriben con el formato del motor y se les pasa el paso del pavimento.
const pavingFixture = `
import json, os, tempfile, shutil, numpy as np, shapely, mapbox_earcut as earcut, codec, pitches, paving
ground = lambda x, n: 6 + 0.02 * np.asarray(x) + 0.9 * np.sin(np.asarray(x) / 23) * np.cos(np.asarray(n) / 17) + 0.03 * np.asarray(n)
dry = shapely.box(0, 0, 2000, 300)  # más al norte no hay suelo: es agua
def base_of(tx):
    xs, ns = np.arange(tx * 1000, tx * 1000 + 1000.1, 31.25), np.arange(0, 312.6, 31.25)
    v = np.array([(x, n) for n in ns for x in xs]); w = len(xs)
    v[:, 1] = np.minimum(v[:, 1], 300)
    t = [k for j in range(len(ns) - 1) for i in range(w - 1) for k in ((j * w + i, j * w + i + 1, (j + 1) * w + i + 1), (j * w + i, (j + 1) * w + i + 1, (j + 1) * w + i))]
    return v, np.array(t)
def ribbon(points, width, mat, info=0):
    c = [np.array(points[0], float)]
    for q in points[1:]:
        a, d = c[-1], np.array(q, float) - c[-1]; k = max(1, int(np.ceil(np.hypot(*d) / 24)))
        c += [a + d * j / k for j in range(1, k + 1)]
    c = np.array(c); u = np.diff(c, axis=0); u /= np.hypot(*u.T)[:, None]
    nrm = np.column_stack([-u[:, 1], u[:, 0]]); m = np.vstack([nrm[:1], nrm]) + np.vstack([nrm, nrm[-1:]]); m /= np.hypot(*m.T)[:, None]
    along = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(c, axis=0).T))])
    v, a, t = [], [], []
    for p, side, s in zip(c, m, along):
        z = float(ground(*p))
        v += [(*(p + side * width / 2), z, s), (*(p - side * width / 2), z, s)]
        a += [(mat, 0, round(width * 4), info), (mat, 255, round(width * 4), info)]
    for k in range(len(c) - 1):
        i = 2 * k; t += [(i + 1, i + 3, i), (i, i + 3, i + 2)]
    return np.array(v), np.array(a), np.array(t)
def flat(shape, mat, dz=0.05):  # parque o riel: superficies que el paso no toca
    v = np.array(shape.exterior.coords)[:-1]
    t = earcut.triangulate_float64(v, np.array([len(v)], 'u4')).reshape(-1, 3)
    return np.column_stack([v, ground(v[:, 0], v[:, 1]) + dz, np.zeros(len(v))]), np.tile((mat, 128, 0, 7), (len(v), 1)), t
def pack(parts, ox, on):
    p, a, t, count = [], [], [], 0
    for v, at, tri in parts:
        p.append(np.column_stack([np.round((v[:, 0] - ox) * 16), np.round(v[:, 2] * 16), -np.round((v[:, 1] - on) * 16), np.round(v[:, 3] * 4)]).astype('i2'))
        a.append(np.asarray(at, 'u1')); t.append(np.asarray(tri) + count); count += len(v)
    return np.concatenate(p), np.concatenate(a), np.concatenate(t).reshape(-1).astype('u2')
def write(out, kind, name, tx, size, roads):
    ox, on = tx * size + size / 2, size / 2
    v, t = base_of(tx)
    bv = np.column_stack([v, ground(v[:, 0], v[:, 1]), np.zeros(len(v))])
    bp, ba, bi = pack([(bv, np.tile((0, 128, 0, 0), (len(v), 1)), t)], ox, on)
    op, oa, oi = pack(roads, ox, on)
    codec.write(f'{out}/{kind}/{name}.bin', {}, {'bp': bp, 'ba': ba, 'bi': bi, 'op': op, 'oa': oa, 'oi': oi})
def city():
    out = tempfile.mkdtemp(); os.makedirs(out + '/g'); os.makedirs(out + '/f')
    # tile 0: un parque, veredas y calles (una cruza el borde, otra corre pegada a él y otra se mete en el agua) y un riel
    write(out, 'g', '0_0', 0, 1000, [flat(shapely.box(940, 40, 990, 90), 1),
        ribbon([(900, 100), (1000, 100)], 13, 27), ribbon([(997, 30), (997, 200)], 9.6, 27),
        ribbon([(900, 100), (1000, 100)], 8, 30, 2), ribbon([(997, 30), (997, 200)], 6, 30, 2),
        ribbon([(400, 250), (400, 340)], 6, 30, 2), flat(shapely.box(800, 150, 1000, 153), 35, 0.1)])
    # tile 1: la continuación, y una ruta que corre junto al borde
    write(out, 'g', '1_0', 1, 1000, [ribbon([(1000, 100), (1100, 100)], 13, 27), ribbon([(1000, 100), (1100, 100)], 8, 30, 2),
        ribbon([(1004, 30), (1004, 200)], 9, 32, 2)])
    write(out, 'f', '0_0', 0, 4000, [ribbon([(100, 100), (900, 130)], 12, 30, 2)])
    return out
def centre(name, size):
    return tuple(int(v) * size + size / 2 for v in name.split('_'))
def names(out, kind):
    return sorted(f.split('.')[0] for f in os.listdir(f'{out}/{kind}') if f.endswith('.gz'))
def read(out, kind, name, size):
    s = pitches.read_tile(f'{out}/{kind}/{name}.bin')[1]
    if 'op' not in s: return s, np.zeros((0, 3)), np.zeros((0, 3), int)
    ox, on = centre(name, size)
    p = s['op'].astype(float); v = np.column_stack([p[:, 0] / 16 + ox, -p[:, 2] / 16 + on, p[:, 1] / 16])
    return s, v, s['oi'].reshape(-1, 3).astype(int)
# calzadas, veredas y senderos: el motor les pone ancho, a diferencia de las superficies (17 es plaza y peatonal)
PAVED = (17, 27, 28, 29, 30, 31, 32)
def paved(out, kind, name, size):
    s, v, t = read(out, kind, name, size)
    if not len(t): return np.zeros((0, 3, 3)), t[:, 0], t, t
    a = s['oa'][t[:, 0]]
    t = t[np.isin(a[:, 0], PAVED) & (a[:, 2] > 0)]
    t = t[shapely.area(shapely.polygons(v[t][:, :, :2])) > 0.02]
    return v[t], s['oa'][t, 0][:, 0], s['oa'][t, 1], s['op'][t, 3]
def plane(tri, x, n):
    return pitches._plane(tri, x, n)
def gaps(out, kind, size):  # alturas sobre el suelo de todo el pavimento, en todos sus puntos (exacto, no por muestreo)
    base = np.concatenate([pitches._triangles(pitches.read_tile(f'{out}/{kind}/{m}.bin')[1], *centre(m, size)) for m in names(out, kind)])
    road = np.concatenate([paved(out, kind, m, size)[0] for m in names(out, kind)])
    gs, rs = shapely.polygons(base[:, :, :2]), shapely.polygons(road[:, :, :2])
    q, k = shapely.STRtree(gs).query(rs, predicate='intersects')
    pieces = shapely.intersection(rs[q], gs[k]); real = shapely.area(pieces) > 0.01
    c, w = shapely.get_coordinates(pieces[real], return_index=True)
    q, k = q[real][w], k[real][w]
    d = plane(np.moveaxis(road[q], 0, -1), c[:, 0], c[:, 1]) - plane(np.moveaxis(base[k], 0, -1), c[:, 0], c[:, 1])
    return float(d.min()), float(d.max()), len(road)
`;
const paving = (script: string) => python(`${pavingFixture}\n${script}`);

describe('Escenario 51: el terreno no tapa el pavimento', () => {
  it.skipIf(!existsSync(PY))('queda sobre el suelo en todo su ancho, a 0,3 m como máximo de cerca y a 1 m de lejos, y repetir da lo mismo', () => {
    const r = paving(`
out = city(); before = [gaps(out, 'g', 1000), gaps(out, 'f', 4000)]
again = tempfile.mkdtemp(); shutil.copytree(out, again, dirs_exist_ok=True)
paving.lay(out); paving.lay(again)
same = all(open(f'{out}/{f}', 'rb').read() == open(f'{again}/{f}', 'rb').read() for f in ('g/0_0.bin.gz', 'g/1_0.bin.gz', 'f/0_0.bin.gz'))
# donde se tocan dos triángulos del mismo material, cuánto difieren sus alturas
step = 0.0
for name in ('0_0', '1_0'):
    tri, mat, _, _ = paved(out, 'g', name, 1000)
    shapes = shapely.polygons(tri[:, :, :2]); tree = shapely.STRtree(shapes)
    pts = np.concatenate([tri[:, i] + (tri[:, (i + 1) % 3] - tri[:, i]) * f for i in range(3) for f in (0, 0.25, 0.5, 0.75)])
    owner = np.concatenate([np.arange(len(tri))] * 12)
    q, k = tree.query(shapely.points(pts[:, :2]), predicate='dwithin', distance=0.001)
    q, k = q[mat[owner[q]] == mat[k]], k[mat[owner[q]] == mat[k]]
    z = np.array([plane(tri[j], pts[i, 0], pts[i, 1]) for i, j in zip(q, k)])
    step = max(step, float(np.abs(z - pts[q, 2]).max()))
# el extremo sobre el agua se conserva, con su altura
tri = paved(out, 'g', '0_0', 1000)[0]; wet = tri.reshape(-1, 3); wet = wet[(abs(wet[:, 0] - 400) < 5) & (wet[:, 1] > 330)]
print(json.dumps({'before': before, 'after': [gaps(out, 'g', 1000), gaps(out, 'f', 4000)], 'same': same, 'step': step,
  'wet': len(wet), 'wet_off': float(np.abs(wet[:, 2] - ground(400, wet[:, 1])).max()) if len(wet) else -1}))
`);
    // control: antes del paso el suelo sí lo tapaba
    for (const [low] of r.before) expect(low).toBeLessThan(-0.06);
    const [[nearLow, nearHigh], [farLow, farHigh]] = r.after;
    expect(nearLow).toBeGreaterThan(0);
    expect(nearHigh).toBeLessThanOrEqual(0.3);
    expect(farLow).toBeGreaterThan(0);
    expect(farHigh).toBeLessThanOrEqual(1);
    expect(r.step).toBeLessThanOrEqual(0.22);
    expect(r.wet).toBeGreaterThan(0);
    expect(r.wet_off).toBeLessThan(0.3);
    expect(r.same).toBe(true);
  });

  it('bake.sh corre paving.py después de roofs.py y antes de codec.py', () => {
    const src = read(RECIPE);
    expect(src.indexOf('bake/paving.py')).toBeGreaterThan(src.indexOf('bake/roofs.py'));
    expect(src.indexOf('bake/paving.py')).toBeLessThan(src.indexOf('$B/codec.py "$OUT"'));
  });
});

describe('Escenario 51: entre dos triángulos de una calle no queda una rendija', () => {
  it.skipIf(!existsSync(PY))('donde uno se corta, su vecino comparte los mismos puntos del borde', () => {
    const r = paving(`
out = tempfile.mkdtemp(); os.makedirs(out + '/g'); os.makedirs(out + '/f')
road = ribbon([(100, 60), (400, 190), (700, 120)], 9, 30, 2)
write(out, 'g', '0_0', 0, 1000, [road])
write(out, 'f', '0_0', 0, 4000, [road])
paving.lay(out)
tri = paved(out, 'g', '0_0', 1000)[0]
points = np.unique(tri.reshape(-1, 3), axis=0)
loose = 0
sides = [(t[i], t[(i + 1) % 3]) for t in tri for i in range(3)]
used = {(tuple(a), tuple(b)) for a, b in sides}
# solo los lados largos que no comparte ningún otro triángulo: ahí se ve la rendija. En los de menos de 1 m son puntos sueltos
for a, b in (s for s in sides if (tuple(s[1]), tuple(s[0])) not in used and np.hypot(*(s[1][:2] - s[0][:2])) > 1):
    d = b[:2] - a[:2]; f = (points[:, :2] - a[:2]) @ d / (d @ d)
    off = np.hypot(*(points[:, :2] - a[:2] - f[:, None] * d).T)
    ends = np.minimum(np.hypot(*(points[:, :2] - a[:2]).T), np.hypot(*(points[:, :2] - b[:2]).T))
    loose += int(((off < 0.05) & (ends > 0.1) & (f > 0) & (f < 1)).sum())
print(json.dumps({'triangles': len(tri), 'loose': loose, 'gaps': gaps(out, 'g', 1000)}))
`);
    expect(r.triangles).toBeGreaterThan(30);
    expect(r.loose).toBe(0);
    expect(r.gaps[0]).toBeGreaterThan(0);
    expect(r.gaps[1]).toBeLessThanOrEqual(0.3);
  });
});

describe('Escenario 52: el pavimento sigue entero al pasar de un tile a otro', () => {
  it.skipIf(!existsSync(PY))('en la franja del borde los dos tiles dibujan el mismo material encima, y ninguna vereda tapa una calzada', () => {
    const r = paving(`
out = city(); paving.lay(out)
def top(name, pts):
    s, v, t = read(out, 'g', name, 1000); tri = v[t]; mat = s['oa'][t[:, 0], 0].astype(int)
    keep = np.isin(mat, PAVED); tri, mat = tri[keep], mat[keep]
    q, k = shapely.STRtree(shapely.polygons(tri[:, :, :2])).query(shapely.points(pts), predicate='intersects')
    last = np.full(len(pts), -1); np.maximum.at(last, q, k)
    return np.where(last >= 0, mat[last], -1)
grid = lambda a, b: np.array([(x, n) for x in np.arange(a, b, 0.25) + 0.013 for n in np.arange(20, 210, 0.25) + 0.017])
lap = grid(999.1, 1000.9)
a, b = top('0_0', lap), top('1_0', lap)
west, east = top('1_0', grid(985, 998.9)), top('0_0', grid(1001.1, 1015))
print(json.dumps({'differ': int((a != b).sum()), 'covered': int((a >= 0).sum()), 'mats': sorted(int(m) for m in set(a)),
  'past': [int((west >= 0).sum()), int((east >= 0).sum())]}))
`);
    expect(r.covered).toBeGreaterThan(0);
    // al cortar, los puntos se redondean a 6 cm: puede quedar una rendija de milímetros entre dos triángulos
    expect(r.differ / r.covered).toBeLessThan(0.0002);
    // en la franja mandan las calzadas de las que corren al lado, también sobre las veredas del vecino
    expect(r.mats).toEqual(expect.arrayContaining([30, 32]));
    expect(r.mats).not.toContain(27);
    expect(r.past).toEqual([0, 0]);
  });
});

describe('Escenario 53: solo cambia el pavimento', () => {
  it.skipIf(!existsSync(PY))('conserva el suelo, lo que no es pavimento, el contorno, el orden y las posiciones de las líneas', () => {
    const r = paving(`
out = city(); old = tempfile.mkdtemp(); shutil.copytree(out, old, dirs_exist_ok=True)
paving.lay(out)
def rest(d, name):
    s, v, t = read(d, 'g', name, 1000)
    other = [np.concatenate([s['op'][i], s['oa'][i]], axis=None).tolist() for i in t if s['oa'][i[0], 0] not in PAVED]
    return [s['bp'].tolist(), s['ba'].tolist(), s['bi'].tolist(), other]
def outline(d):
    return shapely.union_all([shapely.union_all(shapely.set_precision(shapely.polygons(paved(d, 'g', m, 1000)[0][:, :, :2]), 0.001)) for m in ('0_0', '1_0')])
a, b = outline(old), outline(out)
# el orden de dibujo: parque, veredas, calzadas de menor a mayor y el riel
s, v, t = read(out, 'g', '0_0', 1000); order = s['oa'][t[:, 0], 0].tolist()
runs = [m for i, m in enumerate(order) if i == 0 or m != order[i - 1]]
# la posición a lo largo y a lo ancho en puntos sueltos de la calle que cruza
def where(d, x, n):
    tri, mat, across, along = paved(d, 'g', '0_0', 1000)
    keep = mat == 30; tri, across, along = tri[keep], across[keep], along[keep]
    hit = shapely.STRtree(shapely.polygons(tri[:, :, :2])).query(shapely.Point(x, n), predicate='intersects')
    mix = lambda k, values: float(plane(np.column_stack([tri[k][:, :2], values[k].astype(float)]), x, n))
    return [mix(hit[-1], across), mix(hit[-1], along) / 4]
spots = [(905.3, 101.7), (933.1, 98.2), (961.9, 102.9), (988.4, 97.4)]
print(json.dumps({'rest': [rest(old, m) == rest(out, m) for m in ('0_0', '1_0')], 'runs': runs,
  'lost': a.difference(b.buffer(0.1)).area, 'extra': b.difference(a.buffer(0.1)).area,
  'drift': [float(np.abs(np.subtract(where(old, *p), where(out, *p))).max()) for p in spots]}))
`);
    expect(r.rest).toEqual([true, true]);
    expect(r.lost).toBeLessThan(0.5);
    expect(r.extra).toBeLessThan(0.5);
    expect(r.runs).toEqual([1, 27, 30, 32, 35]);
    for (const d of r.drift) expect(d).toBeLessThan(1.5);
  });
});

describe('Escenario 55: la receta no alcanza o la causa es otra', () => {
  it.skipIf(!existsSync(PY))('el puente queda como estaba y el hueco entre dos calles sigue abierto: no se inventa calle', () => {
    const r = paving(`
out = tempfile.mkdtemp(); os.makedirs(out + '/g'); os.makedirs(out + '/f')
roads = [ribbon([(100, 60), (200, 60)], 8, 30, 2), ribbon([(203, 60), (300, 60)], 8, 30, 2)]  # 3 m de hueco, como en los datos
write(out, 'g', '0_0', 0, 1000, roads)
write(out, 'f', '0_0', 0, 4000, roads)
# un tablero de puente, con su escalón sobre el suelo, en la sección que el motor usa para los puentes
s = pitches.read_tile(out + '/g/0_0.bin')[1]
deck = ribbon([(400, 60), (460, 60)], 8, 30, 2); deck[0][:, 2] += 0.65
s['sp'], s['sa'], s['si'] = pack([deck], 500, 500)
codec.write(out + '/g/0_0.bin', {}, s)
bridge = lambda: [pitches.read_tile(out + '/g/0_0.bin')[1][k].tolist() for k in ('sp', 'sa', 'si')]
def covered(x):
    tri = paved(out, 'g', '0_0', 1000)[0]
    return bool(shapely.intersects(shapely.polygons(tri[:, :, :2]), shapely.Point(x, 60)).any())
before = [bridge(), covered(199), covered(201.5), covered(204)]
paving.lay(out)
print(json.dumps({'same': bridge() == before[0], 'before': before[1:], 'after': [covered(199), covered(201.5), covered(204)]}))
`);
    expect(r.same).toBe(true);
    // las dos calles siguen ahí y entre ellas no aparece pavimento
    expect(r.before).toEqual([true, false, true]);
    expect(r.after).toEqual([true, false, true]);
  });

  it.skipIf(branch !== 'arreglo/calles-sin-cortes')('el arreglo no toca el motor', () => {
    const engine = ['server', 'shared', 'web/src', 'tools'];
    expect(git('diff', '--name-only', base(), '--', ...engine)).toBe('');
    expect(git('ls-files', '--others', '--exclude-standard', '--', ...engine)).toBe('');
  });
});

describe.skipIf(!baked)('Tramo 20 en el mapa generado', () => {
  it.skipIf(!existsSync(PY))('Escenario 51: en toda la ciudad el pavimento queda sobre el suelo, a 0,3 m de cerca y a 1 m de lejos', { timeout: 900_000 }, () => {
    const [near, far] = paving(`
OUT = ${JSON.stringify(tiles)}
print(json.dumps([gaps(OUT, 'g', 1000), gaps(OUT, 'f', 4000)]))
`);
    for (const [[low, high, triangles], most, least] of [[near, 0.3, 300_000], [far, 1, 5000]] as const) {
      expect(triangles).toBeGreaterThan(least);
      expect(low).toBeGreaterThan(0);
      expect(high).toBeLessThanOrEqual(most);
    }
  });

  it('Escenario 54: los tiles comprimidos no pasan de 9.526.536 bytes, un 25 % más que antes', () => {
    let total = 0;
    for (const k of ['g', 'f', 'b', 'm', 'l', 't']) {
      for (const f of readdirSync(join(tiles, k)).filter((n) => n.endsWith('.gz'))) total += readFileSync(join(tiles, k, f)).length;
    }
    expect(total).toBeLessThanOrEqual(9_526_536);
  });
});
