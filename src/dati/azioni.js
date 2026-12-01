// Azioni sui dati: funzioni pure (stato, …) → nuovo stato. Nessuna mutazione.
import { nuovoId } from './id.js';
import { STATI_GIORNATA, validaInfortunio } from './infortunio.js';

const ora = () => new Date().toISOString();
const confronto = (a, b) => a.localeCompare(b, 'it', { sensitivity: 'base' });

// ---------- Classi e alunni ----------

export function aggiungiClasse(stato, classe) {
  if (!classe.codice?.trim()) throw new Error('Il codice della classe è obbligatorio.');
  if (stato.classi.some((c) => c.codice === classe.codice)) throw new Error(`La classe ${classe.codice} esiste già.`);
  if (![4, 5].includes(Number(classe.livello))) throw new Error('Il livello deve essere 4 o 5.');
  return {
    ...stato,
    classi: [...stato.classi, { lezioni: [], sezione: '', plesso: 'Manzoni', ...classe, livello: Number(classe.livello) }]
  };
}

export function modificaClasse(stato, codice, patch) {
  return { ...stato, classi: stato.classi.map((c) => (c.codice === codice ? { ...c, ...patch, codice } : c)) };
}

const ORDINE_PLESSI = ['Boncompagni', 'Manzoni'];
const posPlesso = (p) => (ORDINE_PLESSI.includes(p) ? ORDINE_PLESSI.indexOf(p) : ORDINE_PLESSI.length);

/** Classi in ordine per gli elenchi: prima Boncompagni poi Manzoni, prima le 4ª poi le 5ª, poi alfabetico. */
export const ordinaClassi = (classi) => [...classi].sort((a, b) =>
  posPlesso(a.plesso) - posPlesso(b.plesso) || (a.plesso ?? '').localeCompare(b.plesso ?? '')
  || a.livello - b.livello || confronto(a.codice, b.codice));

export const alunniDi = (stato, classe) =>
  stato.alunni.filter((a) => a.classe === classe).sort((a, b) => a.numero - b.numero);

function validaNome(nome) {
  const n = (nome || '').trim().replace(/\s+/g, ' ');
  if (!n) throw new Error('Il nome dell\'alunno è obbligatorio.');
  if (n.length > 80) throw new Error('Nome troppo lungo.');
  return n;
}

/** Nuovo alunno in coda (primo numero libero dopo l'ultimo). */
export function aggiungiAlunno(stato, { classe, cognomeNome, op = false, note = '' }) {
  if (!stato.classi.some((c) => c.codice === classe)) throw new Error('Classe inesistente.');
  const numero = Math.max(0, ...alunniDi(stato, classe).map((a) => a.numero)) + 1;
  const alunno = { id: nuovoId(), classe, numero, cognomeNome: validaNome(cognomeNome), stato: 'Attivo', op: Boolean(op), note };
  return { ...stato, alunni: [...stato.alunni, alunno] };
}

/** Elenco iniziale: se la classe è vuota ordina alfabeticamente, altrimenti accoda nell'ordine dato. */
export function importaElencoAlunni(stato, classe, nomi) {
  const puliti = nomi.map((n) => n.trim()).filter(Boolean).map(validaNome);
  const vuota = alunniDi(stato, classe).length === 0;
  const ordinati = vuota ? [...puliti].sort(confronto) : puliti;
  return ordinati.reduce((s, cognomeNome) => aggiungiAlunno(s, { classe, cognomeNome }), stato);
}

export function modificaAlunno(stato, id, patch) {
  const { numero: _n, id: _i, classe: _c, ...ammessi } = patch;
  if ('cognomeNome' in ammessi) ammessi.cognomeNome = validaNome(ammessi.cognomeNome);
  if ('stato' in ammessi && !['Attivo', 'Ritirato', 'ES'].includes(ammessi.stato)) throw new Error('Stato non valido.');
  return { ...stato, alunni: stato.alunni.map((a) => (a.id === id ? { ...a, ...ammessi } : a)) };
}

/** Eliminazione definitiva (solo dopo conferma esplicita in interfaccia). */
export function eliminaAlunno(stato, id) {
  return {
    ...stato,
    alunni: stato.alunni.filter((a) => a.id !== id),
    registrazioni: stato.registrazioni.filter((r) => r.alunnoId !== id),
    rubricheProcesso: stato.rubricheProcesso.filter((r) => r.alunnoId !== id),
    giudiziDefinitivi: stato.giudiziDefinitivi.filter((r) => r.alunnoId !== id)
  };
}

