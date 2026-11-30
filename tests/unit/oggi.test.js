import { describe, test, expect } from 'vitest';
import { creaStatoIniziale } from '../../src/dati/seed.js';
import { fasceDelGiorno, lezioneInUso, adessoLocale } from '../../src/dati/oggi.js';

const stato = creaStatoIniziale();

describe('Oggi: fasce orarie', () => {
  test('la pausa pranzo 12:30–14:30 c\'è sempre, al suo posto tra le fasce', () => {
    const f = fasceDelGiorno(stato);
    expect(f.map((x) => x.chiave)).toEqual(['08:30–10:30', '10:30–12:30', '12:30–14:30', '14:30–16:30']);
    expect(f.find((x) => x.pausa).chiave).toBe('12:30–14:30');
  });

  test('la pausa pranzo si può cambiare dalle impostazioni', () => {
    const s = { ...stato, impostazioni: { ...stato.impostazioni, pausaPranzo: { inizio: '12:45', fine: '14:15' } } };
    expect(fasceDelGiorno(s).find((x) => x.pausa).chiave).toBe('12:45–14:15');
  });
});

describe('Oggi: classe in uso', () => {
  test('durante una lezione: la classe in lezione', () => {
    expect(lezioneInUso(stato, { data: '2026-11-02', ora: '09:15' })).toMatchObject({ classe: '5AM', inCorso: true });
    expect(lezioneInUso(stato, { data: '2026-11-02', ora: '10:30' })).toMatchObject({ classe: '4BM', inCorso: true });
  });

  test('prima delle lezioni o in pausa pranzo: la lezione successiva', () => {
    expect(lezioneInUso(stato, { data: '2026-11-02', ora: '07:50' })).toMatchObject({ classe: '5AM', inCorso: false });
    expect(lezioneInUso(stato, { data: '2026-11-02', ora: '13:10' })).toMatchObject({ classe: '4CM', inCorso: false });
  });

  test('dopo l\'ultima lezione o nel fine settimana: la prima del prossimo giorno di scuola', () => {
    expect(lezioneInUso(stato, { data: '2026-11-02', ora: '17:00' })).toMatchObject({ classe: '4AB', data: '2026-11-03' });
    expect(lezioneInUso(stato, { data: '2026-11-07', ora: '10:00' })).toMatchObject({ data: '2026-11-09', inCorso: false });
  });

  test('dopo la fine dell\'anno: nessuna classe', () => {
    expect(lezioneInUso(stato, { data: stato.anno.fine, ora: '23:00' })).toBeNull();
  });

  test('adessoLocale: data e ora del dispositivo', () => {
    expect(adessoLocale(new Date(2026, 10, 2, 9, 5))).toEqual({ data: '2026-11-02', ora: '09:05' });
  });
});
