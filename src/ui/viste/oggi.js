// Oggi: la pagina di partenza. Orario del giorno (con pausa pranzo), lezioni passate da confermare, avvisi,
// scorciatoie sulla classe in uso, scelta da sola: quella in lezione adesso o la prossima.
import { h, prova } from '../dom.js';
import { conParametri } from '../app.js';
import * as A from '../../dati/azioni.js';
import { lezioniNelPeriodo, lezioniDaConfermare } from '../../dati/selettori.js';
import { fasceDelGiorno, lezioneInUso, adessoLocale, minuti } from '../../dati/oggi.js';
import { formatta, lunediDi } from '../../pianificazione/date.js';
import { icona } from '../icone.js';
import { intestazione, selettoreClasse, ricordaClasse } from './comuni.js';
import { rigaLezione } from './agenda.js';
import { pannelloGiochi, pannelloPochiVoti, pannelloRecuperi } from './settimana.js';
import { avvisoAzzeramento } from './giochi.js';
import { riepilogo } from './impegni.js';
import { impegniNelPeriodo } from '../../impegni/impegni.js';

/**
 * Classe della pagina Oggi: quella toccata qui (?classe=), altrimenti quella in lezione adesso o la prossima.
 * La scelta automatica diventa la classe ricordata per le altre pagine, finché non se ne sceglie un'altra.
 */
export function classeDiOggi(stato, params, adesso) {
  const scelta = stato.classi.find((c) => c.codice === params.classe);
  const inUso = lezioneInUso(stato, adesso);
  const cl = scelta ?? stato.classi.find((c) => c.codice === inUso?.classe) ?? null;
  if (cl) ricordaClasse(cl.codice);
  return { cl, inUso: cl && inUso?.classe === cl.codice ? inUso : null };
}

export function vistaOggi(ctx, { params }) {
  const stato = ctx.store.get();
  const adesso = adessoLocale();
  const oggi = adesso.data;
  const agg = (fn, msg) => prova(() => ctx.store.aggiorna(fn), msg);
  const passate = lezioniDaConfermare(stato, oggi).filter((l) => l.data < oggi);

  return h('div.vista-oggi',
    intestazione({ titolo: `Oggi, ${formatta(oggi, true)}` },
      h('a.bottone', { href: '#/gestionale/calendario' }, icona('calendario'), 'Calendario')),
    avvisoAzzeramento(ctx),
    bloccoClasse(stato, params, adesso),
    bloccoDaConfermare(passate, agg),
    giornoDellaSettimana(adesso.data) === 1 ? riepilogo(stato, adesso.data) : null,
    bloccoImpegni(stato, adesso.data),
    bloccoOrario(ctx, stato, adesso, agg),
    pannelloGiochi(stato, oggi),
    pannelloPochiVoti(stato, oggi),
    pannelloRecuperi(stato));
}

function bloccoDaConfermare(passate, agg) {
  if (!passate.length) return null;
  const n = passate.length;
  return h('section.scheda.attenzione.da-confermare-oggi', { 'aria-label': 'Lezioni passate da confermare' },
    h('h2', n === 1 ? '1 lezione passata da confermare' : `${n} lezioni passate da confermare`),
    h('p.tenue', `La più vecchia è del ${formatta(passate[0].data, true)}.`),
    h('div.barra-agenda',
      h('button.primario', {
        onclick: () => agg((s) => A.confermaLezioni(s, passate), `${n} lezioni passate confermate come svolte`)
      }, 'Conferma tutte come svolte'),
      h('a.bottone', { href: `#/gestionale/calendario?vista=settimana&settimana=${lunediDi(passate[0].data)}` }, 'Rivedile una per una')));
}

