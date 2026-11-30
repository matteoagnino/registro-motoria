// Argo: i voti da copiare a mano nel registro elettronico, senza rischiare di sbagliare riga.
import { nomeAlunno } from './schedaAlunno.js';
// «Per prova»: si sceglie la prova; per ogni alunno, subito accanto al nome, data, voto per ogni obiettivo e la spunta
// «copiato». Tipo, strumento e obiettivi (uguali per tutti) stanno una volta sola sopra la tabella.
// «Tutte le prove»: il quadro di confronto di sempre. «Fine quadrimestre»: i giudizi.
import { h } from '../dom.js';
import { conParametri } from '../app.js';
import * as A from '../../dati/azioni.js';
import { giornateClasse, verificaVoti, sottoObiettivo } from '../../dati/selettori.js';
import { votoRegistrazione, daRecuperare } from '../../calcolo/voti.js';
import { formatta, formattaBreve, oggiISO } from '../../pianificazione/date.js';
import { intestazione, testataClasse, classeScelta, classeNucleo, selettoreQuadrimestre, GIUDIZI, LIVELLI } from './comuni.js';
import { giudiziArgo } from './riepilogo.js';
import { obiettivi } from './prove.js';

const MODI = [['prova', 'Per prova'], ['tutte', 'Tutte le prove'], ['fine', 'Fine quadrimestre']];
const giudizio = (v) => (v == null ? '' : GIUDIZI[LIVELLI.indexOf(Math.round(v))] ?? '');
export const chiaveCopiato = (giornataId, alunnoId) => `${giornataId}|${alunnoId}`;

export function vistaArgo(ctx, { params }) {
  const stato = ctx.store.get();
  const cl = classeScelta(stato, params);
  const modo = MODI.some(([k]) => k === params.modo) ? params.modo : 'prova';
  const scelta = h('div.segmenti', { role: 'group', 'aria-label': 'Cosa copiare' },
    MODI.map(([k, t]) => h(`button${k === modo ? '.attivo' : ''}`, { type: 'button', 'aria-pressed': String(k === modo), onclick: () => conParametri({ modo: k }) }, t)));
  const corpo = modo === 'tutte' ? tutteLeProve(stato, cl)
    : modo === 'fine' ? h('div', h('div.barra', selettoreQuadrimestre(params.q || 'Q1')), giudiziArgo(stato, cl.codice, params.q || 'Q1'))
      : perProva(ctx, stato, cl, params);
  return h('div.vista-argo', testataClasse(stato, cl, 'argo'), intestazione({ titolo: 'Voti da riportare in Argo', sotto: true }, scelta), corpo);
}

/** Prova da mostrare: quella scelta, altrimenti l'ultima già svolta, altrimenti la prima. */
function provaIniziale(giornate, scelta, oggi) {
  const conObiettivi = giornate.filter((g) => g.codici.length && g.statoPiano !== 'annullata');
  return conObiettivi.find((g) => g.id === scelta)
    ?? [...conObiettivi].filter((g) => g.data && g.data <= oggi).pop()
    ?? conObiettivi[0];
}

function perProva(ctx, stato, cl, params) {
  const giornate = giornateClasse(stato, cl.codice);
  const g = provaIniziale(giornate, params.g, oggiISO());
  if (!g) return h('div.vuoto', 'Nessuna prova con obiettivi per questa classe.');
  const alunni = A.alunniDi(stato, cl.codice).filter((a) => a.stato !== 'Ritirato');
  const copiati = new Set(stato.copiatiArgo ?? []);
  const sos = g.codici.map((c) => sottoObiettivo(stato, cl.livello, c)).filter(Boolean);
  const nCopiati = alunni.filter((a) => copiati.has(chiaveCopiato(g.id, a.id))).length;
  return h('div',
    h('div.barra-argo',
      h('label.campo', h('span.etichetta', 'Prova'), h('select', {
        'aria-label': 'Prova', 'data-focus': 'argo-prova', onchange: (e) => conParametri({ g: e.target.value })
      }, giornate.filter((x) => x.codici.length && x.statoPiano !== 'annullata').map((x) => h('option', { value: x.id, selected: x.id === g.id }, `${x.id} · ${x.descrizione || ''}${x.data ? ` · ${formattaBreve(x.data)}` : ''}`)))),
      h('p.copiati', { 'aria-live': 'polite' }, `Copiati in Argo: ${nCopiati} su ${alunni.length}`)),
    h('dl.dati-prova-argo',
      h('div', h('dt', 'Data'), h('dd', g.data ? formatta(g.data, true) : 'da fissare')),
      h('div', h('dt', 'Tipo'), h('dd', A.TIPI_PROVA[g.tipoProva ?? 'pratico'])),
      h('div', h('dt', 'Strumento/prova'), h('dd', g.strumento || h('span.tenue', 'non indicato · si scrive in Prove in itinere'))),
      h('div', h('dt', 'Obiettivi valutati'), h('dd', obiettivi(stato, cl.livello, g.codici)))),
    h('div.tabella-scorri.alta', { 'data-scroll': 'argo' }, h('table.tab-argo.righe-evidenziabili',
      h('thead', h('tr',
        h('th.num', 'N°'), h('th.nome', 'Alunno'),
        sos.map((so) => h(`th.${classeNucleo(so)}`, { title: `${so.codice} ${so.etichetta}` }, h('i.segno-nucleo', { 'aria-hidden': 'true' }), ` ${so.codice}`)),
        h('th', 'Data del voto'), h('th', 'Copiato'))),
      h('tbody', alunni.map((a) => rigaArgo(ctx, stato, g, sos, a, copiati))))));
}

