// Contrasti del design (design-guardrails E.7): testo 4.5:1 su schede, sfondo (nel punto peggiore delle macchie)
// e vetro, nei due temi e nei due sfondi.
import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../../src/ui/design.css', import.meta.url), 'utf8');

function blocco(selettore) {
  const i = css.indexOf(`${selettore} {`);
  if (i < 0) throw new Error(`Blocco ${selettore} assente`);
  const fine = css.indexOf('}', i);
  return Object.fromEntries([...css.slice(i, fine).matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

function colore(v) {
  const hex = v.match(/^#([0-9a-f]{6})$/i);
  if (hex) return [0, 2, 4].map((k) => parseInt(hex[1].slice(k, k + 2), 16)).concat(1);
  const rgba = v.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);
  if (rgba) return [Number(rgba[1]), Number(rgba[2]), Number(rgba[3]), Number(rgba[4])];
  throw new Error(`Colore non leggibile: ${v}`);
}
const sopra = (c, fondo) => [0, 1, 2].map((k) => c[k] * c[3] + fondo[k] * (1 - c[3])).concat(1);
const lum = (c) => {
  const [r, g, b] = c.slice(0, 3).map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrasto = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const chiaro = blocco(':root');
const scuro = blocco(':root[data-theme="dark"]');
const parquetChiaro = { ...chiaro, ...blocco(':root[data-sfondo="parquet"]') };
const parquetScuro = { ...scuro, ...blocco(':root[data-theme="dark"][data-sfondo="parquet"]') };

describe.each([['Cielo chiaro', chiaro], ['Cielo scuro', scuro], ['Parquet chiaro', parquetChiaro], ['Parquet scuro', parquetScuro]])('%s', (_n, t) => {
  const win = colore(t.win);
  // punto peggiore dello sfondo: ogni macchia, piena, sopra il fondo
  const fondi = [win, ...['macchia-1', 'macchia-2', 'macchia-3'].map((k) => sopra(colore(t[k]), win))];
  test('testo e testo secondario sulle schede', () => {
    expect(contrasto(colore(t.label), colore(t.content))).toBeGreaterThanOrEqual(4.5);
    expect(contrasto(colore(t.sec), colore(t.content))).toBeGreaterThanOrEqual(4.5);
    expect(contrasto(colore(t.ter), colore(t.content))).toBeGreaterThanOrEqual(4.5);
  });
  test('testo direttamente sullo sfondo, anche sulle macchie', () => {
    for (const f of fondi) {
      expect(contrasto(colore(t.label), f)).toBeGreaterThanOrEqual(4.5);
      expect(contrasto(colore(t.sec), f)).toBeGreaterThanOrEqual(4.5);
    }
  });
  test('testo sul vetro, nel punto peggiore', () => {
    for (const f of fondi) {
      const vetro = sopra(colore(t.vetro), f);
      expect(contrasto(colore(t.label), vetro)).toBeGreaterThanOrEqual(4.5);
      expect(contrasto(colore(t.sec), vetro)).toBeGreaterThanOrEqual(4.5);
    }
  });
  test('azione principale e anello di focus', () => {
    expect(contrasto(colore(t.onaccent), colore(t.accent))).toBeGreaterThanOrEqual(4.5);
    expect(contrasto(colore(t['accent-ring']), colore(t.content))).toBeGreaterThanOrEqual(3);
    expect(contrasto(colore(t.accent), colore(t.content))).toBeGreaterThanOrEqual(4.5);
  });
});

describe('colore dei Giochi', () => {
  test('leggibile sulle schede nei due temi', () => {
    expect(contrasto(colore(chiaro.giochi), colore(chiaro.content))).toBeGreaterThanOrEqual(4.5);
    expect(contrasto(colore(scuro.giochi), colore(scuro.content))).toBeGreaterThanOrEqual(4.5);
  });
});
