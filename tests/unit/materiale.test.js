import { describe, test, expect } from 'vitest';
import { creaStatoIniziale } from '../../src/dati/seed.js';
import { migra } from '../../src/dati/schema.js';
import { salvaAttrezzo, eliminaAttrezzo, copiaElenco, materialeDi, mancanze, fattibile, nomiAttrezzi, pulisciAttrezzi } from '../../src/materiale/materiale.js';
import { salvaAttivita, nuovaAttivita } from '../../src/attivita/attivita.js';

let s = creaStatoIniziale();
s = salvaAttrezzo(s, { plesso: 'Manzoni', nome: 'Coni', categoria: 'Coni e delimitatori', quantita: 20 });
s = salvaAttrezzo(s, { plesso: 'Manzoni', nome: 'Palloni da minivolley', categoria: 'Palloni', quantita: 12 });
s = salvaAttrezzo(s, { plesso: 'Boncompagni', nome: 'coni', categoria: 'Coni e delimitatori', quantita: 6 });

describe('materiale per plesso', () => {
  test('elenco per plesso, nomi senza doppioni nello stesso plesso', () => {
    expect(materialeDi(s, 'Manzoni').map((m) => m.nome)).toEqual(['Palloni da minivolley', 'Coni']);
    expect(() => salvaAttrezzo(s, { plesso: 'Manzoni', nome: ' coni ', categoria: 'Altro', quantita: 1 })).toThrow('c\'è già al Manzoni');
    expect(() => salvaAttrezzo(s, { plesso: 'Manzoni', nome: 'X', categoria: 'Altro', quantita: -1 })).toThrow('Quantità');
    expect(nomiAttrezzi(s)).toEqual(['Coni', 'Palloni da minivolley']);
  });

  test('attività fattibile in un plesso, in tutti e due, o con gli attrezzi che mancano', () => {
    const att = { attrezzi: pulisciAttrezzi([{ nome: 'Coni', quantita: 10 }, { nome: 'coni', quantita: 2 }, { nome: '', quantita: 3 }]) };
    expect(att.attrezzi).toEqual([{ nome: 'Coni', quantita: 12 }]);
    expect(fattibile(s, att, 'Manzoni')).toBe(true);
    expect(mancanze(s, att, 'Boncompagni')).toEqual([{ nome: 'Coni', serve: 12, ci: 6 }]);
    expect(fattibile(s, att, 'entrambi')).toBe(false);
    expect(fattibile(s, { attrezzi: [] }, 'entrambi')).toBe(true);
  });

  test('copia dell\'elenco nell\'altro plesso (quantità da contare), eliminazione', () => {
    const c = copiaElenco(s, 'Manzoni', 'Boncompagni');
    expect(materialeDi(c, 'Boncompagni').map((m) => [m.nome, m.quantita])).toEqual([['Palloni da minivolley', 0], ['coni', 6]]);
    expect(materialeDi(eliminaAttrezzo(s, materialeDi(s, 'Manzoni')[0].id), 'Manzoni')).toHaveLength(1);
  });

  test('l\'attività salva gli attrezzi puliti; migrazione 8 → 9', () => {
    const a = salvaAttivita(s, { ...nuovaAttivita({ nome: 'Percorso coni' }, 'p1'), attrezzi: [{ nome: 'Coni', quantita: '8' }] });
    expect(a.attivita.find((x) => x.id === 'p1').attrezzi).toEqual([{ nome: 'Coni', quantita: 8 }]);
    const { materiale: _m, ...senza } = creaStatoIniziale();
    expect(migra({ ...senza, schemaVersion: 8 }).materiale).toEqual([]);
  });
});
