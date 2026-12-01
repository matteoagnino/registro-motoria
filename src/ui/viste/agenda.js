// Agenda del docente: le lezioni della settimana da confermare; assenze del docente, della classe o di entrambi.
import { h, prova, avviso } from '../dom.js';
import { conParametri } from '../app.js';
import * as A from '../../dati/azioni.js';
import { lezioniNelPeriodo } from '../../dati/selettori.js';
import { lunediDi, aggiungiGiorni, oggiISO, formatta } from '../../pianificazione/date.js';
import { etichettaTipo } from './comuni.js';
import { settimanaIniziale } from './settimana.js';
import { effettoSalto } from './nonSvolte.js';
import { bottonePresenze } from './presenze.js';
import { apriAttivitaLezione } from './attivita.js';
import { bottoneLezione } from './lezioni.js';
import { bottoneNota } from './note.js';
import { firmata, impostaFirma, firmeUscite, impostaFirmaUscita } from '../../dati/firme.js';
import { attivitaDellaLezione } from '../../attivita/attivita.js';
import { sessioneGiochi, nomiProve } from '../../giochi/giochi.js';

/** Sessione dei Giochi della settimana (uguale per tutte le classi), con il collegamento all'inserimento. */
function sessione(stato, l) {
  const x = sessioneGiochi(stato.giochi, lunediDi(l.data));
  if (!x) return null;
  return h('a.sessione-giochi', { href: `#/gestionale/giochi?classe=${l.classe}&ril=${x.rilevazione}&prova=${x.prove[0]}` },
    `★ Giochi: ${nomiProve(stato.giochi, x.prove)} · ${x.rilevazione}ª rilevazione`);
}

const ASSENZE = ['docente', 'classe', 'entrambi'];

/** Settimana del Calendario: le lezioni giorno per giorno con esito, presenze e conferme. */
export function settimanaAgenda(ctx, params) {
  const stato = ctx.store.get();
  const oggi = oggiISO();
  const lun = params.settimana ? lunediDi(params.settimana) : settimanaIniziale(stato);
  const ven = aggiungiGiorni(lun, 4);
  const lezioni = lezioniNelPeriodo(stato, lun, ven, { conSaltate: true });
  const agg = (fn, msg) => prova(() => ctx.store.aggiorna(fn), msg);

  return h('div.settimana-agenda',
    h('div.barra-settimana',
      h('h2', `Settimana dal ${formatta(lun, true).replace(/\/\d{4}$/, '')}`),
      h('div.barra',
        h('button', { onclick: () => conParametri({ settimana: aggiungiGiorni(lun, -7) }), 'aria-label': 'Settimana precedente' }, '‹ Precedente'),
        h('button', { onclick: () => conParametri({ settimana: settimanaIniziale(stato) }) }, 'Questa settimana'),
        h('button', { onclick: () => conParametri({ settimana: aggiungiGiorni(lun, 7) }), 'aria-label': 'Settimana successiva' }, 'Successiva ›'),
        h('input', { type: 'date', value: lun, 'aria-label': 'Vai alla settimana', onchange: (e) => e.target.value && conParametri({ settimana: e.target.value }) }))),
    h('p.tenue', 'Le lezioni passate sono svolte: segna solo quelle non svolte, con il motivo (anche in anticipo).'),
    [0, 1, 2, 3, 4].map((i) => giorno(ctx, aggiungiGiorni(lun, i), lezioni, oggi, agg)));
}

