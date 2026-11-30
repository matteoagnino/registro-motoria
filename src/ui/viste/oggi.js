// Oggi: la pagina di partenza. Lezioni del giorno, lezioni passate da confermare, avvisi e scorciatoie.
import { h, prova } from '../dom.js';
import * as A from '../../dati/azioni.js';
import { lezioniNelPeriodo, lezioniDaConfermare } from '../../dati/selettori.js';
import { aggiungiGiorni, oggiISO, formatta, lunediDi } from '../../pianificazione/date.js';
import { icona } from '../icone.js';
import { intestazione, selettoreClasse, classeScelta } from './comuni.js';
import { rigaLezione } from './agenda.js';
import { pannelloGiochi, pannelloPochiVoti, pannelloRecuperi } from './settimana.js';

const GIORNI_AVANTI = 21;

/** Primo giorno dopo `oggi` (entro tre settimane e dentro l'anno) che ha almeno una lezione. */
export function prossimoGiornoConLezioni(stato, oggi) {
  for (let i = 1; i <= GIORNI_AVANTI; i++) {
    const d = aggiungiGiorni(oggi, i);
    if (d > stato.anno.fine) return null;
    if (lezioniNelPeriodo(stato, d).length) return d;
  }
  return null;
}

export function vistaOggi(ctx, { params }) {
  const stato = ctx.store.get();
  const oggi = oggiISO();
  const agg = (fn, msg) => prova(() => ctx.store.aggiorna(fn), msg);
  const passate = lezioniDaConfermare(stato, oggi).filter((l) => l.data < oggi);

  return h('div.vista-oggi',
    intestazione({
      titolo: `Oggi, ${formatta(oggi, true)}`,
      occhiello: stato.anno.id,
      briciole: ['Oggi'],
      meta: ['Le lezioni di oggi, cosa resta da confermare e gli avvisi: il resto è a un tocco.']
    },
    h('a.bottone', { href: '#/gestionale/settimana' }, icona('settimana'), 'Tutta la settimana'),
    h('a.bottone', { href: '#/gestionale/agenda' }, icona('agenda'), 'Agenda')),
    bloccoDaConfermare(passate, agg),
    bloccoLezioni(ctx, stato, oggi, agg),
    pannelloGiochi(stato, oggi),
    pannelloPochiVoti(stato, oggi),
    pannelloRecuperi(stato),
    bloccoScorciatoie(stato, params));
}

function bloccoDaConfermare(passate, agg) {
  if (!passate.length) return null;
  const n = passate.length;
  return h('section.scheda.attenzione.da-confermare-oggi', { 'aria-label': 'Lezioni passate da confermare' },
    h('div.intestazione',
      h('h2', n === 1 ? '1 lezione passata da confermare' : `${n} lezioni passate da confermare`)),
    h('p.tenue', `La più vecchia è del ${formatta(passate[0].data, true)}. Se le hai svolte tutte, confermale in un colpo; altrimenti rivedile nell'Agenda.`),
    h('div.barra-agenda',
      h('button.primario', {
        onclick: () => agg((s) => A.confermaLezioni(s, passate), `${n} lezioni passate confermate come svolte`)
      }, 'Conferma tutte come svolte'),
      h('a.bottone', { href: `#/gestionale/agenda?settimana=${lunediDi(passate[0].data)}` }, 'Rivedile nell\'Agenda')));
}

function bloccoLezioni(ctx, stato, oggi, agg) {
  const chiusura = stato.anno.chiusure.find((c) => oggi >= c.dal && oggi <= c.al);
  const diOggi = lezioniNelPeriodo(stato, oggi, oggi, { conSaltate: true });
  if (diOggi.length) {
    return h('section.scheda.giorno-agenda.oggi', { 'aria-label': 'Lezioni di oggi' },
      h('div.intestazione', h('h2', 'Le lezioni di oggi')),
      h('ul.lezioni-agenda', diOggi.map((l) => rigaLezione(ctx, l, oggi, agg, { conRegistro: true }))));
  }
  const prossimo = prossimoGiornoConLezioni(stato, oggi);
  const delProssimo = prossimo ? lezioniNelPeriodo(stato, prossimo, prossimo, { conSaltate: true }) : [];
  return h('section.scheda.giorno-agenda', { 'aria-label': 'Lezioni di oggi' },
    h('div.intestazione', h('h2', 'Le lezioni di oggi')),
    h('p.tenue', chiusura ? `Oggi la scuola è chiusa: ${chiusura.motivo}.` : 'Oggi non hai lezioni.'),
    prossimo ? [
      h('h3', `Prossime lezioni: ${formatta(prossimo, true)}`),
      h('ul.lezioni-agenda', delProssimo.map((l) => rigaLezione(ctx, l, oggi, agg, { conRegistro: true })))
    ] : null);
}

/** Scorciatoie sulla classe in uso (la stessa che resta scelta in tutte le pagine). */
function bloccoScorciatoie(stato, params) {
  if (!stato.classi.length) {
    return h('section.scheda', h('h2', 'Per iniziare'),
      h('p', 'Non ci sono ancora classi. ', h('a', { href: '#/gestionale/classi' }, 'Crea la prima classe')));
  }
  const cl = classeScelta(stato, params);
  const vai = (vista, testo, extra = '') => h('a.bottone.grande', { href: `#/gestionale/${vista}?classe=${cl.codice}${extra}` }, icona(vista), testo);
  return h('section.scheda.scorciatoie', { 'aria-label': 'Scorciatoie per classe' },
    h('div.intestazione', h('h2', `Classe ${cl.codice}`), h('span.tenue', `${cl.livello}ª · plesso ${cl.plesso}`)),
    selettoreClasse(stato, cl.codice),
    h('div.scorciatoie-bottoni',
      vai('registro', 'Registro'),
      vai('riepilogo', 'Riepilogo e giudizi'),
      vai('calendario', 'Calendario'),
      vai('classi', 'Alunni'),
      vai('giochi', 'Giochi')));
}
