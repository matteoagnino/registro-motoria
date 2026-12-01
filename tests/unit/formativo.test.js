import { describe, test, expect } from 'vitest';
import { cercaDocumenti, brano, leggiFileSchede } from '../../src/formativo/formativo.js';

const docs = [
  { id: '1', titolo: 'Regolamento FIPAV', nome: 'fipav.pdf', tag: ['pallavolo'], note: '', testo: 'Lo Spikeball si gioca in gruppi da 3-5 alunni.' },
  { id: '2', titolo: 'Guida giochi', nome: 'guida.pdf', tag: ['giochi di squadra'], note: 'Per le quarte', testo: 'Palla prigioniera: due squadre.' }
];

describe('materiale formativo', () => {
  test('ricerca in titolo, tag, note e testo (senza accenti, tutte le parole)', () => {
    expect(cercaDocumenti(docs, 'spikeball gruppi').map((d) => d.id)).toEqual(['1']);
    expect(cercaDocumenti(docs, 'quarte').map((d) => d.id)).toEqual(['2']);
    expect(cercaDocumenti(docs, '').length).toBe(2);
    expect(cercaDocumenti(docs, 'calcio')).toEqual([]);
  });
  test('brano attorno alla parola cercata', () => {
    expect(brano(docs[1].testo, 'prigioniera')).toContain('Palla prigioniera');
    expect(brano(docs[1].testo, 'calcio')).toBe('');
  });
  test('file di schede: formato controllato', () => {
    expect(leggiFileSchede(JSON.stringify({ formato: 'registro-motoria-attivita', attivita: [{ id: 'a' }] }))).toHaveLength(1);
    expect(() => leggiFileSchede('{}')).toThrow('non è un file di schede');
    expect(() => leggiFileSchede('x')).toThrow('non è leggibile');
  });
});
