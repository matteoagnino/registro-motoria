// Stato della modalità campo (iPad): pacchetto importato + registrazioni locali.
import * as A from './azioni.js';
import { creaFileVoti } from './scambio.js';
import { applicaAppello, unisciPresenze } from './presenze.js';
import { salvaNota } from './note.js';
import { salvaAttivita, eliminaAttivita, collegaAttivita, unisciPerData, attivitaVisibili } from '../attivita/attivita.js';

export function campoVuoto(deviceId) {
  return { pacchetto: null, registrazioni: [], tempi: [], presenze: [], appelli: [], attivitaLocali: [], attivitaSvolte: [], noteLezioni: [], modificate: [], nonEsportate: [], ultimoExport: null, importatoIl: null, deviceId };
}

/** Elementi locali da tenere al cambio di pacchetto: modificati qui e più recenti della copia nel pacchetto. */
function unisci(dalPacchetto, locali, modificate) {
  const nelPacchetto = new Map(dalPacchetto.map((r) => [r.id, r]));
  const tenuti = locali.filter((r) => modificate.has(r.id) && !(nelPacchetto.get(r.id)?.updatedAt >= r.updatedAt));
  const idTenuti = new Set(tenuti.map((r) => r.id));
  return { lista: [...dalPacchetto.filter((r) => !idTenuti.has(r.id)), ...tenuti], idTenuti };
}

/**
 * Importa un pacchetto (sostituisce il precedente). Le registrazioni fatte qui e non ancora
 * esportate restano, a meno che il pacchetto ne contenga una versione più recente.
 */
export function importaPacchetto(campo, pacchetto, ora = new Date()) {
  const mod = new Set(campo.modificate);
  const reg = unisci(pacchetto.registrazioni, campo.registrazioni, mod);
  // dopo un azzeramento sul Mac, i tempi registrati prima sull'iPad non valgono più
  const azzerati = pacchetto.giochi?.azzeratiIl;
  const tempiLocali = (campo.tempi ?? []).filter((t) => !azzerati || (t.updatedAt ?? '') > azzerati);
  const tempi = unisci(pacchetto.giochi?.tempi ?? [], tempiLocali, mod);
  const appelli = new Map([...(pacchetto.appelli ?? []), ...(campo.appelli ?? [])].map((x) => [`${x.classe}|${x.data}`, x]));
  return {
    ...campo,
    pacchetto: { ...pacchetto, registrazioni: undefined, presenze: undefined, appelli: undefined, attivitaSvolte: undefined, noteLezioni: undefined, giochi: pacchetto.giochi ? { ...pacchetto.giochi, tempi: undefined } : undefined },
    presenze: unisciPresenze(pacchetto.presenze ?? [], campo.presenze ?? []).presenze,
    // attività: restano le versioni fatte qui solo se più recenti di quelle del Mac
    attivitaLocali: (campo.attivitaLocali ?? []).filter((a) => !((pacchetto.attivita ?? []).find((x) => x.id === a.id)?.updatedAt >= a.updatedAt)),
    attivitaSvolte: unisciPerData(campo.attivitaSvolte ?? [], pacchetto.attivitaSvolte ?? []).lista,
    noteLezioni: unisciPerData(campo.noteLezioni ?? [], pacchetto.noteLezioni ?? []).lista,
    appelli: [...appelli.values()],
    registrazioni: reg.lista,
    tempi: tempi.lista,
    modificate: campo.modificate,
    nonEsportate: (campo.nonEsportate ?? []).filter((id) => reg.idTenuti.has(id) || tempi.idTenuti.has(id) || id.startsWith('p|') || id.startsWith('a|') || id.startsWith('att|') || id.startsWith('al|') || id.startsWith('nl|')),
    importatoIl: ora.toISOString()
  };
}

