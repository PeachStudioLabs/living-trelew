import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Tramo 2 de los textos de transporte (specs/2027-01-01-textos-de-transporte.md).
// "About", la bienvenida y la pista del buscador se miran además en el navegador.

const CITY_DIR = join(import.meta.dirname, '..');
const cityFile = (dir: string) => JSON.parse(readFileSync(join(dir, 'city.json'), 'utf8'));
const city = cityFile(CITY_DIR);

// Palabras que prometerían algo que Trelew no tiene.
const ABSENT = /\b(trains?|subway|bus(es)?|ferr(y|ies)|boats?|ships?|vessels?|trams?|routes?|tides?)\b/i;

describe('Textos de transporte', () => {
  it('Escenario 1: "About" en Trelew dice el texto aprobado y no nombra transporte ni marea que no hay', () => {
    expect(city.text.live).toBe('The planes are real and shown where they were last reported, a few seconds behind. At times there are none nearby. The sun and weather follow the real ones.');
    expect(city.text.live).not.toMatch(ABSENT);
  });

  it('Escenario 2: la bienvenida en Trelew dice el texto aprobado, sin espacios sobrantes antes de "Click one" o "Tap one"', () => {
    // El motor agrega un espacio y la frase de "Click" o "Tap" detrás de este texto.
    expect(city.text.welcome).toBe('Any plane you see here is real, shown where it was last reported.');
    expect(city.text.welcome).not.toMatch(ABSENT);
  });

  it('Escenario 3: Boston y Seattle no escriben sus propias frases', () => {
    for (const id of ['boston', 'seattle']) {
      const other = cityFile(join(CITY_DIR, '..', id));
      expect(other.text?.live, id).toBeUndefined();
      expect(other.text?.welcome, id).toBeUndefined();
    }
  });

  it('Escenario 7: los textos dejan de valer si Trelew suma transporte, mar o fuentes propias', () => {
    const review = 'Trelew suma transporte, mar o fuentes propias: revisar text.live, text.welcome y text.searchHint de city.json, que solo nombran aviones';
    expect(city.transit, review).toBeUndefined();
    expect(city.sea, review).toBeUndefined();
    expect(existsSync(join(CITY_DIR, 'adapters')), review).toBe(false);
  });

  it('Escenario 8: el buscador de Trelew no sugiere recorridos', () => {
    expect(city.text.searchHint).toBe('Try a street, a place or a flight.');
    expect(city.text.searchHint).not.toMatch(ABSENT);
  });
});
