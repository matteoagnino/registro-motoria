import { describe, test, expect } from 'vitest';
import { creaStatoIniziale } from '../../src/dati/seed.js';
import * as A from '../../src/dati/azioni.js';
import { firmata, impostaFirma, firmaSvolte, statoLezione } from '../../src/dati/firme.js';

const stato = creaStatoIniziale();
const L = (classe, data) => ({ classe, data });

describe('firme sul registro elettronico', () => {
  test('svolta non firmata → da firmare; firmata; non svolta; passata senza indicazioni = svolta; futura', () => {
    let s = A.impostaEsitoLezione(stato, { ...L('4BM', '2026-11-02'), esito: 'svolta' });
    s = A.impostaEsitoLezione(s, { ...L('5AM', '2026-11-02'), esito: 'docente' });
    const oggi = '2026-11-10';
    expect(statoLezione(s, L('4BM', '2026-11-02'), oggi)).toBe('da-firmare');
    expect(statoLezione(s, L('5AM', '2026-11-02'), oggi)).toBe('non-svolta');
    expect(statoLezione(s, L('4CM', '2026-11-02'), oggi)).toBe('da-firmare'); // svolta di default
    expect(statoLezione(s, L('4CM', '2026-11-30'), oggi)).toBe('futura');
    s = impostaFirma(s, '4BM', '2026-11-02', true);
    expect(statoLezione(s, L('4BM', '2026-11-02'), oggi)).toBe('firmata');
    expect(firmata(impostaFirma(s, '4BM', '2026-11-02', false), '4BM', '2026-11-02')).toBe(false);
  });
  test('«segna firmate» firma solo le svolte (anche quelle svolte di default)', () => {
    let s = A.impostaEsitoLezione(stato, { ...L('5AM', '2026-11-02'), esito: 'classe' });
    s = firmaSvolte(s, [L('4BM', '2026-11-02'), L('5AM', '2026-11-02'), L('4CM', '2027-05-03')], '2026-11-10');
    expect(s.firmeRE).toEqual(['4BM|2026-11-02']);
  });
});

describe('firme delle uscite didattiche', () => {
  test('uscita con me: firma sulla classe accompagnata per ogni giorno feriale; mia assenza: nessuna firma', async () => {
    const { salvaImpegno } = await import('../../src/impegni/impegni.js');
    const { firmeUscite, impostaFirmaUscita, firmaUscite } = await import('../../src/dati/firme.js');
    let s = salvaImpegno(stato, { id: 'u1', tipo: 'uscita', titolo: 'Uscita di prova', data: '2026-10-29', inizio: '08:30', fine: '16:30', classi: ['5AB'], conMe: true });
    s = salvaImpegno(s, { id: 'a1', tipo: 'assenza', titolo: 'Assenza', data: '2026-11-17', al: '2026-11-20' });
    s = salvaImpegno(s, { id: 'u2', tipo: 'uscita', titolo: 'Senza di me', data: '2026-11-03', classi: ['4AM'], conMe: false });
    const oggi = '2026-12-01';
    let f = firmeUscite(s, '2026-09-01', '2027-06-30', oggi);
    expect(f.map((x) => [x.classe, x.data, x.stato, x.inizio])).toEqual([['5AB', '2026-10-29', 'da-firmare', '08:30']]);
    s = impostaFirmaUscita(s, f[0], true);
    expect(firmeUscite(s, '2026-10-29', '2026-10-29', oggi)[0].stato).toBe('firmata');
    expect(firmeUscite(s, '2026-10-29', '2026-10-29', '2026-10-01')[0].stato).toBe('futura');
    s = impostaFirmaUscita(s, f[0], false);
    f = firmeUscite(s, '2026-10-01', '2026-10-31', oggi);
    expect(firmaUscite(s, f, oggi).firmeRE).toEqual(['U|u1|5AB|2026-10-29']);
    // le lezioni dei giorni di assenza restano non svolte e non si firmano
    expect(statoLezione(s, L('5BB', '2026-11-20'), oggi)).toBe('non-svolta');
  });
});
