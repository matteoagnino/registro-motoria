import { describe, test, expect } from 'vitest';
import { creaStatoIniziale } from '../../src/dati/seed.js';
import { salvaAttivita, nuovaAttivita, collegaAttivita } from '../../src/attivita/attivita.js';
import { salvaAttrezzo } from '../../src/materiale/materiale.js';
import { proponiLezione, salvaModello, nuovoModello, usaModello, modelloDellaLezione, usiDelModello, eliminaModello } from '../../src/lezioni/lezioni.js';

const att = (id, nome, tipo, tag, attrezzi = []) => ({ ...nuovaAttivita({ nome, tipo }, id), tag, attrezzi });
let s = { ...creaStatoIniziale(), attivita: [] };
for (const a of [
  att('e1', 'Equilibrio sulla trave', 'esercizio', ['equilibrio']),
  att('e2', 'Statue in equilibrio', 'gioco', ['equilibrio', 'riscaldamento']),
  att('c1', 'Percorso coordinativo', 'percorso', ['coordinazione']),
  att('c2', 'Scaletta di coordinazione', 'esercizio', ['coordinazione', 'equilibrio']),
  att('q1', 'Palla prigioniera', 'gioco', ['giochi di squadra']),
  att('q2', 'Palla rilanciata', 'gioco', ['giochi di squadra']),
  att('x1', 'Slalom con 30 coni', 'percorso', ['equilibrio'], [{ nome: 'Coni', quantita: 30 }])
]) s = salvaAttivita(s, a);
s = salvaAttrezzo(s, { plesso: 'Manzoni', nome: 'Coni', categoria: 'Coni e delimitatori', quantita: 40 });

describe('lezioni a 4 momenti', () => {
  test('proposta: 3 attività con i tag scelti, fattibili in tutti e due i plessi, più il gioco a squadre finale', () => {
    const p = proponiLezione(s, { tag: ['equilibrio'] });
    expect(p).toHaveLength(4);
    expect(p.slice(0, 3)).toEqual(expect.arrayContaining(['e1', 'e2', 'c2']));
    expect(p).not.toContain('x1'); // al Boncompagni non ci sono coni
    expect(['q1', 'q2']).toContain(p[3]);
    expect(new Set(p).size).toBe(4);
  });

  test('prima quelle usate meno di recente; i momenti scelti a mano restano', () => {
    const usata = collegaAttivita(s, { classe: '4AM', data: '2026-11-30', attivitaIds: ['q1'] }).s;
    expect(proponiLezione(usata, { tag: ['equilibrio'] })[3]).toBe('q2');
    expect(proponiLezione(s, { tag: ['equilibrio'], tieni: ['c1', null, null, null] })[0]).toBe('c1');
  });

  test('modello salvato, usato nella settimana per più classi, registro dell\'uso', () => {
    const m = { ...nuovoModello('Equilibrio 1'), tag: ['equilibrio'], momenti: proponiLezione(s, { tag: ['equilibrio'] }) };
    let t = salvaModello(s, m);
    t = usaModello(t, [{ classe: '4AM', data: '2026-12-07' }, { classe: '4AB', data: '2026-12-01' }], m.id);
    expect(modelloDellaLezione(t, '4AB', '2026-12-01').nome).toBe('Equilibrio 1');
    expect(usiDelModello(t, m.id).map((x) => x.classe)).toEqual(['4AM', '4AB']);
    t = usaModello(t, [{ classe: '4AM', data: '2026-12-07' }], null);
    expect(modelloDellaLezione(t, '4AM', '2026-12-07')).toBeNull();
    expect(eliminaModello(t, m.id).lezioniModelli).toEqual([]);
  });

  test('controlli: nome, 4 momenti, attività esistenti', () => {
    expect(() => salvaModello(s, nuovoModello(' '))).toThrow('nome');
    expect(() => salvaModello(s, { ...nuovoModello('A'), momenti: ['e1'] })).toThrow('4 momenti');
    expect(() => salvaModello(s, { ...nuovoModello('A'), momenti: ['zz', null, null, null] })).toThrow('non è più');
  });
});