export function impostaObiettiviPersonalizzati(stato, alunnoId, testi) {
  return { ...stato, obiettiviPersonalizzati: { ...stato.obiettiviPersonalizzati, [alunnoId]: { A: '', B: '', adattamenti: '', ...testi } } };
}

// ---------- Registrazioni ----------

const chiaveReg = (r) => `${r.alunnoId}|${r.giornataId}|${r.sottoObiettivo}`;

export function trovaRegistrazione(stato, alunnoId, giornataId, sottoObiettivo) {
  return stato.registrazioni.find((r) => r.alunnoId === alunnoId && r.giornataId === giornataId && r.sottoObiettivo === sottoObiettivo);
}

function upsertRegistrazione(stato, base, modifica, deviceId) {
  const esistente = trovaRegistrazione(stato, base.alunnoId, base.giornataId, base.sottoObiettivo);
  const prima = esistente ?? { id: nuovoId(), ...base, livelli: [null, null, null, null], stato: null, recuperataIl: null };
  const dopo = { ...modifica(prima), updatedAt: ora(), deviceId: deviceId || stato.meta?.deviceId || 'gestionale' };
  const registrazioni = esistente
    ? stato.registrazioni.map((r) => (chiaveReg(r) === chiaveReg(dopo) ? dopo : r))
    : [...stato.registrazioni, dopo];
  return { ...stato, registrazioni };
}

const validaLivello = (v) => {
  if (v == null || v === '') return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 5 || n > 10) throw new Error('Livello non valido (10–5).');
  return n;
};

/** Imposta il livello (10–5 o null) di un indicatore. */
export function impostaLivello(stato, { classe, alunnoId, giornataId, sottoObiettivo, indice, valore, deviceId }) {
  const v = validaLivello(valore);
  return upsertRegistrazione(stato, { classe, alunnoId, giornataId, sottoObiettivo }, (r) => {
    const livelli = [...r.livelli];
    livelli[indice] = v;
    return { ...r, livelli };
  }, deviceId);
}

/**
 * Voto diretto di un obiettivo (5–10 o null), senza indicatori: per la trascrizione dall'agenda, dove Matteo segna
 * la media dei 4 indicatori già arrotondata. `fonte` dice da dove viene (es. «agenda»).
 */
export function impostaVotoDiretto(stato, { classe, alunnoId, giornataId, sottoObiettivo, valore, fonte = 'agenda', deviceId }) {
  const v = validaLivello(valore);
  return upsertRegistrazione(stato, { classe, alunnoId, giornataId, sottoObiettivo }, (r) => ({
    ...r, votoDiretto: v, fonteVoto: v == null ? null : fonte, stato: v != null && r.stato === 'AS' && !r.recuperataIl ? null : r.stato
  }), deviceId);
}

/** Stato dell'alunno nella giornata (AS/NV/INF/ES/null), applicato a tutti i sotto-obiettivi del giorno. */
export function impostaStatoGiornata(stato, { classe, alunnoId, giornataId, sottoObiettivi, valore, deviceId }) {
  if (valore != null && !STATI_GIORNATA.includes(valore)) throw new Error('Stato non valido.');
  return sottoObiettivi.reduce(
    (s, so) => upsertRegistrazione(s, { classe, alunnoId, giornataId, sottoObiettivo: so }, (r) => ({
      ...r, stato: valore, infortunio: valore === 'INF' ? (r.infortunio ?? null) : null
    }), deviceId),
    stato
  );
}

/** Durata dell'infortunio ({durata, dal, al}) per tutti i sotto-obiettivi del giorno. */
export function impostaInfortunio(stato, { classe, alunnoId, giornataId, sottoObiettivi, infortunio, deviceId }) {
  const inf = validaInfortunio(infortunio);
  return sottoObiettivi.reduce(
    (s, so) => upsertRegistrazione(s, { classe, alunnoId, giornataId, sottoObiettivo: so }, (r) => ({ ...r, stato: 'INF', infortunio: inf }), deviceId),
    stato
  );
}

export function impostaRecupero(stato, { classe, alunnoId, giornataId, sottoObiettivi, data, deviceId }) {
  return sottoObiettivi.reduce(
    (s, so) => upsertRegistrazione(s, { classe, alunnoId, giornataId, sottoObiettivo: so }, (r) => ({ ...r, recuperataIl: data || null }), deviceId),
    stato
  );
}

// ---------- Valutazione finale ----------

