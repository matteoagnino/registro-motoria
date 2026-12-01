// Migrazione 9 → 10 (richieste di Matteo del 2026-12-01, seconda parte): note della lezione, firme sul registro
// elettronico, impegni (attività funzionali dalla circolare n. 30, uscite, sostituzioni), plesso di appartenenza.
import { IMPEGNI_CIRCOLARE_30 } from './impegniCircolare.js';

const lista = (s, k) => (Array.isArray(s[k]) ? s[k] : []);

export function migra_9_to_10(s) {
  const impegni = lista(s, 'impegni');
  return {
    ...s,
    schemaVersion: 10,
    noteLezioni: lista(s, 'noteLezioni'),
    firmeRE: lista(s, 'firmeRE'),
    impegni: impegni.length || s.anno?.id !== '2026/27' ? impegni : IMPEGNI_CIRCOLARE_30.map((x) => ({ ...x })),
    impostazioni: { plessoAppartenenza: 'Manzoni', ...s.impostazioni }
  };
}
