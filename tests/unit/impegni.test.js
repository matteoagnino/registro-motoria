import { describe, test, expect } from 'vitest';
import { creaStatoIniziale } from '../../src/dati/seed.js';
import * as A from '../../src/dati/azioni.js';
import { salvaImpegno, eliminaImpegno, impegniNelPeriodo, impegniDaDefinire, luogoImpegno, riepilogoSettimana, esportaICS, testoRiepilogo } from '../../src/impegni/impegni.js';

const stato = creaStatoIniziale();

describe('impegni', () => {
  test('circolare n. 30 caricata: colloqui nei plessi giusti, esclusioni, da definire', () => {
    const colloqui = stato.impegni.filter((i) => /Colloqui/.test(i.titolo)).map((i) => [i.data, i.luogo]);
    expect(colloqui).toEqual([['2026-11-25', 'Manzoni'], ['2026-11-26', 'Boncompagni'], ['2027-04-12', 'Manzoni'], ['2027-04-14', 'Boncompagni']]);
    expect(stato.impegni.some((i) => /classi prime|De Filippo|infanzia|GLO/.test(i.titolo))).toBe(false);
    expect(stato.impegni.filter((i) => /^Open Day/.test(i.titolo)).every((i) => i.facoltativo)).toBe(true);
    expect(impegniDaDefinire(stato).map((i) => i.titolo)).toContain('Scrutini 2° quadrimestre');
    expect(luogoImpegno(stato, stato.impegni.find((i) => i.luogo === 'appartenenza'))).toBe('Manzoni (plesso di appartenenza)');
    const altro = { ...stato, impostazioni: { ...stato.impostazioni, plessoAppartenenza: 'Boncompagni' } };
    expect(luogoImpegno(altro, stato.impegni.find((i) => i.luogo === 'appartenenza'))).toMatch(/^Boncompagni/);
  });

  test('uscita con me: tutte le mie lezioni del giorno non svolte; senza di me: solo la classe che esce', () => {
    // lunedì 14/12: 5AM 8:30, 4BM 10:30, 4CM 14:30
    let s = salvaImpegno(stato, { tipo: 'uscita', titolo: 'Museo', data: '2026-12-14', classi: ['5AM'], conMe: true });
    expect(A.esitoLezione(s, '5AM', '2026-12-14')).toBe('entrambi'); // la classe che accompagno
    for (const c of ['4BM', '4CM']) expect(A.esitoLezione(s, c, '2026-12-14')).toBe('docente');
    expect(s.eventi.find((e) => e.classe === '4BM').motivo).toMatch(/accompagno 5AM/);
    const id = s.impegni.at(-1).id;
    s = salvaImpegno(s, { ...s.impegni.at(-1), conMe: false });
    expect(A.esitoLezione(s, '5AM', '2026-12-14')).toBe('classe');
    expect(A.esitoLezione(s, '4BM', '2026-12-14')).toBeNull();
    s = eliminaImpegno(s, id);
    expect(A.esitoLezione(s, '5AM', '2026-12-14')).toBeNull();
    // una lezione segnata a mano resta com'è
    let m = A.impostaEsitoLezione(stato, { classe: '4BM', data: '2026-12-14', esito: 'classe', motivo: 'Teatro' });
    m = salvaImpegno(m, { tipo: 'uscita', titolo: 'Museo', data: '2026-12-14', classi: ['5AM'], conMe: true });
    expect(m.eventi.find((e) => e.classe === '4BM').motivo).toBe('Teatro');
  });

  test('controlli', () => {
    expect(() => salvaImpegno(stato, { tipo: 'uscita', titolo: 'Gita', classi: [] })).toThrow('almeno una classe');
    expect(() => salvaImpegno(stato, { tipo: 'altro', titolo: ' ' })).toThrow('Scrivi');
    expect(() => salvaImpegno(stato, { tipo: 'altro', titolo: 'X', data: '2026-12-01', inizio: '10:00', fine: '09:00' })).toThrow('prima dell');
  });

  test('riepilogo della settimana e calendario .ics con due avvisi', () => {
    const s = salvaImpegno(stato, { tipo: 'sostituzione', titolo: 'Sostituzione 2B', data: '2027-01-19', inizio: '10:30', fine: '12:30' });
    const r = riepilogoSettimana(s, '2027-01-18');
    expect(r.giochi).toBe('Super Gym School · 1ª rilevazione');
    expect(r.giorni[1].impegni.map((i) => i.titolo)).toEqual(['Sostituzione 2B']);
    expect(testoRiepilogo(s, r)).toContain('10:30–12:30 Sostituzione 2B');
    const ics = esportaICS(s, new Date('2026-12-01T10:00:00Z'));
    expect(ics).toContain('SUMMARY:Collegio docenti unitario');
    expect(ics).toContain('DTSTART:20261203T170000');
    expect(ics).toContain('TRIGGER:-PT60M');
    // giorno prima alle 18: per un impegno alle 17:00 sono 23 ore prima
    expect(ics).toContain('TRIGGER:-PT1380M');
    expect(impegniNelPeriodo(s, '2026-12-01', '2026-12-31').map((i) => i.data)).toEqual(['2026-12-03', '2026-12-11', '2026-12-14']);
  });
});

describe('assenze e orari', () => {
  test('mia assenza su più giorni: tutte le mie lezioni non svolte', () => {
    const s = salvaImpegno(stato, { tipo: 'assenza', titolo: 'Assenza', data: '2026-11-17', al: '2026-11-20' });
    const saltate = s.eventi.filter((e) => e.impegnoId).map((e) => `${e.classe} ${e.data}`);
    expect(saltate).toHaveLength(8);
    expect(saltate).toContain('5BB 2026-11-20');
    expect(s.eventi.every((e) => !e.impegnoId || e.chi === 'docente')).toBe(true);
    expect(impegniNelPeriodo(s, '2026-11-19').map((i) => i.titolo)).toContain('Assenza');
  });
  test('uscita con orario: salta solo la lezione coperta tutta; la lezione fatta in parte resta svolta', () => {
    const s = salvaImpegno(stato, { tipo: 'uscita', titolo: 'Uscita', data: '2026-11-23', inizio: '09:30', fine: '12:30', classi: ['4BM'], conMe: true });
    expect(A.esitoLezione(s, '4BM', '2026-11-23')).toBe('entrambi');
    expect(A.esitoLezione(s, '5AM', '2026-11-23')).toBeNull(); // 08:30–10:30: un'ora fatta
    expect(A.esitoLezione(s, '4CM', '2026-11-23')).toBeNull();
    expect(() => salvaImpegno(stato, { tipo: 'assenza', titolo: 'X', data: '2026-11-20', al: '2026-11-17' })).toThrow('prima di quello iniziale');
  });
});