export function impostaRubrica(stato, alunnoId, quadrimestre, valore) {
  const v = validaLivello(valore);
  const altre = stato.rubricheProcesso.filter((r) => !(r.alunnoId === alunnoId && r.quadrimestre === quadrimestre));
  return { ...stato, rubricheProcesso: v == null ? altre : [...altre, { alunnoId, quadrimestre, valore: v }] };
}

export function impostaGiudizioDefinitivo(stato, { alunnoId, quadrimestre, obiettivo, giudizio, commento }) {
  const altri = stato.giudiziDefinitivi.filter((g) => !(g.alunnoId === alunnoId && g.quadrimestre === quadrimestre && g.obiettivo === obiettivo));
  const vuoto = !giudizio && !commento;
  return { ...stato, giudiziDefinitivi: vuoto ? altri : [...altri, { alunnoId, quadrimestre, obiettivo, giudizio: giudizio || '', commento: commento || '' }] };
}

// ---------- Calendario ----------

export function aggiungiEvento(stato, { classe, data, motivo }) {
  if (!classe || !/^\d{4}-\d{2}-\d{2}$/.test(data || '')) throw new Error('Classe e data sono obbligatorie.');
  if (stato.eventi.some((e) => e.classe === classe && e.data === data)) throw new Error('Lezione già segnata come saltata.');
  return { ...stato, eventi: [...stato.eventi, { id: nuovoId(), classe, data, motivo: (motivo || 'Lezione saltata').trim() }] };
}

/**
 * Lezioni non svolte di più classi in una volta (gita, assenza del docente…): [{classe, data}].
 * Quelle già segnate restano come sono.
 */
export function segnaLezioniNonSvolte(stato, lezioni, motivo) {
  if (!lezioni.length) throw new Error('Scegli almeno una lezione.');
  const nuove = lezioni.filter(({ classe, data }) => !stato.eventi.some((e) => e.classe === classe && e.data === data));
  return nuove.reduce((s, l) => aggiungiEvento(s, { ...l, motivo }), stato);
}

// ---------- Agenda del docente ----------

/** Esiti di una lezione nell'agenda: svolta, oppure non svolta per assenza del docente, della classe o di entrambi. */
export const ESITI_LEZIONE = {
  svolta: 'Svolta',
  docente: 'Assente io',
  classe: 'Classe assente',
  entrambi: 'Entrambi'
};
const MOTIVI_ESITO = { docente: 'Assenza docente', classe: 'Classe impegnata in altra attività', entrambi: 'Assenti docente e classe' };

const stessaLezione = (classe, data) => (x) => x.classe === classe && x.data === data;

/**
 * Esito che vale (dal 2026-12-01, richiesta di Matteo): ogni lezione passata è svolta, salvo che sia segnata come non
 * svolta (assenza, uscita…). Le future restano senza esito finché non arrivano.
 */
export function esitoEffettivo(stato, classe, data, oggi) {
  return esitoLezione(stato, classe, data) ?? (data <= oggi ? 'svolta' : null);
}

/** Esito registrato di una lezione: 'svolta', 'docente', 'classe', 'entrambi', 'saltata' (vecchi eventi senza chi) o null. */
export function esitoLezione(stato, classe, data) {
  if ((stato.lezioniSvolte ?? []).some(stessaLezione(classe, data))) return 'svolta';
  const ev = stato.eventi.find(stessaLezione(classe, data));
  return ev ? (ev.chi ?? 'saltata') : null;
}

/**
 * Imposta l'esito di una lezione (null = da confermare). Un'assenza diventa una lezione non svolta:
 * la sequenza della classe si ricalcola da sola.
 */
export function impostaEsitoLezione(stato, { classe, data, esito, motivo }) {
  if (!classe || !/^\d{4}-\d{2}-\d{2}$/.test(data || '')) throw new Error('Classe e data sono obbligatorie.');
  if (esito != null && !ESITI_LEZIONE[esito]) throw new Error('Esito della lezione non valido.');
  const prima = stato.eventi.find(stessaLezione(classe, data));
  const pulito = {
    ...stato,
    eventi: stato.eventi.filter((e) => !stessaLezione(classe, data)(e)),
    lezioniSvolte: (stato.lezioniSvolte ?? []).filter((x) => !stessaLezione(classe, data)(x))
  };
  if (esito == null) return pulito;
  if (esito === 'svolta') return { ...pulito, lezioniSvolte: [...pulito.lezioniSvolte, { classe, data }] };
  const testo = (motivo ?? (prima?.chi === esito ? prima.motivo : null) ?? MOTIVI_ESITO[esito]).trim() || MOTIVI_ESITO[esito];
  return { ...pulito, eventi: [...pulito.eventi, { id: prima?.id ?? nuovoId(), classe, data, motivo: testo, chi: esito }] };
}

