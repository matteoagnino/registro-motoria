// Firme sul registro elettronico: Matteo segna le lezioni che ha firmato, così vede subito dove si è dimenticato
// (lezione svolta ma non firmata) e dove non doveva firmare (lezione non svolta).
import { esitoEffettivo } from './azioni.js';
import { oggiISO } from '../pianificazione/date.js';

const chiave = (classe, data) => `${classe}|${data}`;

export const firmata = (s, classe, data) => (s.firmeRE ?? []).includes(chiave(classe, data));

export function impostaFirma(s, classe, data, valore) {
  const k = chiave(classe, data);
  const resto = (s.firmeRE ?? []).filter((x) => x !== k);
  return { ...s, firmeRE: valore ? [...resto, k] : resto };
}

/** Segna firmate le lezioni svolte dell'elenco (quelle non svolte non si firmano). */
export function firmaSvolte(s, lezioni, oggi = oggiISO()) {
  const nuove = lezioni.filter((l) => esitoEffettivo(s, l.classe, l.data, oggi) === 'svolta').map((l) => chiave(l.classe, l.data));
  return { ...s, firmeRE: [...new Set([...(s.firmeRE ?? []), ...nuove])] };
}

/**
 * Stato di una lezione per il calendario: 'firmata', 'da-firmare' (svolta ma non firmata), 'non-svolta' (con chi),
 * 'futura'. Le lezioni passate senza indicazioni sono svolte.
 */
export function statoLezione(s, l, oggi) {
  const esito = esitoEffettivo(s, l.classe, l.data, oggi);
  if (esito === 'svolta') return firmata(s, l.classe, l.data) ? 'firmata' : 'da-firmare';
  if (esito) return 'non-svolta';
  return 'futura';
}
