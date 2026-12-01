// Presenze della lezione: tutti presenti di partenza, si registrano solo le eccezioni
// (assente, ritardo con orario d'ingresso, uscita anticipata con orario d'uscita, presente ma infortunato o a riposo).
// Un assente nel giorno di una prova diventa AS su tutti gli obiettivi della prova (da recuperare);
// ritardi e uscite non cambiano i voti. Funzioni pure: valgono sul Mac (stato) e sull'iPad (campo).
import { impostaStatoGiornata } from './azioni.js';

export const STATI_PRESENZA = { A: 'Assente', R: 'Ritardo', U: 'Uscita anticipata', I: 'Infortunato', P: 'A riposo' };
export const SIGLE_PRESENZA = { A: 'A', R: 'R', U: 'U', I: 'I', P: 'P' };
/** Nel giorno di una prova: assente → AS, infortunato → INF, a riposo → RIP (tutti da recuperare). */
const STATO_DI_GIORNATA = { A: 'AS', I: 'INF', P: 'RIP' };
const MAX_NOTA = 200;

export const idPresenza = (classe, data, alunnoId) => `p|${classe}|${data}|${alunnoId}`;

function validaVoce({ alunnoId, stato, ora, nota }) {
  if (!alunnoId) throw new Error('Alunno mancante nelle presenze.');
  if (nota != null && String(nota).length > MAX_NOTA) throw new Error(`Nota troppo lunga (al massimo ${MAX_NOTA} caratteri).`);
  if (stato != null && !STATI_PRESENZA[stato]) throw new Error('Stato di presenza non valido.');
  if (ora != null && ora !== '' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(ora)) throw new Error('Orario non valido (hh:mm).');
}

/** Eccezioni della lezione (assenti, ritardi, uscite): Map alunnoId → {stato, ora}. */
export function presenzeLezione(s, classe, data) {
  return new Map((s.presenze ?? []).filter((p) => p.classe === classe && p.data === data && p.stato)
    .map((p) => [p.alunnoId, p]));
}

/** Tutte le eccezioni di un alunno, dalla più recente. */
export const presenzeAlunno = (s, alunnoId) => (s.presenze ?? []).filter((p) => p.alunnoId === alunnoId && p.stato)
  .sort((a, b) => b.data.localeCompare(a.data));

/** Riassunto leggibile: «2 assenti · 1 ritardo» oppure «tutti presenti». */
export function riassuntoPresenze(eccezioni) {
  const n = { A: 0, R: 0, U: 0, I: 0, P: 0 };
  for (const p of eccezioni.values()) n[p.stato] += 1;
  const parti = [
    n.A ? `${n.A} ${n.A === 1 ? 'assente' : 'assenti'}` : null,
    n.I ? `${n.I} ${n.I === 1 ? 'infortunato' : 'infortunati'}` : null,
    n.P ? `${n.P} a riposo` : null,
    n.R ? `${n.R} ${n.R === 1 ? 'ritardo' : 'ritardi'}` : null,
    n.U ? `${n.U} ${n.U === 1 ? 'uscita anticipata' : 'uscite anticipate'}` : null
  ].filter(Boolean);
  return parti.length ? parti.join(' · ') : 'tutti presenti';
}

const haVoti = (r) => r?.votoDiretto != null || (r?.livelli ?? []).some((l) => l != null);

/**
 * Registra l'appello di una lezione su `s` (deve avere `presenze` e `registrazioni`).
 * `voci`: [{alunnoId, stato: 'A'|'R'|'U'|null, ora}] — null = presente (un'eccezione precedente si annulla).
 * `giornata`: {id, sottoObiettivi} se nella lezione c'è una prova, altrimenti null.
 * Restituisce { s, cambiate: [id presenze], regCambiate: [id registrazioni] }.
 */
