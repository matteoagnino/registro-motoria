// Componenti condivisi tra le viste del gestionale.
import { h, select, modale } from '../dom.js';
import { conParametri } from '../app.js';
import { sottoObiettivo } from '../../dati/selettori.js';
import { ordinaClassi } from '../../dati/azioni.js';
import { formatta } from '../../pianificazione/date.js';

export const NOMI_TIPO = {
  prova: 'Prova', recupero: 'Recupero', normale: 'Lezione', progetto: 'Progetto', cuscinetto: 'Cuscinetto',
  libera: 'Libera', saltata: 'Saltata'
};
export const LIVELLI = [10, 9, 8, 7, 6, 5];
export const GIUDIZI = ['Ottimo', 'Distinto', 'Buono', 'Discreto', 'Sufficiente', 'Non sufficiente'];

export const classeNucleo = (so) => `n-${so?.nucleo ?? ''}`;

export function chipSotto(stato, livello, codice, attrs = {}) {
  const so = sottoObiettivo(stato, livello, codice);
  return h(`span.chip.${classeNucleo(so)}`, { title: so ? `${so.codice} ${so.etichetta}` : codice, ...attrs }, codice);
}

export function etichettaTipo(tipo) {
  return h(`span.etichetta-tipo.t-${tipo}`, NOMI_TIPO[tipo] ?? tipo);
}

/** Selettore di classe che aggiorna il parametro ?classe= della rotta. */
/** Scelta della classe a un tocco: un bottone per classe, raggruppati per plesso (Boncompagni, poi Manzoni). */
export function selettoreClasse(stato, valore, { conTutte = false, param = 'classe' } = {}) {
  const scegli = (codice) => conParametri({ [param]: codice });
  const bottone = (codice, testo, titolo) => h(`button.chip-classe${codice === valore ? '.scelta' : ''}`, {
    type: 'button', title: titolo, 'aria-pressed': String(codice === valore), 'data-focus': `${param}-${codice || 'tutte'}`,
    onclick: () => scegli(codice)
  }, testo);
  const ordinate = ordinaClassi(stato.classi);
  const plessi = [...new Set(ordinate.map((c) => c.plesso))];
  return h('div.scelta-classi', { role: 'group', 'aria-label': 'Classe' },
    conTutte ? bottone('', 'Tutte', 'Tutte le classi') : null,
    plessi.map((plesso) => [plesso, ordinate.filter((c) => c.plesso === plesso)]).map(([plesso, classi]) => h('div.gruppo-plesso',
      h('span.plesso', plesso),
      classi.map((c) => bottone(c.codice, c.codice, `${c.codice} · ${c.livello}ª ${c.plesso}`)))));
}

export function selettoreQuadrimestre(valore) {
  return select([['Q1', '1° quadrimestre'], ['Q2', '2° quadrimestre']], valore, {
    'aria-label': 'Quadrimestre', 'data-focus': 'sel-q', onchange: (e) => conParametri({ q: e.target.value })
  });
}

const CHIAVE_CLASSE = 'rm-classe';

/** Ultima classe scelta su questo dispositivo (solo il codice, es. «5AM»; nessun dato personale). */
export function classeRicordata() {
  try { return localStorage.getItem(CHIAVE_CLASSE); } catch { return null; }
}

export function ricordaClasse(codice) {
  try { localStorage.setItem(CHIAVE_CLASSE, codice); } catch { /* storage non disponibile */ }
}

/**
 * Classe della vista: quella nell'indirizzo (?classe=), altrimenti l'ultima scelta in qualunque pagina,
 * altrimenti la prima. Così passando da Registro a Riepilogo si resta sulla stessa classe.
 */
export function classeScelta(stato, params) {
  const daRotta = stato.classi.find((c) => c.codice === params.classe);
  if (daRotta) { ricordaClasse(daRotta.codice); return daRotta; }
  const ricordata = classeRicordata();
  return stato.classi.find((c) => c.codice === ricordata) ?? ordinaClassi(stato.classi)[0];
}

/** Modale con la rubrica di un sotto-obiettivo (o di un singolo indicatore). */
export function apriRubrica(stato, livello, codice, indice = null, evidenzia = null) {
  const so = sottoObiettivo(stato, livello, codice);
  if (!so) return;
  const indicatori = indice == null ? so.indicatori.map((ind, i) => [ind, i]) : [[so.indicatori[indice], indice]];
  modale(`${so.codice} ${so.etichetta} · classe ${livello}ª`, h('div',
    h('p.tenue', so.testo),
    indicatori.map(([ind, i]) => h('div.scheda',
      h('h3', `I${i + 1} · ${ind.nome}`),
      h('p', h('em', 'Cosa osservo: '), ind.cosaOsservo),
      h('table', h('tbody', GIUDIZI.map((g, k) => h('tr', { class: evidenzia === LIVELLI[k] ? 'n-4' : '' },
        h('th', `${LIVELLI[k]} ${g}`), h('td', ind.descrittori[g] ?? '')))))))), { largo: true });
}

/**
 * Testata delle viste. Primo argomento: titolo (stringa) oppure { titolo, occhiello, briciole[], meta[] }.
 */
export function intestazione(def, ...controlli) {
  const d = typeof def === 'string' ? { titolo: def } : def;
  return h(`header.testata${d.sotto ? '.sotto' : ''}`,
    h('div',
      d.briciole?.length ? h('div.briciole', d.briciole.flatMap((b, i) => (i ? [h('i', '/'), b] : [b]))) : null,
      h('div.titolo-riga', d.occhiello ? h('span.occhiello', d.occhiello) : null, h(d.sotto ? 'h2' : 'h1', d.titolo)),
      d.meta?.length ? h('div.meta', d.meta.filter(Boolean).map((m) => h('span', m))) : null),
    controlli.length ? h('div.controlli', controlli) : null);
}

export function contatore(valore, etichetta, tipo = '') {
  return h(`div.contatore-chip${tipo ? `.${tipo}` : ''}`, h('b', valore), h('small', etichetta));
}

export function legendaLivelli() {
  return h('div.legenda', { 'aria-label': 'Legenda dei livelli' },
    LIVELLI.map((l, i) => h('span', h('b', { 'data-l': l }, l), GIUDIZI[i])));
}

export const dataBreve = (iso) => formatta(iso);

export const LINGUETTE_CLASSE = [
  ['registro', 'Registro'],
  ['riepilogo', 'Riepilogo e giudizi'],
  ['argo', 'Argo'],
  ['classi', 'Alunni']
];

/**
 * Testata comune delle pagine di una classe: nome della classe, cambio classe e linguette
 * Registro · Riepilogo e giudizi · Argo · Alunni (la classe resta la stessa passando da una all'altra).
 */
export function testataClasse(stato, cl, attiva) {
  return h('div.testata-classe',
    h('div.titolo-classe-pagina',
      h('h1', `Classe ${cl.codice}`),
      h('span.tenue', `${cl.livello}ª · plesso ${cl.plesso}`),
      h('a', { href: `#/gestionale/note?classe=${cl.codice}` }, 'Note delle lezioni')),
    selettoreClasse(stato, cl.codice),
    h('nav.linguette', { 'aria-label': 'Pagine della classe' },
      LINGUETTE_CLASSE.map(([id, testo]) => h(`a${id === attiva ? '.attiva' : ''}`, {
        href: `#/gestionale/${id}?classe=${cl.codice}`, 'aria-current': id === attiva ? 'page' : null
      }, testo))));
}
