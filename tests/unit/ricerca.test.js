import { describe, test, expect } from 'vitest';
import { creaStatoIniziale } from '../../src/dati/seed.js';
import * as A from '../../src/dati/azioni.js';
import { vociRicerca, cerca } from '../../src/ui/ricerca.js';

let stato = creaStatoIniziale();
stato = A.aggiungiAlunno(stato, { classe: '5AM', cognomeNome: 'Alunno Prova Zeta' });

describe('ricerca rapida', () => {
  const voci = vociRicerca(stato);
  test('trova classi, alunni (senza accenti, più parole), prove, attività e azioni', () => {
    expect(cerca(voci, '5am')[0]).toMatchObject({ gruppo: 'Classe', testo: 'Classe 5AM' });
    expect(cerca(voci, 'prova zeta')[0]).toMatchObject({ gruppo: 'Alunno', extra: '5AM n. 1' });
    expect(cerca(voci, 'Q1-G03')[0]).toMatchObject({ gruppo: 'Prova' });
    expect(cerca(voci, 'super gym').some((v) => v.gruppo === 'Attivita' || v.gruppo === 'Attività')).toBe(true);
    expect(cerca(voci, 'attivita').some((v) => v.testo === 'Attività e giochi')).toBe(true);
    expect(cerca(voci, 'giudizi argo')[0]).toMatchObject({ gruppo: 'Vai a', href: '#/gestionale/argo?modo=fine' });
  });
  test('senza testo: le azioni principali; nessun risultato per testo assurdo', () => {
    expect(cerca(voci, '').every((v) => v.gruppo === 'Vai a')).toBe(true);
    expect(cerca(voci, 'xyzxyz')).toEqual([]);
  });
});