function giorno(ctx, d, lezioni, oggi, agg) {
  const stato = ctx.store.get();
  const delGiorno = lezioni.filter((l) => l.data === d);
  const chiusura = stato.anno.chiusure.find((c) => d >= c.dal && d <= c.al);
  const tutteAssenteIo = delGiorno.length && delGiorno.every((l) => A.esitoLezione(stato, l.classe, l.data) === 'docente');
  return h(`section.scheda.giorno-agenda${d === oggi ? '.oggi' : ''}`, { 'aria-label': formatta(d, true) },
    h('div.intestazione',
      h('h2', formatta(d, true), d === oggi ? h('span.badge-oggi', 'oggi') : null),
      delGiorno.length && !tutteAssenteIo ? h('button', {
        onclick: () => agg((s) => delGiorno.reduce((x, l) => A.impostaEsitoLezione(x, { classe: l.classe, data: l.data, esito: 'docente' }), s),
          'Assenza segnata per tutte le lezioni del giorno')
      }, 'Sono assente tutto il giorno') : null),
    chiusura ? h('p.tenue', `Scuola chiusa: ${chiusura.motivo}`) : null,
    !chiusura && !delGiorno.length ? h('p.tenue', 'Nessuna lezione.') : null,
    delGiorno.length ? h('ul.lezioni-agenda', delGiorno.map((l) => rigaLezione(ctx, l, oggi, agg))) : null,
    firmeUsciteDelGiorno(ctx, d, oggi));
}

/** Uscite con me del giorno: le ore fuori si firmano sul RE della classe accompagnata. */
export function firmeUsciteDelGiorno(ctx, d, oggi) {
  const firme = firmeUscite(ctx.store.get(), d, d, oggi);
  if (!firme.length) return null;
  return h('div.firme-uscite', h('span.tenue', 'Firma sul RE le ore dell\'uscita:'), firme.map((f) => bottoneFirmaUscita(ctx, f)));
}

/** Firma sul RE delle ore d'uscita con la classe accompagnata (un tocco: firmata / da firmare). */
export function bottoneFirmaUscita(ctx, f, classe = '') {
  const ora = f.inizio ? ` ${f.inizio}${f.fine ? `–${f.fine}` : ''}` : '';
  const segno = { firmata: '✓ ', 'da-firmare': '! ', futura: '' }[f.stato];
  return h(`button.firma-uscita${classe ? `.${classe}` : ''}.s-${f.stato}`, {
    type: 'button', disabled: f.stato === 'futura', title: `${f.titolo}: ore dell'uscita da firmare sul RE per ${f.classe}`,
    'aria-pressed': String(f.stato === 'firmata'),
    'aria-label': `Uscita ${f.classe} ${f.data} ${{ firmata: 'firmata', 'da-firmare': 'da firmare', futura: 'in programma' }[f.stato]}`,
    onclick: () => prova(() => ctx.store.aggiorna((s) => impostaFirmaUscita(s, f, f.stato !== 'firmata')),
      f.stato === 'firmata' ? 'Firma dell\'uscita tolta' : `Uscita con ${f.classe} firmata sul RE`)
  }, `${segno}Uscita ${f.classe}${ora}`);
}


