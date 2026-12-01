// Piano delle prove: tabella classi × settimane. In una cella si scelgono gli obiettivi della lezione di quella classe
// in quella settimana: la prova si crea da sola (codice progressivo, descrizione dagli obiettivi) oppure la cella si
// unisce a una prova già presente quella settimana in altre classi. La tabella comanda le date delle prove.
import { piano, sottoObiettivo, lezioniNelPeriodo } from './selettori.js';
import { prossimoIdGiornata, salvaGiornata } from './azioni.js';
import { quadrimestreDiData, obiettiviProva } from '../pianificazione/planner.js';
import { lunediDi, aggiungiGiorni } from '../pianificazione/date.js';

export const MAX_OBIETTIVI = 4;

/** Lunedì delle settimane dell'anno scolastico, con l'indicazione di quelle del tutto chiuse. */
export function settimaneAnno(stato) {
  const out = [];
  // dal 1° settembre (anche se le lezioni cominciano dopo), fino alla fine delle lezioni
  for (let d = lunediDi(`${stato.anno.inizio.slice(0, 4)}-09-01`); d <= stato.anno.fine; d = aggiungiGiorni(d, 7)) {
    const ven = aggiungiGiorni(d, 4);
    const chiusa = [0, 1, 2, 3, 4].every((i) => stato.anno.chiusure.some((c) => aggiungiGiorni(d, i) >= c.dal && aggiungiGiorni(d, i) <= c.al));
    out.push({ lunedi: d, venerdi: ven, chiusa });
  }
  return out;
}

/** Lezione della classe in quella settimana (la prima; anche se segnata non svolta). */
export function lezioneDellaSettimana(stato, classe, lunedi) {
  return lezioniNelPeriodo(stato, lunedi, aggiungiGiorni(lunedi, 4), { conSaltate: true }).find((l) => l.classe === classe) ?? null;
}

/** Prova della classe in quella settimana (data calcolata dal piano), con i suoi obiettivi per la classe. */
export function provaInCella(stato, classe, lunedi) {
  const cl = stato.classi.find((c) => c.codice === classe);
  const p = piano(stato)[classe];
  const ven = aggiungiGiorni(lunedi, 4);
  const g = stato.giornate.find((x) => {
    const d = p?.giornate[x.id]?.data;
    return d && d >= lunedi && d <= ven;
  });
  return g ? { giornata: g, data: p.giornate[g.id].data, stato: p.giornate[g.id].stato, codici: obiettiviProva(g, cl) } : null;
}

/** Prove già presenti in quella settimana in qualunque classe (per unire la cella a una di esse). */
export function proveDellaSettimana(stato, lunedi) {
  const ids = new Set();
  for (const c of stato.classi) {
    const x = provaInCella(stato, c.codice, lunedi);
    if (x) ids.add(x.giornata.id);
  }
  return stato.giornate.filter((g) => ids.has(g.id));
}

/** Descrizione generata dagli obiettivi: «Valutazione 3.1 Partecipare e collaborare». */
export function descrizioneDaObiettivi(stato, livello, codici) {
  const parti = codici.map((c) => {
    const so = sottoObiettivo(stato, livello, c);
    return so ? `${c} ${so.etichetta}` : c;
  });
  return `Valutazione ${parti.join(' · ')}`;
}

function validaCodici(stato, livello, codici) {
  if (codici.length > MAX_OBIETTIVI) throw new Error(`Al massimo ${MAX_OBIETTIVI} obiettivi per lezione.`);
  if (new Set(codici).size !== codici.length) throw new Error('Lo stesso obiettivo compare due volte.');
  for (const c of codici) if (!sottoObiettivo(stato, livello, c)) throw new Error(`L'obiettivo ${c} non esiste per le classi ${livello}ª.`);
}

/**
 * Imposta la cella (classe × settimana).
 * - `sottoObiettivi` vuoto: la classe esce dalla prova di quella settimana (vietato se ha già voti: va annullata).
 * - `giornataId`: unisce la cella a quella prova (obiettivi della classe = quelli scelti).
 * - altrimenti, se la cella è vuota, crea una prova nuova con codice progressivo e descrizione dagli obiettivi.
 */
export function assegnaCella(stato, { classe, lunedi, sottoObiettivi, giornataId = null }) {
  const cl = stato.classi.find((c) => c.codice === classe);
  if (!cl) throw new Error('Classe inesistente.');
  const livello = String(cl.livello);
  const codici = [...sottoObiettivi];
  validaCodici(stato, livello, codici);
  const lezione = lezioneDellaSettimana(stato, classe, lunedi);
  if (!lezione) throw new Error(`${classe} non ha lezione in questa settimana.`);
  const attuale = provaInCella(stato, classe, lunedi);
  const conVoti = (id) => stato.registrazioni.some((r) => r.giornataId === id && r.classe === classe
    && (r.stato || (r.livelli ?? []).some((l) => l != null) || r.votoDiretto != null));

  const conPerClasse = (s, id, fn) => ({
    ...s,
    giornate: s.giornate.map((g) => {
      if (g.id !== id) return g;
      const perClasse = { ...(g.perClasse ?? {}) };
      const nuovo = fn({ ...(perClasse[classe] ?? {}) }, g);
      if (nuovo && Object.keys(nuovo).length) perClasse[classe] = nuovo; else delete perClasse[classe];
      return { ...g, perClasse };
    })
  });
  const obiettiviPer = (g) => (JSON.stringify(codici) === JSON.stringify(g.sottoObiettivi?.[livello] ?? []) ? undefined : codici);

  // svuotare la cella
  if (!codici.length) {
    if (!attuale) return stato;
    if (conVoti(attuale.giornata.id)) throw new Error(`${classe} ha già voti in ${attuale.giornata.id}: per toglierla usa «Annulla» in Prove in itinere.`);
    return conPerClasse(stato, attuale.giornata.id, () => null);
  }
  // la cella ha già una prova: cambiano gli obiettivi (o la prova, se si sceglie di unirla a un'altra)
  if (attuale && (!giornataId || giornataId === attuale.giornata.id)) {
    return conPerClasse(stato, attuale.giornata.id, (x, g) => {
      const so = obiettiviPer(g);
      const { sottoObiettivi: _s, annullata: _a, ...resto } = x;
      return { ...resto, data: x.data ?? lezione.data, ...(so ? { sottoObiettivi: so } : {}) };
    });
  }
  let s = stato;
  if (attuale) {
    if (conVoti(attuale.giornata.id)) throw new Error(`${classe} ha già voti in ${attuale.giornata.id}: non si può sostituire.`);
    s = conPerClasse(s, attuale.giornata.id, () => null);
  }
  if (giornataId) {
    return conPerClasse(s, giornataId, (x, g) => {
      const so = obiettiviPer(g);
      return { data: lezione.data, ...(so ? { sottoObiettivi: so } : {}) };
    });
  }
  const q = quadrimestreDiData(lezione.data, stato.anno) ?? 'Q1';
  const id = prossimoIdGiornata(s, q);
  const altroLivello = livello === '4' ? '5' : '4';
  const nuova = {
    id, descrizione: descrizioneDaObiettivi(stato, livello, codici), tipoProva: 'pratico', strumento: '',
    sottoObiettivi: { [livello]: codici, [altroLivello]: codici.filter((c) => sottoObiettivo(stato, altroLivello, c)) },
    ancora: {}, perClasse: { [classe]: { data: lezione.data } }
  };
  return salvaGiornata(s, nuova);
}
