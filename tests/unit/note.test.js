import { describe, test, expect } from 'vitest';
import { creaStatoIniziale } from '../../src/dati/seed.js';
import { salvaNota, notaLezione, elencoNote } from '../../src/dati/note.js';
import { campoVuoto, importaPacchetto, campoNota, esportaVoti } from '../../src/dati/campo.js';
import { creaPacchetto, leggiPacchetto, leggiFileVoti, importaAutomatico } from '../../src/dati/scambio.js';

const stato = creaStatoIniziale();

describe('note della lezione', () => {
  test('salvataggio, modifica, cancellazione (resta come record vuoto per la sincronizzazione), ricerca', () => {
    let { s } = salvaNota(stato, { classe: '4AM', data: '2026-11-30', testo: '  Ottimo lavoro sui lanci ' });
    expect(notaLezione(s, '4AM', '2026-11-30')).toBe('Ottimo lavoro sui lanci');
    ({ s } = salvaNota(s, { classe: '5BB', data: '2026-12-04', testo: 'Riprendere le regole' }));
    expect(elencoNote(s).map((n) => n.classe)).toEqual(['5BB', '4AM']);
    expect(elencoNote(s, { classe: '4AM' })).toHaveLength(1);
    expect(elencoNote(s, { cerca: 'regole' }).map((n) => n.classe)).toEqual(['5BB']);
    ({ s } = salvaNota(s, { classe: '4AM', data: '2026-11-30', testo: '' }));
    expect(notaLezione(s, '4AM', '2026-11-30')).toBe('');
    expect(s.noteLezioni).toHaveLength(2);
    expect(salvaNota(stato, { classe: '4AM', data: '2026-11-30', testo: '' }).cambiata).toBeNull();
  });

  test('scritta sull\'iPad arriva al Mac e torna nel pacchetto', () => {
    let campo = importaPacchetto(campoVuoto('ipad'), leggiPacchetto(JSON.stringify(creaPacchetto(stato, ['4AM']))));
    campo = campoNota(campo, { classe: '4AM', data: '2026-11-30', testo: 'Palestra rumorosa' });
    const mac = importaAutomatico(stato, leggiFileVoti(JSON.stringify(esportaVoti(campo).file))).stato;
    expect(notaLezione(mac, '4AM', '2026-11-30')).toBe('Palestra rumorosa');
    const nuovo = importaPacchetto(campoVuoto('ipad2'), leggiPacchetto(JSON.stringify(creaPacchetto(mac, ['4AM']))));
    expect(notaLezione(nuovo, '4AM', '2026-11-30')).toBe('Palestra rumorosa');
  });
});