export function rigaLezione(ctx, l, oggi, agg, { conRegistro = false } = {}) {
  const stato = ctx.store.get();
  const esito = A.esitoEffettivo(stato, l.classe, l.data, oggi);
  const evento = stato.eventi.find((e) => e.classe === l.classe && e.data === l.data);
  const assente = ASSENZE.includes(esito) || esito === 'saltata';
  return h(`li.esito-${esito ?? 'da-confermare'}`,
    h('div.dove', h('span.ora', `${l.inizio}–${l.fine}`), h('strong', l.classe), h('small.tenue', l.plesso)),
    h('div.cosa',
      assente ? h('b', 'Non svolta')
        : [etichettaTipo(l.tipo), l.giornataId ? h('strong', ` ${l.giornataId}`) : null, l.recuperoDi ? ` recupero di ${l.recuperoDi}` : '',
          l.giochi ? h('span.badge-giochi', 'Giochi') : null,
          sessione(stato, l),
          esito == null && (l.tipo === 'prova' || l.tipo === 'recupero') ? h('small.tenue.se-manca', `Se non si svolge: ${effettoSalto(l)}`) : null,
          h('div.azioni-lezione',
            bottonePresenze(ctx, l, oggi),
            bottoneLezione(ctx, l),
            bottoneNota(ctx, l),
            esito === 'svolta' ? h(`button.firma-re${firmata(stato, l.classe, l.data) ? '.attivo' : ''}`, {
              type: 'button', 'aria-pressed': String(firmata(stato, l.classe, l.data)), 'aria-label': `Firmata sul registro elettronico ${l.classe} ${l.data}`,
              onclick: () => agg((s) => impostaFirma(s, l.classe, l.data, !firmata(s, l.classe, l.data)))
            }, firmata(stato, l.classe, l.data) ? '✓ Firmata sul RE' : 'Da firmare sul RE') : null,
            h('button', { type: 'button', onclick: () => apriAttivitaLezione(ctx, l), 'aria-label': `Attività ${l.classe} ${l.data}` },
              attivitaDellaLezione(stato, l.classe, l.data).length ? `Attività: ${attivitaDellaLezione(stato, l.classe, l.data).length}` : 'Attività svolte…'),
            conRegistro && l.giornataId ? h('a.bottone.apri-registro', {
              href: `#/gestionale/registro?classe=${l.classe}&g=${l.giornataId}`
            }, `Apri il registro di ${l.classe}`) : null)],
      assente && evento ? h('input.motivo', {
        value: evento.motivo, 'aria-label': `Motivo ${l.classe} ${l.data}`, 'data-focus': `motivo-${l.classe}-${l.data}`,
        onchange: (e) => agg((s) => A.impostaEsitoLezione(s, { classe: l.classe, data: l.data, esito: evento.chi ?? 'classe', motivo: e.target.value }))
      }) : null),
    controlliEsito(ctx, l, oggi, agg));
}

/**
 * Esito della lezione con due soli bottoni: «Svolta» e «Non svolta». «Non svolta» apre la scelta del perché
 * (Assente io / Classe assente / Entrambi), che rende la lezione non svolta e aggiorna la programmazione.
 * Un secondo tocco sull'esito scelto lo toglie (la lezione torna «da confermare»).
 */
export function controlliEsito(ctx, l, oggi, agg) {
  const stato = ctx.store.get();
  const esito = A.esitoEffettivo(stato, l.classe, l.data, oggi);
  const chiave = `${l.classe}|${l.data}`;
  const nonSvolta = ASSENZE.includes(esito) || esito === 'saltata';
  const aperta = nonSvolta || ctx.sceltaNonSvolta === chiave;
  const futura = l.data > oggi;
  const imposta = (valore) => {
    ctx.sceltaNonSvolta = null;
    agg((s) => A.impostaEsitoLezione(s, { classe: l.classe, data: l.data, esito: valore }));
    if (valore && valore !== 'svolta') avviso(`${l.classe}: lezione non svolta, programmazione aggiornata`);
  };
  return h('div.controlli-esito',
    h('div.esiti', { role: 'group', 'aria-label': `Esito ${l.classe} ${l.data}` },
      h(`button.esito-svolta${esito === 'svolta' ? '.attivo' : ''}`, {
        type: 'button', 'aria-pressed': String(esito === 'svolta'), disabled: futura,
        title: futura ? 'Si conferma dal giorno della lezione' : 'Svolta',
        // le lezioni passate sono svolte di default: «Svolta» toglie un'eventuale assenza segnata
        onclick: () => imposta(null)
      }, 'Svolta'),
      h(`button.esito-non-svolta${nonSvolta ? '.attivo' : ''}`, {
        type: 'button', 'aria-pressed': String(nonSvolta), 'aria-expanded': String(aperta),
        onclick: () => {
          if (nonSvolta) return imposta(null);
          ctx.sceltaNonSvolta = aperta ? null : chiave;
          ctx.ridisegna();
        }
      }, 'Non svolta')),
    aperta ? h('div.perche', { role: 'group', 'aria-label': `Perché non svolta ${l.classe} ${l.data}` },
      ASSENZE.map((k) => h(`button${esito === k ? '.attivo' : ''}`, {
        type: 'button', 'aria-pressed': String(esito === k), onclick: () => imposta(esito === k ? null : k)
      }, A.ESITI_LEZIONE[k]))) : null);
}
