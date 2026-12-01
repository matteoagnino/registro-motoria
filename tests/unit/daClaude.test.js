import { describe, test, expect } from 'vitest';
import { creaStatoIniziale } from '../../src/dati/seed.js';
import { leggiFileClaude, applicaFileClaude, descriviFileClaude } from '../../src/formativo/daClaude.js';
import { checkContent } from '../../scripts/privacy-check.mjs';

const scheda = (id, nome, tag) => ({ id, nome, tipo: 'gioco', tag, attrezzi: [], scheda: {}, disegno: { larghezza: 10, altezza: 6, elementi: [] } });
const file = {
  formato: 'registro-motoria-claude', versione: 1,
  schede: [scheda('a-1', 'Uno', ['equilibrio']), scheda('a-2', 'Due', ['equilibrio']), scheda('a-3', 'Tre', ['equilibrio']), scheda('q-1', 'Squadre', ['giochi di squadra'])],
  lezioni: [{ id: 'l-1', nome: 'Equilibrio 1', momenti: ['a-1', 'a-2', 'a-3', 'q-1'] }],
  impegni: [{ id: 'i-1', tipo: 'altro', titolo: 'Corso di aggiornamento', data: '2027-01-20', inizio: '17:00', fine: '19:00' }]
};

describe('file preparati da Claude', () => {
  test('schede, lezioni e impegni importati insieme', () => {
    const c = leggiFileClaude(JSON.stringify(file));
    expect(descriviFileClaude(c)).toBe('4 schede, 1 lezioni, 1 impegni');
    const s = applicaFileClaude(creaStatoIniziale(), c);
    expect(s.lezioniModelli[0].momenti).toEqual(['a-1', 'a-2', 'a-3', 'q-1']);
    expect(s.impegni.some((i) => i.titolo === 'Corso di aggiornamento')).toBe(true);
  });
  test('vecchio formato con le sole schede; errori chiari, nulla a metà', () => {
    expect(leggiFileClaude(JSON.stringify({ formato: 'registro-motoria-attivita', attivita: [scheda('x', 'X', ['a'])] })).schede).toHaveLength(1);
    expect(() => leggiFileClaude('{"formato":"altro"}')).toThrow('non è un file di Claude');
    const rotto = { ...file, lezioni: [{ id: 'l-2', nome: 'Rotta', momenti: ['nessuna', null, null, null] }] };
    expect(() => applicaFileClaude(creaStatoIniziale(), leggiFileClaude(JSON.stringify(rotto)))).toThrow('Lezione «Rotta»');
  });
  test('privacy-check: claude.ai ammesso solo nella pagina Progettazione con Claude', () => {
    expect(checkContent('src/ui/viste/claude.js', "const x = 'https://claude.ai/';")).toEqual([]);
    expect(checkContent('src/ui/viste/oggi.js', "const x = 'https://claude.ai/';")).toHaveLength(1);
  });
});