/** Conferma come svolte le lezioni indicate che non hanno ancora un esito. */
export function confermaLezioni(stato, lezioni) {
  const daConfermare = lezioni.filter(({ classe, data }) => esitoLezione(stato, classe, data) == null);
  return { ...stato, lezioniSvolte: [...(stato.lezioniSvolte ?? []), ...daConfermare.map(({ classe, data }) => ({ classe, data }))] };
}

export const rimuoviEvento = (stato, id) => ({ ...stato, eventi: stato.eventi.filter((e) => e.id !== id) });

export function salvaGiornata(stato, giornata) {
  if (!/^Q[12]-G\d{2}$/.test(giornata.id)) throw new Error('Codice giornata non valido (es. Q1-G04).');
  for (const liv of ['4', '5']) {
    const codici = giornata.sottoObiettivi?.[liv] ?? [];
    if (codici.length > 4) throw new Error('Al massimo 4 sotto-obiettivi per giornata.');
    if (new Set(codici).size !== codici.length) throw new Error('Lo stesso sotto-obiettivo non può comparire due volte nella giornata.');
  }
  if (giornata.tipoProva != null && !TIPI_PROVA[giornata.tipoProva]) throw new Error('Tipo di prova non valido.');
  const g = {
    ancora: {}, progetto: null, descrizione: '', tipoProva: 'pratico', strumento: '', perClasse: {},
    ...giornata, giochi: Boolean(giornata.giochi), quadrimestre: giornata.id.slice(0, 2)
  };
  const esiste = stato.giornate.some((x) => x.id === g.id);
  const giornate = esiste ? stato.giornate.map((x) => (x.id === g.id ? g : x)) : [...stato.giornate, g];
  return { ...stato, giornate: [...giornate].sort((a, b) => a.id.localeCompare(b.id)) };
}

// ---------- Prove in itinere: tipo, strumento, rinvii e annullamenti per classe ----------

export const TIPI_PROVA = { pratico: 'Pratico', scritto: 'Scritto', orale: 'Orale' };

function aggiornaPerClasse(stato, id, classi, modifica) {
  if (!stato.giornate.some((g) => g.id === id)) throw new Error(`Prova ${id} inesistente.`);
  if (!classi?.length) throw new Error('Scegli almeno una classe.');
  return {
    ...stato,
    giornate: stato.giornate.map((g) => {
      if (g.id !== id) return g;
      const perClasse = { ...(g.perClasse ?? {}) };
      for (const c of classi) {
        const nuovo = modifica({ ...(perClasse[c] ?? {}) });
        if (Object.keys(nuovo).length) perClasse[c] = nuovo; else delete perClasse[c];
      }
      return { ...g, perClasse };
    })
  };
}

/** Rinvia la prova per le classi indicate: va alla prima lezione di ciascuna dal giorno scelto. */
export function rinviaProva(stato, id, classi, data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data || '')) throw new Error('Scegli il giorno del rinvio.');
  if (data < stato.anno.inizio || data > stato.anno.fine) throw new Error('Il giorno è fuori dall\'anno scolastico.');
  return aggiornaPerClasse(stato, id, classi, ({ annullata: _a, ...r }) => ({ ...r, data, rinviata: true }));
}

/** Annulla la prova per le classi indicate (i voti già registrati restano, non si cancella nulla). */
export const annullaProva = (stato, id, classi) => aggiornaPerClasse(stato, id, classi, (r) => ({ ...r, annullata: true }));

/** Toglie rinvio e annullamento: la prova torna nella sequenza automatica. */
export const ripristinaProva = (stato, id, classi) => aggiornaPerClasse(stato, id, classi,
  stato.impostazioni?.pianificazione === 'tabella'
    ? ({ annullata: _a, rinviata: _r, ...r }) => r // con il piano in tabella la data resta: torna com'era
    : ({ data: _d, annullata: _a, rinviata: _r, ...r }) => r);

export function eliminaGiornata(stato, id) {
  if (stato.registrazioni.some((r) => r.giornataId === id)) throw new Error('La giornata ha già voti registrati: non si può eliminare.');
  return { ...stato, giornate: stato.giornate.filter((g) => g.id !== id) };
}