export function applicaAppello(s, { classe, data, voci, giornata = null, deviceId = 'gestionale', adesso = new Date() }) {
  if (!classe || !/^\d{4}-\d{2}-\d{2}$/.test(data || '')) throw new Error('Classe e data sono obbligatorie.');
  voci.forEach(validaVoce);
  const quando = adesso.toISOString();
  const perId = new Map((s.presenze ?? []).map((p) => [p.id, p]));
  const cambiate = [];
  let out = { ...s, presenze: [...(s.presenze ?? [])] };
  const regPrima = new Map(out.registrazioni.map((r) => [r.id, r]));

  for (const v of voci) {
    const id = idPresenza(classe, data, v.alunnoId);
    const prima = perId.get(id);
    const statoNuovo = v.stato || null;
    const oraNuova = ['R', 'U'].includes(statoNuovo) ? (v.ora || null) : null;
    const notaNuova = statoNuovo && v.nota ? String(v.nota).trim() || null : null;
    if ((prima?.stato ?? null) === statoNuovo && (prima?.ora ?? null) === oraNuova && (prima?.nota ?? null) === notaNuova) continue;
    // senza un'eccezione precedente, «presente» non serve salvarlo
    if (!prima && !statoNuovo) continue;
    const rec = { id, classe, data, alunnoId: v.alunnoId, stato: statoNuovo, ora: oraNuova, nota: notaNuova, updatedAt: quando, deviceId };
    out.presenze = prima ? out.presenze.map((p) => (p.id === id ? rec : p)) : [...out.presenze, rec];
    cambiate.push(id);

    if (!giornata?.sottoObiettivi?.length) continue;
    const regs = giornata.sottoObiettivi.map((so) => out.registrazioni.find((r) => r.alunnoId === v.alunnoId && r.giornataId === giornata.id && r.sottoObiettivo === so));
    const conVoti = regs.some(haVoti);
    const nuovoGiorno = STATO_DI_GIORNATA[statoNuovo] ?? null;
    const primaGiorno = STATO_DI_GIORNATA[prima?.stato] ?? null;
    const soloAutomatico = regs.every((r) => !r || !r.stato || (r.stato === primaGiorno && !r.recuperataIl));
    if (nuovoGiorno && !conVoti && (!regs.some((r) => r?.stato) || (primaGiorno && soloAutomatico))) {
      out = impostaStatoGiornata(out, { classe, alunnoId: v.alunnoId, giornataId: giornata.id, sottoObiettivi: giornata.sottoObiettivi, valore: nuovoGiorno, deviceId });
    } else if (primaGiorno && !nuovoGiorno && !conVoti && regs.every((r) => !r || (r.stato === primaGiorno && !r.recuperataIl))) {
      // l'assenza era sbagliata: tolgo l'AS messo dall'appello
      out = impostaStatoGiornata(out, { classe, alunnoId: v.alunnoId, giornataId: giornata.id, sottoObiettivi: giornata.sottoObiettivi, valore: null, deviceId });
    }
  }
  const regCambiate = out.registrazioni.filter((r) => regPrima.get(r.id) !== r).map((r) => r.id);
  return { s: out, cambiate, regCambiate };
}

/**
 * Unisce presenze arrivate da un altro dispositivo: per ogni lezione+alunno vince la più recente (`updatedAt`).
 * Restituisce { presenze, nuove } con `nuove` = quante sono state prese da fuori.
 */
export function unisciPresenze(locali, arrivate) {
  const perId = new Map((locali ?? []).map((p) => [p.id, p]));
  let nuove = 0;
  for (const p of arrivate ?? []) {
    const qui = perId.get(p.id);
    if (!qui || (p.updatedAt ?? '') > (qui.updatedAt ?? '')) { perId.set(p.id, p); nuove += 1; }
  }
  return { presenze: [...perId.values()], nuove };
}

export function validaPresenzeFile(presenze) {
  for (const p of presenze ?? []) {
    if (!p.id || !p.classe || !p.alunnoId || !/^\d{4}-\d{2}-\d{2}$/.test(p.data || '')) throw new Error('File danneggiato: presenza incompleta.');
    validaVoce(p);
  }
}

const stessaLezione = (classe, data) => (x) => x.classe === classe && x.data === data;

/** L'appello della lezione è stato fatto (su questo dispositivo o arrivato dall'altro). */
export const appelloFatto = (s, classe, data) => (s.lezioniSvolte ?? []).some((x) => stessaLezione(classe, data)(x) && x.appello);

/** Mac: segna l'appello come fatto; la lezione diventa «svolta» (se era «non svolta», l'appello la smentisce). */
export function segnaAppello(stato, classe, data) {
  const resto = (stato.lezioniSvolte ?? []).filter((x) => !stessaLezione(classe, data)(x));
  return {
    ...stato,
    eventi: stato.eventi.filter((e) => !stessaLezione(classe, data)(e)),
    lezioniSvolte: [...resto, { classe, data, appello: true }]
  };
}

/** Mac: salva l'appello di una lezione (presenze, AS automatici, lezione svolta). */
export function salvaAppello(stato, p) {
  return segnaAppello(applicaAppello(stato, p).s, p.classe, p.data);
}