/** Applica un'azione di registro (da azioni.js) e traccia le registrazioni modificate. */
function conAzione(campo, azione, payload) {
  const pseudo = { registrazioni: campo.registrazioni, meta: { deviceId: campo.deviceId } };
  const dopo = azione(pseudo, { ...payload, deviceId: campo.deviceId });
  const prima = new Map(campo.registrazioni.map((r) => [r.id, r]));
  const cambiate = dopo.registrazioni.filter((r) => prima.get(r.id) !== r).map((r) => r.id);
  return {
    ...campo,
    registrazioni: dopo.registrazioni,
    modificate: [...new Set([...campo.modificate, ...cambiate])],
    nonEsportate: [...new Set([...(campo.nonEsportate ?? []), ...cambiate])]
  };
}

export const campoLivello = (campo, p) => conAzione(campo, A.impostaLivello, p);
export const campoStato = (campo, p) => conAzione(campo, A.impostaStatoGiornata, p);
export const campoRecupero = (campo, p) => conAzione(campo, A.impostaRecupero, p);
export const campoInfortunio = (campo, p) => conAzione(campo, A.impostaInfortunio, p);
export const campoVotoDiretto = (campo, p) => conAzione(campo, A.impostaVotoDiretto, p);

// ---------- Presenze (appello della lezione) ----------

export const idAppello = (classe, data) => `a|${classe}|${data}`;
export const appelloFattoCampo = (campo, classe, data) => (campo.appelli ?? []).some((x) => x.classe === classe && x.data === data);

/** Appello sull'iPad: presenze, AS automatici nel giorno della prova, lezione segnata come svolta. */
export function campoAppello(campo, { classe, data, voci, giornata = null }, adesso = new Date()) {
  const base = { presenze: campo.presenze ?? [], registrazioni: campo.registrazioni, meta: { deviceId: campo.deviceId } };
  const { s, cambiate, regCambiate } = applicaAppello(base, { classe, data, voci, giornata, deviceId: campo.deviceId, adesso });
  const app = { classe, data, updatedAt: adesso.toISOString() };
  const ids = [...cambiate, ...regCambiate, idAppello(classe, data)];
  return {
    ...campo,
    presenze: s.presenze,
    registrazioni: s.registrazioni,
    appelli: [...(campo.appelli ?? []).filter((x) => !(x.classe === classe && x.data === data)), app],
    modificate: [...new Set([...campo.modificate, ...ids])],
    nonEsportate: [...new Set([...(campo.nonEsportate ?? []), ...ids])]
  };
}

export function presenzeDaEsportare(campo, tutte = false) {
  const ids = new Set(tutte ? campo.modificate : (campo.nonEsportate ?? []));
  return (campo.presenze ?? []).filter((p) => ids.has(p.id));
}

export function appelliDaEsportare(campo, tutte = false) {
  const ids = new Set(tutte ? campo.modificate : (campo.nonEsportate ?? []));
  return (campo.appelli ?? []).filter((x) => ids.has(idAppello(x.classe, x.data)));
}

// ---------- Attività e giochi (archivio) ----------

const idAtt = (id) => `att|${id}`;

/** Attività sull'iPad: quelle del pacchetto, sostituite da quelle create o modificate qui (le eliminate non si vedono). */
export const attivitaCampo = (campo) => attivitaVisibili(unisciPerData(campo.pacchetto?.attivita ?? [], campo.attivitaLocali ?? []).lista);

function conAttivita(campo, fn) {
  const tutte = unisciPerData(campo.pacchetto?.attivita ?? [], campo.attivitaLocali ?? []).lista;
  const prima = new Map(tutte.map((a) => [a.id, a]));
  const dopo = fn({ attivita: tutte }).attivita;
  const cambiate = dopo.filter((a) => prima.get(a.id) !== a);
  const ids = cambiate.map((a) => idAtt(a.id));
  return {
    ...campo,
    attivitaLocali: [...(campo.attivitaLocali ?? []).filter((a) => !cambiate.some((c) => c.id === a.id)), ...cambiate],
    modificate: [...new Set([...campo.modificate, ...ids])],
    nonEsportate: [...new Set([...(campo.nonEsportate ?? []), ...ids])]
  };
}

export const campoSalvaAttivita = (campo, att) => conAttivita(campo, (s) => salvaAttivita(s, att));
export const campoEliminaAttivita = (campo, id) => conAttivita(campo, (s) => eliminaAttivita(s, id));

