// Firme sul registro elettronico: Matteo segna le lezioni che ha firmato, così vede subito dove si è dimenticato
// (lezione svolta ma non firmata) e dove non doveva firmare (lezione non svolta).
import { esitoEffettivo } from './azioni.js';
import { oggiISO, aggiungiGiorni } from '../pianificazione/date.js';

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

// ---------- Uscite didattiche: si firmano sul RE le ore passate fuori, sulla classe accompagnata ----------
// Nei giorni di mia assenza (malattia, conferenze…) non si firma nulla; nelle uscite con me le lezioni delle altre
// classi restano non svolte, ma sulla classe che accompagno si firmano le ore dell'uscita.

const chiaveUscita = (impId, classe, data) => `U|${impId}|${classe}|${data}`;

export const firmataUscita = (s, f) => (s.firmeRE ?? []).includes(chiaveUscita(f.impegnoId, f.classe, f.data));

export function impostaFirmaUscita(s, f, valore) {
  const k = chiaveUscita(f.impegnoId, f.classe, f.data);
  const resto = (s.firmeRE ?? []).filter((x) => x !== k);
  return { ...s, firmeRE: valore ? [...resto, k] : resto };
}

/**
 * Firme delle uscite con me tra `dal` e `al`: una per giorno feriale e per classe accompagnata, con l'orario
 * dell'uscita. `stato`: 'firmata', 'da-firmare' (giorno passato o oggi) o 'futura'.
 */
export function firmeUscite(s, dal, al, oggi = oggiISO()) {
  const out = [];
  for (const imp of (s.impegni ?? []).filter((x) => x.tipo === 'uscita' && x.conMe && x.data && x.classi?.length)) {
    const fino = imp.al || imp.data;
    for (let d = imp.data > dal ? imp.data : dal; d <= fino && d <= al; d = aggiungiGiorni(d, 1)) {
      const dow = new Date(`${d}T12:00:00`).getDay();
      if (dow === 0 || dow === 6) continue;
      for (const classe of imp.classi) {
        const f = { impegnoId: imp.id, titolo: imp.titolo, classe, data: d, inizio: imp.inizio || '', fine: imp.fine || '' };
        f.stato = d > oggi ? 'futura' : firmataUscita(s, f) ? 'firmata' : 'da-firmare';
        out.push(f);
      }
    }
  }
  return out.sort((a, b) => a.data.localeCompare(b.data) || a.classe.localeCompare(b.classe));
}

/** Segna firmate le uscite dell'elenco già passate. */
export function firmaUscite(s, firme, oggi = oggiISO()) {
  const nuove = firme.filter((f) => f.data <= oggi).map((f) => chiaveUscita(f.impegnoId, f.classe, f.data));
  return { ...s, firmeRE: [...new Set([...(s.firmeRE ?? []), ...nuove])] };
}