/** Orario del giorno a fasce: ogni fascia con le sue lezioni; la pausa pranzo c'è sempre. */
function bloccoOrario(ctx, stato, adesso, agg) {
  const oggi = adesso.data;
  const chiusura = stato.anno.chiusure.find((c) => oggi >= c.dal && oggi <= c.al);
  const diOggi = lezioniNelPeriodo(stato, oggi, oggi, { conSaltate: true });
  if (!diOggi.length) {
    const prossima = lezioneInUso(stato, adesso);
    const delProssimo = prossima ? lezioniNelPeriodo(stato, prossima.data, prossima.data, { conSaltate: true }) : [];
    return h('section.scheda.orario-oggi', { 'aria-label': 'Orario di oggi' },
      h('h2', 'Orario di oggi'),
      h('p.tenue', chiusura ? `Oggi la scuola è chiusa: ${chiusura.motivo}.` : 'Oggi non hai lezioni.'),
      prossima ? [
        h('h3', `Prossime lezioni: ${formatta(prossima.data, true)}`),
        h('ul.lezioni-agenda', delProssimo.map((l) => rigaLezione(ctx, l, oggi, agg, { conRegistro: true })))
      ] : null);
  }
  const t = minuti(adesso.ora);
  return h('section.scheda.orario-oggi', { 'aria-label': 'Orario di oggi' },
    h('h2', 'Orario di oggi'),
    h('ol.fasce-oggi', fasceDelGiorno(stato).map((f) => {
      const lezioni = diOggi.filter((l) => l.inizio === f.inizio && l.fine === f.fine);
      const ora = minuti(f.inizio) <= t && t < minuti(f.fine);
      return h(`li.fascia-oggi${f.pausa ? '.pausa' : ''}${ora ? '.adesso' : ''}`, { 'data-fascia': f.chiave },
        h('div.quando', h('strong', f.inizio), h('span', f.fine), ora ? h('span.segno-adesso', '● adesso') : null),
        f.pausa ? h('p.pausa-pranzo', 'Pausa pranzo')
          : lezioni.length ? h('ul.lezioni-agenda', lezioni.map((l) => rigaLezione(ctx, l, oggi, agg, { conRegistro: true })))
            : h('p.tenue', 'Nessuna lezione'));
    })));
}

/** Classe in uso con le scorciatoie verso le sue pagine. */
function bloccoClasse(stato, params, adesso) {
  if (!stato.classi.length) {
    return h('section.scheda', h('h2', 'Per iniziare'),
      h('p', 'Non ci sono ancora classi. ', h('a', { href: '#/gestionale/classi' }, 'Crea la prima classe')));
  }
  const { cl, inUso } = classeDiOggi(stato, params, adesso);
  const vai = (vista, testo) => h('a.bottone.grande', { href: `#/gestionale/${vista}?classe=${cl.codice}` }, icona(vista), testo);
  const quando = !inUso ? 'scelta da te'
    : inUso.inCorso ? `in lezione adesso, fino alle ${inUso.fine}`
      : inUso.data === adesso.data ? `prossima lezione alle ${inUso.inizio}` : `prossima lezione ${formatta(inUso.data, true)} alle ${inUso.inizio}`;
  return h('section.scheda.scorciatoie', { 'aria-label': 'Classe in uso' },
    cl ? [
      h('div.titolo-classe', h('h2', `Classe ${cl.codice}`), h('span.tenue', `${cl.livello}ª · ${cl.plesso} · ${quando}`)),
      h('div.scorciatoie-bottoni',
        vai('registro', 'Registro'),
        vai('riepilogo', 'Riepilogo e giudizi'),
        vai('argo', 'Voti per Argo'),
        h('a.bottone.grande', { href: `#/gestionale/calendario?vista=classe&classe=${cl.codice}` }, icona('calendario'), 'Calendario'),
        vai('giochi', 'Giochi'))
    ] : h('h2', 'Scegli una classe'),
    h('details.altra-classe', { open: !cl || undefined },
      h('summary', 'Un\'altra classe'),
      selettoreClasse(stato, cl?.codice),
      params.classe ? h('button', { type: 'button', onclick: () => conParametri({ classe: '' }) }, 'Torna alla classe dell\'orario') : null));
}

const giornoDellaSettimana = (iso) => new Date(`${iso}T12:00:00`).getDay();

/** Impegni di oggi (oltre le lezioni). */
function bloccoImpegni(stato, oggi) {
  const lista = impegniNelPeriodo(stato, oggi);
  if (!lista.length) return null;
  return h('section.scheda', { 'aria-label': 'Impegni di oggi' }, h('h2', 'Impegni di oggi'),
    h('ul.lista-impegni', lista.map((i) => h('li', h('b', i.inizio ? `${i.inizio}${i.fine ? `–${i.fine}` : ''} ` : ''), i.titolo))),
    h('a', { href: '#/gestionale/impegni' }, 'Tutti gli impegni'));
}