/** Attività proposte in una lezione, scelte sull'iPad. */
export function campoCollegaAttivita(campo, { classe, data, attivitaIds }, adesso = new Date()) {
  const { s, cambiate } = collegaAttivita({ attivitaSvolte: campo.attivitaSvolte ?? [] }, { classe, data, attivitaIds, deviceId: campo.deviceId, adesso });
  return {
    ...campo,
    attivitaSvolte: s.attivitaSvolte,
    modificate: [...new Set([...campo.modificate, ...cambiate])],
    nonEsportate: [...new Set([...(campo.nonEsportate ?? []), ...cambiate])]
  };
}

function daEsportareCon(campo, tutte, lista, chiave) {
  const ids = new Set(tutte ? campo.modificate : (campo.nonEsportate ?? []));
  return (lista ?? []).filter((x) => ids.has(chiave(x)));
}
/** Nota della lezione scritta sull'iPad. */
export function campoNota(campo, { classe, data, testo }, adesso = new Date()) {
  const { s, cambiata } = salvaNota({ noteLezioni: campo.noteLezioni ?? [] }, { classe, data, testo, deviceId: campo.deviceId, adesso });
  if (!cambiata) return campo;
  return {
    ...campo,
    noteLezioni: s.noteLezioni,
    modificate: [...new Set([...campo.modificate, cambiata])],
    nonEsportate: [...new Set([...(campo.nonEsportate ?? []), cambiata])]
  };
}
export const noteDaEsportare = (campo, tutte = false) => daEsportareCon(campo, tutte, campo.noteLezioni, (x) => x.id);

export const attivitaDaEsportare = (campo, tutte = false) => daEsportareCon(campo, tutte, campo.attivitaLocali, (a) => idAtt(a.id));
export const svolteDaEsportare = (campo, tutte = false) => daEsportareCon(campo, tutte, campo.attivitaSvolte, (x) => x.id);

// ---------- Tempi dei Giochi (cronometro) ----------

export const idTempo = ({ anno, rilevazione, alunnoId, prova }) => `g|${anno}|${rilevazione}|${alunnoId}|${prova}`;

export const trovaTempo = (campo, chiave) => (campo.tempi ?? []).find((t) => t.id === idTempo(chiave));

/** Salva (o cancella con tempo null) il tempo di un alunno in una prova a tempo. */
export function campoTempo(campo, { anno, classe, rilevazione, alunnoId, prova, tempo, penalita = 0 }, ora = new Date()) {
  if (!['supergym', 'ostacoli'].includes(prova)) throw new Error('Prova a tempo non valida.');
  if (tempo != null && !(Number.isFinite(tempo) && tempo > 0 && tempo < 3600)) throw new Error('Tempo non valido.');
  if (!(Number.isInteger(penalita) && penalita >= 0)) throw new Error('Penalità non valide.');
  const id = idTempo({ anno, rilevazione, alunnoId, prova });
  const t = { id, anno, classe, rilevazione, alunnoId, prova, tempo, penalita: prova === 'supergym' ? penalita : 0, updatedAt: ora.toISOString(), deviceId: campo.deviceId };
  return {
    ...campo,
    tempi: [...(campo.tempi ?? []).filter((x) => x.id !== id), t],
    modificate: [...new Set([...campo.modificate, id])],
    nonEsportate: [...new Set([...(campo.nonEsportate ?? []), id])]
  };
}

/** Registrazioni da esportare: modificate qui dopo l'ultimo export (o tutte quelle fatte su questo iPad). */
export function daEsportare(campo, tutte = false) {
  const ids = new Set(tutte ? campo.modificate : (campo.nonEsportate ?? []));
  return campo.registrazioni.filter((r) => ids.has(r.id));
}

export function tempiDaEsportare(campo, tutte = false) {
  const ids = new Set(tutte ? campo.modificate : (campo.nonEsportate ?? []));
  return (campo.tempi ?? []).filter((t) => ids.has(t.id));
}

/** Numero totale di elementi da esportare (voti e tempi). */
export const nDaEsportare = (campo, tutte = false) => daEsportare(campo, tutte).length + tempiDaEsportare(campo, tutte).length
  + presenzeDaEsportare(campo, tutte).length + appelliDaEsportare(campo, tutte).length
  + attivitaDaEsportare(campo, tutte).length + svolteDaEsportare(campo, tutte).length + noteDaEsportare(campo, tutte).length;