function rigaArgo(ctx, stato, g, sos, a, copiati) {
  const regs = sos.map((so) => A.trovaRegistrazione(stato, a.id, g.id, so.codice));
  const recuperata = regs.find((r) => r?.recuperataIl)?.recuperataIl;
  const voti = regs.map((r) => votoRegistrazione(r));
  const stato_ = regs.find((r) => r?.stato)?.stato;
  const chiave = chiaveCopiato(g.id, a.id);
  const fatto = copiati.has(chiave);
  const data = recuperata ?? (voti.some((v) => v != null) ? g.data : null);
  const cellaVoto = (v, r) => {
    if (a.stato === 'ES') return h('td.tenue', 'ES');
    if (v != null) return h('td.voto-argo', { 'data-l': Math.round(v) }, h('b', String(v).replace('.', ',')), h('small', ` ${giudizio(v)}`));
    if (r && daRecuperare(r)) return h('td.avviso-cella', `${r.stato} da recuperare`);
    if (r?.stato) return h('td.tenue', r.stato);
    return h('td.tenue', '—');
  };
  return h(`tr${fatto ? '.copiato' : ''}${ctx.rigaArgo === a.id ? '.riga-scelta' : ''}`, {
    'data-alunno': a.numero,
    onclick: (e) => {
      ctx.rigaArgo = a.id;
      for (const tr of e.currentTarget.parentElement.children) tr.classList.toggle('riga-scelta', tr === e.currentTarget);
    }
  },
    h('td.num', a.numero),
    h('td.nome', nomeAlunno(ctx, a)),
    voti.map((v, i) => cellaVoto(v, regs[i])),
    h('td.data-voto', data ? formatta(data) : stato_ ?? '—', recuperata ? h('small.tenue', ' recupero') : null),
    h('td.copiato-cella', h('label', h('input', {
      type: 'checkbox', checked: fatto, 'aria-label': `Copiato in Argo ${a.numero}`, 'data-focus': `copiato-${chiave}`,
      onchange: (e) => ctx.store.aggiorna((s) => A.segnaCopiatoArgo(s, chiave, e.target.checked))
    }), h('span', fatto ? 'Sì' : ''))));
}

function tutteLeProve(stato, cl) {
  const giornate = giornateClasse(stato, cl.codice).filter((g) => g.codici.length && g.statoPiano !== 'annullata');
  const righe = verificaVoti(stato, cl.codice);
  return h('div',
    h('div.barra', h('button', { onclick: () => window.print() }, 'Stampa')),
    righe.length === 0 ? h('div.vuoto', 'Nessun alunno.') :
      h('div.tabella-scorri.alta', h('table.righe-evidenziabili',
        h('thead', h('tr', h('th.nome', 'N° · Alunno'), giornate.map((g) => h('th', g.id, h('br'), h('small', formattaBreve(g.data)))))),
        h('tbody', righe.map(({ alunno: a, celle }) => h(`tr${a.stato === 'Ritirato' ? '.ritirato' : ''}`,
          h('td.nome', `${a.numero} · ${a.cognomeNome}`),
          giornate.map((g) => h(`td${celle[g.id]?.includes('da recuperare') ? '.avviso-cella' : ''}`, celle[g.id] || ''))))))));
}
