import { describe, test, expect } from 'vitest';
import { creaStatoIniziale } from '../../src/dati/seed.js';
import * as A from '../../src/dati/azioni.js';
import { firmata, impostaFirma, firmaSvolte, statoLezione } from '../../src/dati/firme.js';

const stato = creaStatoIniziale();
const L = (classe, data) => ({ classe, data });

describe('firme sul registro elettronico', () => {
  test('svolta non firmata → da firmare; firmata; non svolta; da confermare; futura', () => {
    let s = A.impostaEsitoLezione(stato, { ...L('4BM', '2026-11-02'), esito: 'svolta' });
    s = A.impostaEsitoLezione(s, { ...L('5AM', '2026-11-02'), esito: 'docente' });
    const oggi = '2026-11-10';
    expect(statoLezione(s, L('4BM', '2026-11-02'), oggi)).toBe('da-firmare');
    expect(statoLezione(s, L('5AM', '2026-11-02'), oggi)).toBe('non-svolta');
    expect(statoLezione(s, L('4CM', '2026-11-02'), oggi)).toBe('da-confermare');
    expect(statoLezione(s, L('4CM', '2026-11-30'), oggi)).toBe('futura');
    s = impostaFirma(s, '4BM', '2026-11-02', true);
    expect(statoLezione(s, L('4BM', '2026-11-02'), oggi)).toBe('firmata');
    expect(firmata(impostaFirma(s, '4BM', '2026-11-02', false), '4BM', '2026-11-02')).toBe(false);
  });
  test('«segna firmate» firma solo le svolte', () => {
    let s = A.impostaEsitoLezione(stato, { ...L('4BM', '2026-11-02'), esito: 'svolta' });
    s = A.impostaEsitoLezione(s, { ...L('5AM', '2026-11-02'), esito: 'classe' });
    s = firmaSvolte(s, [L('4BM', '2026-11-02'), L('5AM', '2026-11-02')]);
    expect(s.firmeRE).toEqual(['4BM|2026-11-02']);
  });
});
