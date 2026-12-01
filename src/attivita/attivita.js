// Archivio delle attività (percorsi, circuiti, giochi, esercizi): scheda tecnica e disegno.
import { nuovoId } from '../dati/id.js';
import { TIPI_ELEMENTO } from './disegno.js';
import { pulisciAttrezzi } from '../materiale/materiale.js';

export const TIPI_ATTIVITA = [['circuito', 'Circuito'], ['percorso', 'Percorso'], ['gioco', 'Gioco'], ['esercizio', 'Esercizio']];
export const CAMPI_SCHEDA = [
  ['spazio', 'Spazio'], ['materiale', 'Materiale'], ['allestimento', 'Allestimento'], ['svolgimento', 'Svolgimento'],
  ['punteggio', 'Punteggio'], ['adattamenti', 'Adattamenti'], ['note', 'Note'], ['fonte', 'Fonte']
];
const MAX_LATO_M = 60;

const tipiValidi = new Set(TIPI_ATTIVITA.map(([t]) => t));

export function nuovaAttivita({ nome, tipo = 'esercizio', gruppo = '' }, id = nuovoId()) {
  return { id, nome, tipo, gruppo, tag: [], proveGiochi: null, scheda: {}, disegno: { larghezza: 10, altezza: 6, elementi: [] } };
}

// ---------- Tag e ricerca ----------

/** Tag di partenza: si possono aggiungere liberamente; ogni tag usato entra nell'elenco da cui scegliere. */
export const TAG_INIZIALI = [
  'schemi motori di base', 'coordinazione', 'equilibrio', 'giochi di regole', 'giochi di squadra', 'riscaldamento',
  'Giochi della Gioventù'
];

/** Tag pulito: spazi tolti e compattati; vuoto → null. */
export function normalizzaTag(t) {
  const x = String(t ?? '').replace(/\s+/g, ' ').trim();
  return x ? x.slice(0, 40) : null;
}

/** Elenco senza doppioni (maiuscole/minuscole non contano: vale la prima scrittura). */
export function senzaDoppioni(tag) {
  const visti = new Map();
  for (const t of tag.map(normalizzaTag).filter(Boolean)) if (!visti.has(t.toLowerCase())) visti.set(t.toLowerCase(), t);
  return [...visti.values()];
}

/** Tutti i tag da cui scegliere: quelli iniziali più quelli usati, in ordine alfabetico italiano. */
export function tuttiITag(attivita) {
  return senzaDoppioni([...TAG_INIZIALI, ...attivita.flatMap((a) => a.tag ?? [])]).sort((a, b) => a.localeCompare(b, 'it'));
}