export function esportaVoti(campo, { tutte = false, ora = new Date() } = {}) {
  return {
    file: creaFileVoti({
      registrazioni: daEsportare(campo, tutte), tempi: tempiDaEsportare(campo, tutte),
      presenze: presenzeDaEsportare(campo, tutte), appelli: appelliDaEsportare(campo, tutte),
      attivita: attivitaDaEsportare(campo, tutte), attivitaSvolte: svolteDaEsportare(campo, tutte),
      noteLezioni: noteDaEsportare(campo, tutte), deviceId: campo.deviceId, ora
    }),
    campo: { ...campo, ultimoExport: ora.toISOString(), nonEsportate: [] }
  };
}

export const trovaCampo = (campo, alunnoId, giornataId, so) =>
  campo.registrazioni.find((r) => r.alunnoId === alunnoId && r.giornataId === giornataId && r.sottoObiettivo === so);

// ---------- Supporto alla lezione in palestra ----------

const MINUTI_PRIMA = 30;
const MINUTI_DOPO = 15;
const PROMEMORIA_EXPORT_ORE = 24;
const minuti = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/** Registrazione di un assente o infortunato non ancora recuperata (nessuna data di recupero e nessun voto). */
const inSospeso = (r) => ['AS', 'INF'].includes(r.stato) && !r.recuperataIl && r.votoDiretto == null && !(r.livelli || []).some((l) => l != null);

/** Recuperi in sospeso di una classe: [{alunno, giornataId}] in ordine di numero e giornata. */
export function recuperiInSospeso(campo, classe) {
  const alunni = new Map((campo.pacchetto?.alunni ?? []).filter((a) => a.classe === classe && a.stato === 'Attivo').map((a) => [a.id, a]));
  const visti = new Set();
  const out = [];
  for (const r of campo.registrazioni) {
    const a = alunni.get(r.alunnoId);
    const k = `${r.alunnoId}|${r.giornataId}`;
    if (!a || visti.has(k) || !inSospeso(r)) continue;
    visti.add(k);
    out.push({ alunno: a, giornataId: r.giornataId });
  }
  return out.sort((x, y) => x.alunno.numero - y.alunno.numero || x.giornataId.localeCompare(y.giornataId));
}

/**
 * Lezioni di oggi di tutte le classi del pacchetto, in ordine di orario; `adesso` è vera per quella in corso
 * (da 30' prima dell'inizio a 15' dopo la fine).
 */
export function lezioniDiOggi(pacchetto, oggi, ora) {
  const m = minuti(ora);
  return (pacchetto?.classi ?? [])
    .flatMap((c) => (c.calendario ?? []).filter((l) => l.data === oggi).map((l) => ({ ...l, classe: c.codice })))
    .sort((a, b) => a.inizio.localeCompare(b.inizio))
    .map((l) => ({ ...l, adesso: m >= minuti(l.inizio) - MINUTI_PRIMA && m <= minuti(l.fine) + MINUTI_DOPO }));
}

/** Giornata da aprire per una lezione: la prova del giorno o quella da recuperare. */
export const giornataDellaLezione = (l) => l.giornataId ?? l.recuperoDi ?? null;

/** Promemoria: registrazioni non esportate modificate da più di 24 ore. */
export function promemoriaExport(campo, ora = new Date()) {
  const nonEsportate = [...daEsportare(campo), ...tempiDaEsportare(campo), ...presenzeDaEsportare(campo), ...appelliDaEsportare(campo),
    ...attivitaDaEsportare(campo), ...svolteDaEsportare(campo), ...noteDaEsportare(campo)];
  if (!nonEsportate.length) return null;
  const piuVecchia = nonEsportate.map((r) => r.updatedAt).filter(Boolean).sort()[0];
  if (!piuVecchia || ora - new Date(piuVecchia) < PROMEMORIA_EXPORT_ORE * 3600000) return null;
  return { n: nonEsportate.length, dal: piuVecchia };
}
