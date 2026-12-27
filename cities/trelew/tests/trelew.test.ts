import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Tramo 1 de la prueba de viabilidad (specs/2026-12-18-prueba-viabilidad-trelew.md).
// Solo lo que se puede comprobar sin red ni mapa generado. Los escenarios 2, 4 y 6
// dependen de la red y quedan como corrida manual (ver ESTADO.md).

const CITY_DIR = join(import.meta.dirname, '..');
const ROOT = join(CITY_DIR, '..', '..');
const read = (p: string) => readFileSync(p, 'utf8');
const city = JSON.parse(read(join(CITY_DIR, 'city.json')));
const bake = JSON.parse(read(join(CITY_DIR, 'bake.json')));

describe('Escenario 1: la ciudad se crea completa', () => {
  it('existen city.json y bake.json', () => {
    expect(existsSync(join(CITY_DIR, 'city.json'))).toBe(true);
    expect(existsSync(join(CITY_DIR, 'bake.json'))).toBe(true);
  });
  it('"tz" es una zona horaria de Argentina, no "UTC"', () => {
    expect(city.tz).toMatch(/^America\/Argentina\//);
    expect(city.tz).not.toBe('UTC');
  });
  it('"osm" apunta a un extracto real que cubre los límites, no a "REGION-latest"', () => {
    expect(bake.osm).not.toContain('REGION');
    expect(bake.osm).toMatch(/^https:\/\/download\.geofabrik\.de\/south-america\/argentina\/argentina-latest\.osm\.pbf$/);
  });
  it('"airport" es el de Trelew y está dentro de los límites', () => {
    const { airport: a, bounds: b } = city;
    expect(a.icao).toBe('SAVT');
    expect(a.lat).toBeGreaterThan(b.south);
    expect(a.lat).toBeLessThan(b.north);
    expect(a.lon).toBeGreaterThan(b.west);
    expect(a.lon).toBeLessThan(b.east);
  });
});

describe('Escenario 2: falla una consulta al crear la ciudad', () => {
  // Una consulta fallida deja valores por defecto de new-city; no se da por buena la carpeta si aparece alguno.
  it('no quedan valores por defecto de una consulta fallida', () => {
    expect(city.tz).not.toBe('UTC');
    expect(bake.osm).not.toContain('REGION-latest');
    expect(city.airport).toBeDefined();
  });
});

describe('Escenario 3: la ciudad es válida y no rompe nada', () => {
  it('city.json tiene seasons "south", units "metric" y el título "Living Trelew"', () => {
    expect(city.seasons).toBe('south');
    expect(city.units).toBe('metric');
    expect(city.title).toBe('Living Trelew');
    expect(city.id).toBe('trelew');
  });
});

describe('Escenario 5: casi no hay edificios', () => {
  it('el control del motor "overture clip has only N buildings" sigue en 300 y no se saltó', () => {
    const src = read(join(ROOT, 'tools', 'bake', 'fetch_overture.py'));
    expect(src).toMatch(/assert n > 300, f'overture clip has only \{n\} buildings'/);
  });
});

describe('Escenario 8: no se sube nada indebido', () => {
  it('cities/trelew solo tiene city.json, bake.json, la receta propia, sus barrios, su registro y tests', () => {
    expect(readdirSync(CITY_DIR).sort()).toEqual(['areas.geojson', 'bake', 'bake.json', 'bake.sh', 'city.json', 'registry', 'tests']);
  });
  it('.gitignore deja fuera .env, mapas generados y descargas', () => {
    const ignored = read(join(ROOT, '.gitignore')).split('\n').map((l) => l.trim());
    for (const p of ['.env', '.geo/', 'web/public/', 'data/']) expect(ignored).toContain(p);
  });
  it('los archivos de la ciudad no contienen claves ni tokens', () => {
    const files = ['city.json', 'bake.json', 'bake.sh', 'bake/canopy.py', 'bake/green.py', 'bake/fixes.py', 'bake/pitches.py', 'bake/models.py', 'bake/models.json', 'bake/exceptions.json', 'registry/map.json', 'areas.geojson'].map((f) => join(CITY_DIR, f));
    const secret = /(api[_-]?key|secret|passw(or)?d|token)\s*["']?\s*[:=]|-----BEGIN|AKIA[0-9A-Z]{16}/i;
    for (const f of files) expect(read(f), f).not.toMatch(secret);
  });
});