const senzaAccenti = (x) => String(x ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Ricerca per testo (nome, gruppo, scheda, tag) e per tag (tutti quelli scelti devono esserci). */
export function cercaAttivita(attivita, { testo = '', tag = [] } = {}) {
  const parole = senzaAccenti(testo).split(/\s+/).filter(Boolean);
  const voluti = tag.map((t) => t.toLowerCase());
  return attivita.filter((a) => {
    const suoi = (a.tag ?? []).map((t) => t.toLowerCase());
    if (!voluti.every((t) => suoi.includes(t))) return false;
    if (!parole.length) return true;
    const testoAtt = senzaAccenti([a.nome, a.gruppo, ...(a.tag ?? []), ...Object.values(a.scheda ?? {})].join(' '));
    return parole.every((p) => testoAtt.includes(p));
  });
}

// ---------- Attività proposte nelle lezioni ----------

export const idSvolta = (classe, data, attivitaId) => `al|${classe}|${data}|${attivitaId}`;

/** Attività collegate a una lezione (id). */
export const attivitaDellaLezione = (s, classe, data) => (s.attivitaSvolte ?? [])
  .filter((x) => x.classe === classe && x.data === data && !x.rimossa).map((x) => x.attivitaId);

/** Lezioni in cui un'attività è stata proposta, dalla più recente. */
export const lezioniDellAttivita = (s, attivitaId) => (s.attivitaSvolte ?? [])
  .filter((x) => x.attivitaId === attivitaId && !x.rimossa).sort((a, b) => b.data.localeCompare(a.data) || a.classe.localeCompare(b.classe));

/**
 * Collega le attività proposte in una lezione (sostituisce l'elenco). Le tolte restano come record «rimossa»
 * perché la sincronizzazione le tolga anche sull'altro dispositivo. Restituisce { s, cambiate: [id] }.
 */
export function collegaAttivita(s, { classe, data, attivitaIds, deviceId = 'gestionale', adesso = new Date() }) {
  if (!classe || !/^\d{4}-\d{2}-\d{2}$/.test(data || '')) throw new Error('Classe e data sono obbligatorie.');
  const quando = adesso.toISOString();
  const voluti = new Set(attivitaIds);
  const cambiate = [];
  const lista = [...(s.attivitaSvolte ?? [])];
  const perId = new Map(lista.map((x, i) => [x.id, i]));
  for (const x of lista) {
    if (x.classe !== classe || x.data !== data || x.rimossa || voluti.has(x.attivitaId)) continue;
    lista[perId.get(x.id)] = { ...x, rimossa: true, updatedAt: quando, deviceId };
    cambiate.push(x.id);
  }
  for (const attivitaId of voluti) {
    const id = idSvolta(classe, data, attivitaId);
    const i = perId.get(id);
    if (i != null && !lista[i].rimossa) continue;
    const rec = { id, classe, data, attivitaId, rimossa: false, updatedAt: quando, deviceId };
    if (i != null) lista[i] = rec; else lista.push(rec);
    cambiate.push(id);
  }
  return { s: { ...s, attivitaSvolte: lista }, cambiate };
}

/** Unione tra dispositivi (attività o collegamenti): per ogni id vince la versione più recente (`updatedAt`). */
export function unisciPerData(locali, arrivate) {
  const perId = new Map((locali ?? []).map((x) => [x.id, x]));
  let nuove = 0;
  for (const x of arrivate ?? []) {
    const qui = perId.get(x.id);
    if (!qui || (x.updatedAt ?? '') > (qui.updatedAt ?? '')) { perId.set(x.id, x); nuove += 1; }
  }
  return { lista: [...perId.values()], nuove };
}

/** Controllo prima del salvataggio: lancia Error con un messaggio leggibile. */
export function validaDisegno(d) {
  const lato = (v) => Number.isFinite(v) && v > 0 && v <= MAX_LATO_M;
  if (!lato(d?.larghezza) || !lato(d?.altezza)) throw new Error(`Il campo deve misurare tra 0 e ${MAX_LATO_M} m per lato.`);
  if (!Array.isArray(d.elementi)) throw new Error('Il disegno non contiene un elenco di elementi.');
  for (const el of d.elementi) {
    const def = TIPI_ELEMENTO[el.tipo];
    if (!def) throw new Error(`Elemento sconosciuto: ${el.tipo}`);
    const coordinate = def.forma === 'segmento' ? [el.x, el.y, el.x2, el.y2] : [el.x, el.y];
    if (!coordinate.every(Number.isFinite)) throw new Error(`Posizione non valida per «${def.nome}».`);
  }
  return d;
}

export function salvaAttivita(stato, att) {
  const nome = att.nome?.trim();
  if (!nome) throw new Error('Dai un nome all\'attività.');
  if (!tipiValidi.has(att.tipo)) throw new Error('Tipo di attività non valido.');
  validaDisegno(att.disegno);
  const pulita = { ...att, nome, tag: senzaDoppioni(att.tag ?? []), attrezzi: pulisciAttrezzi(att.attrezzi), updatedAt: new Date().toISOString() };
  const esiste = stato.attivita.some((a) => a.id === att.id);
  return { ...stato, attivita: esiste ? stato.attivita.map((a) => (a.id === att.id ? pulita : a)) : [...stato.attivita, pulita] };
}

/**
 * Elimina un'attività: resta come record «eliminata» (senza scheda e disegno) perché la sincronizzazione la tolga
 * anche sull'altro dispositivo; non compare più da nessuna parte.
 */
export function eliminaAttivita(stato, id) {
  return {
    ...stato,
    attivita: stato.attivita.map((a) => (a.id === id
      ? { id, nome: a.nome, tipo: a.tipo, eliminata: true, scheda: {}, disegno: { larghezza: 1, altezza: 1, elementi: [] }, updatedAt: new Date().toISOString() }
      : a))
  };
}

/** Attività visibili (senza le eliminate). */
export const attivitaVisibili = (lista) => (lista ?? []).filter((a) => !a.eliminata);
