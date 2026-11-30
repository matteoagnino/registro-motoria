// @vitest-environment jsdom
import { describe, test, expect, beforeEach } from 'vitest';
import { classeScelta, classeRicordata } from '../../src/ui/viste/comuni.js';

const stato = { classi: [
  { codice: '4AM', livello: 4, plesso: 'Manzoni' },
  { codice: '5BM', livello: 5, plesso: 'Manzoni' },
  { codice: '4CB', livello: 4, plesso: 'Boncompagni' }
] };

describe('classe ricordata tra le pagine', () => {
  beforeEach(() => localStorage.clear());

  test('senza scelta precedente: la classe nell\'indirizzo o, se manca, la prima', () => {
    expect(classeRicordata()).toBeNull();
    expect(classeScelta(stato, { classe: '4CB' }).codice).toBe('4CB');
  });

  test('la classe scelta in una pagina resta scelta nelle altre', () => {
    classeScelta(stato, { classe: '5BM' });
    expect(classeRicordata()).toBe('5BM');
    expect(classeScelta(stato, {}).codice).toBe('5BM');
  });

  test('l\'indirizzo vince sulla classe ricordata e la sostituisce', () => {
    classeScelta(stato, { classe: '5BM' });
    expect(classeScelta(stato, { classe: '4AM' }).codice).toBe('4AM');
    expect(classeScelta(stato, {}).codice).toBe('4AM');
  });

  test('classe ricordata non più esistente (o codice sbagliato): si torna alla prima, senza errori', () => {
    localStorage.setItem('rm-classe', '9ZZ');
    const prima = classeScelta(stato, {}).codice;
    expect(stato.classi.map((c) => c.codice)).toContain(prima);
    expect(classeScelta(stato, { classe: 'XXX' }).codice).toBe(prima);
  });
});