export function prossimoIdGiornata(stato, quadrimestre) {
  const n = stato.giornate.filter((g) => g.quadrimestre === quadrimestre).map((g) => Number(g.id.slice(4)));
  return `${quadrimestre}-G${String(Math.max(0, ...n) + 1).padStart(2, '0')}`;
}

export function salvaProgetto(stato, progetto) {
  const p = { nLezioni: 4, codice: 'basket', ...progetto };
  const esiste = stato.progetti.some((x) => x.id === p.id);
  return { ...stato, progetti: esiste ? stato.progetti.map((x) => (x.id === p.id ? p : x)) : [...stato.progetti, { ...p, id: p.id || nuovoId() }] };
}

/** Modifica un vincolo di spazio (es. palestra inagibile) per indice. */
export function aggiornaVincolo(stato, indice, patch) {
  const vincoli = (stato.anno.vincoli ?? []).map((v, i) => (i === indice ? { ...v, ...patch } : v));
  return { ...stato, anno: { ...stato.anno, vincoli } };
}

// ---------- Impostazioni e didattica ----------

export function aggiornaImpostazioni(stato, patch) {
  return { ...stato, impostazioni: { ...stato.impostazioni, ...patch } };
}

export function aggiornaParametri(stato, patch) {
  for (const [k, v] of Object.entries(patch)) if (typeof v !== 'number' || Number.isNaN(v)) throw new Error(`Valore non valido per ${k}.`);
  return aggiornaImpostazioni(stato, { parametri: { ...stato.impostazioni.parametri, ...patch } });
}

export function aggiornaSottoObiettivo(stato, livello, codice, patch) {
  const lista = stato.didattica.sottoObiettivi[livello].map((s) => (s.codice === codice ? { ...s, ...patch, codice } : s));
  return { ...stato, didattica: { ...stato.didattica, sottoObiettivi: { ...stato.didattica.sottoObiettivi, [livello]: lista } } };
}

export function aggiornaIndicatore(stato, livello, codice, indice, patch) {
  const so = stato.didattica.sottoObiettivi[livello].find((s) => s.codice === codice);
  const indicatori = so.indicatori.map((ind, i) => (i === indice ? { ...ind, ...patch, descrittori: { ...ind.descrittori, ...(patch.descrittori || {}) } } : ind));
  return aggiornaSottoObiettivo(stato, livello, codice, { indicatori });
}

export function aggiornaObiettivoScheda(stato, livello, chiave, testo) {
  const os = stato.didattica.obiettiviScheda;
  return { ...stato, didattica: { ...stato.didattica, obiettiviScheda: { ...os, [livello]: { ...os[livello], [chiave]: testo } } } };
}

/**
 * Un solo voto per obiettivo per alunno nella stessa data. Prima di fissare il recupero della prova `giornataId`
 * nel giorno `data`, cerca un'altra prova dello stesso alunno con un obiettivo in comune già in quel giorno
 * (prova della classe in quella data, o recupero già fissato lì). Restituisce un messaggio o null.
 * @param giornate [{id, data, sottoObiettivi}] prove della classe con la loro data
 * @param registrazioni registrazioni dell'alunno
 */
export function conflittoStessaData({ giornate, registrazioni, giornataId, sottoObiettivi, data }) {
  if (!data) return null;
  for (const g of giornate) {
    if (g.id === giornataId) continue;
    const comuni = (g.sottoObiettivi ?? []).filter((so) => sottoObiettivi.includes(so));
    if (!comuni.length) continue;
    const regs = registrazioni.filter((r) => r.giornataId === g.id);
    const assente = regs.some((r) => ['AS', 'INF'].includes(r.stato));
    const recuperoLi = regs.some((r) => r.recuperataIl === data);
    if ((g.data === data && !assente) || recuperoLi) {
      return `Il ${data.split('-').reverse().join('/')} c'è già un voto in ${comuni.join(', ')} (${g.id}): un solo voto per obiettivo nella stessa data.`;
    }
  }
  return null;
}

/** Spunta «copiato in Argo» di un voto (chiave «giornataId|alunnoId»): promemoria di lavoro, non cambia i voti. */
export function segnaCopiatoArgo(stato, chiave, fatto) {
  const resto = (stato.copiatiArgo ?? []).filter((k) => k !== chiave);
  return { ...stato, copiatiArgo: fatto ? [...resto, chiave] : resto };
}
