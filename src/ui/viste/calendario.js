// Calendario unico: settimana (ex Agenda e Settimana), lezioni della classe, chiusure e progetti.
import { h, prova, modale } from '../dom.js';
import { conParametri } from '../app.js';
import * as A from '../../dati/azioni.js';
import { piano } from '../../dati/selettori.js';
import { formatta, oggiISO } from '../../pianificazione/date.js';
import { intestazione, selettoreClasse, classeScelta, etichettaTipo, chipSotto } from './comuni.js';
import { apriLezioniNonSvolte } from './nonSvolte.js';
import { settimanaAgenda, rigaLezione, bottoneFirmaUscita } from './agenda.js';
import { lezioniNelPeriodo } from '../../dati/selettori.js';
import { statoLezione, firmaSvolte, firmeUscite, firmaUscite } from '../../dati/firme.js';
import { impegniNelPeriodo } from '../../impegni/impegni.js';
import { esitoEffettivo } from '../../dati/azioni.js';

const VISTE = [['mese', 'Mese'], ['settimana', 'Settimana'], ['classe', 'Lezioni della classe'], ['altro', 'Chiusure e progetti']];

/**
 * Calendario unico: la settimana (lezioni con esito e presenze), le lezioni di una classe con le sue prove,
 * chiusure, progetti e palestre non agibili. «Lezioni non svolte» sta solo qui, in alto.
 */
export function vistaCalendario(ctx, { params }) {
  const stato = ctx.store.get();
  const vista = VISTE.some(([k]) => k === params.vista) ? params.vista : 'mese';
  const cl = classeScelta(stato, params);
  const oggi = oggiISO();
  if (params.nonSvolte) queueMicrotask(() => { conParametri({ nonSvolte: '' }); apriLezioniNonSvolte(ctx, { dal: oggi }); });
  return h('div.vista-calendario',
    intestazione({ titolo: 'Calendario' },
      h('div.segmenti', { role: 'group', 'aria-label': 'Cosa vedere' },
        VISTE.map(([k, t]) => h(`button${k === vista ? '.attivo' : ''}`, { type: 'button', 'aria-pressed': String(k === vista), onclick: () => conParametri({ vista: k }) }, t))),
      h('button', { onclick: () => apriLezioniNonSvolte(ctx, { dal: oggi }) }, 'Lezioni non svolte…')),
    vista === 'mese' ? meseCalendario(ctx, params)
      : vista === 'settimana' ? settimanaAgenda(ctx, params)
      : vista === 'classe' ? h('div', h('div.barra', selettoreClasse(stato, cl.codice)), lezioniClasse(ctx, cl))
          : h('div', chiusure(stato), progetti(ctx)));
}

function chiusure(stato) {
  return h('div.scheda',
    h('h2', 'Chiusure della scuola'),
    h('ul.elenco-chiusure', stato.anno.chiusure.map((c) => h('li', h('b', c.dal === c.al ? formatta(c.dal, true) : `${formatta(c.dal)} – ${formatta(c.al)}`), ` ${c.motivo}`))),
    h('p.tenue', 'Le chiusure si cambiano in Impostazioni → Calendario.'));
}

function progetti(ctx) {
  const stato = ctx.store.get();
  const agg = (p, patch) => prova(() => ctx.store.aggiorna((s) => A.salvaProgetto(s, { ...p, ...patch })), 'Progetto aggiornato');
  const aggV = (i, patch) => prova(() => ctx.store.aggiorna((s) => A.aggiornaVincolo(s, i, patch)), 'Calendario aggiornato');
  return h('details.scheda',
    h('summary', h('strong', 'Progetti e palestre non agibili')),
    h('table', h('thead', h('tr', ['Progetto', 'Plesso', 'Dal', 'Al', 'N. lezioni', 'Note'].map((t) => h('th', t)))),
      h('tbody', stato.progetti.map((p) => h('tr',
        h('td', p.nome), h('td', p.plesso),
        h('td', h('input', { type: 'date', value: p.dal || '', onchange: (e) => agg(p, { dal: e.target.value || null }) })),
        h('td', h('input', { type: 'date', value: p.al || '', onchange: (e) => agg(p, { al: e.target.value || null }) })),
        h('td', h('input', { type: 'number', min: 1, max: 10, value: p.nLezioni, style: { width: '4rem' }, onchange: (e) => agg(p, { nLezioni: Number(e.target.value) }) })),
        h('td.tenue', p.nota || ''))))),
    h('h3', 'Palestre non agibili (lezioni in aula)'),
    h('table', h('thead', h('tr', ['Plesso', 'Dal', 'Fino al', 'Note'].map((t) => h('th', t)))),
      h('tbody', (stato.anno.vincoli ?? []).map((v, i) => v.tipo !== 'spazio' ? null : h('tr',
        h('td', v.plesso),
        h('td', h('input', { type: 'date', value: v.dal || '', 'aria-label': `Inagibile dal ${v.plesso}`, onchange: (e) => aggV(i, { dal: e.target.value || null }) })),
        h('td', h('input', { type: 'date', value: v.al || '', 'aria-label': `Inagibile fino al ${v.plesso}`, onchange: (e) => aggV(i, { al: e.target.value || null }) })),
        h('td.tenue', v.nota || ''))))));
}

function lezioniClasse(ctx, cl) {
  const stato = ctx.store.get();
  const p = piano(stato)[cl.codice];
  return h('div.scheda',
    h('h2', `Lezioni di ${cl.codice}`),
    h('p.tenue', 'Le prove si creano, si rinviano e si annullano in ', h('a', { href: '#/gestionale/prove' }, 'Prove in itinere'), '.'),
    p.avvisi.length ? h('ul', p.avvisi.map((a) => h('li.avviso-cella', a))) : null,
    h('div.tabella-scorri', { 'data-scroll': 'lezioni' }, h('table',
      h('thead', h('tr', ['Data', 'Orario', 'Tipo', 'Giornata / note', 'Sotto-obiettivi', ''].map((t) => h('th', t)))),
      h('tbody', p.lezioni.map((l) => h(`tr.t-${l.tipo}`,
        h('td', formatta(l.data, true)),
        h('td', `${l.inizio}–${l.fine}${l.scenario !== 'tutte' ? ` · ${l.scenario}` : ''}`),
        h('td', etichettaTipo(l.tipo)),
        h('td', l.giornataId ? h('a', { href: `#/gestionale/prove?aperta=${l.giornataId}&q=${l.giornataId.slice(0, 2)}` }, h('strong', l.giornataId)) : null, l.rinviata ? h('span.tenue', ' rinviata') : null, l.giochi ? h('span.badge-giochi', 'Giochi') : null, l.recuperoDi ? ` recupero di ${l.recuperoDi}` : '',
          l.motivo ? h('div.tenue', l.motivo) : null, l.aula ? h('div.tenue', 'in aula') : null),
        h('td', (l.sottoObiettivi || []).map((c) => chipSotto(stato, cl.livello, c))),
        h('td', l.tipo === 'saltata'
          ? h('button', { onclick: () => ctx.store.aggiorna((s) => A.rimuoviEvento(s, l.eventoId)) }, 'Ripristina')
          : h('button', { onclick: () => apriLezioniNonSvolte(ctx, { dal: l.data, classi: [cl.codice] }) }, 'Non svolta…'))))))));
}


// ---------- Mese: festività, ponti e weekend; lezioni con esito e firma sul registro elettronico ----------

const NOMI_MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const GIORNI_BREVI = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const ETICHETTE_STATO = { firmata: 'firmata', 'da-firmare': 'da firmare', 'non-svolta': 'non svolta', 'da-confermare': 'da confermare', futura: '' };
const CHI = { docente: 'io', classe: 'classe', entrambi: 'entrambi', saltata: 'non svolta' };

const meseDi = (iso) => iso.slice(0, 7);
const spostaMese = (m, n) => { const d = new Date(`${m}-01T12:00:00`); d.setMonth(d.getMonth() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

function meseCalendario(ctx, params) {
  const stato = ctx.store.get();
  const oggi = oggiISO();
  const primo = '2026-09';
  const ultimo = meseDi(stato.anno.fine);
  let mese = /^\d{4}-\d{2}$/.test(params.mese || '') ? params.mese : meseDi(oggi);
  if (mese < primo) mese = primo;
  if (mese > ultimo) mese = ultimo;
  const inizio = `${mese}-01`;
  const giorniNelMese = new Date(Number(mese.slice(0, 4)), Number(mese.slice(5, 7)), 0).getDate();
  const fine = `${mese}-${String(giorniNelMese).padStart(2, '0')}`;
  const lezioni = lezioniNelPeriodo(stato, inizio, fine, { conSaltate: true });
  const daFirmare = lezioni.filter((l) => statoLezione(stato, l, oggi) === 'da-firmare');
  const uscite = firmeUscite(stato, inizio, fine, oggi);
  const usciteDaFirmare = uscite.filter((f) => f.stato === 'da-firmare');
  const totale = daFirmare.length + usciteDaFirmare.length;
  const vuoteIniziali = (new Date(`${inizio}T12:00:00`).getDay() + 6) % 7;
  const celle = [...Array(vuoteIniziali).fill(null), ...Array.from({ length: giorniNelMese }, (_, i) => `${mese}-${String(i + 1).padStart(2, '0')}`)];
  return h('div.mese',
    h('div.barra-mese',
      h('button', { type: 'button', disabled: mese <= primo, onclick: () => conParametri({ mese: spostaMese(mese, -1) }), 'aria-label': 'Mese precedente' }, '‹'),
      h('h2', `${NOMI_MESI[Number(mese.slice(5, 7)) - 1]} ${mese.slice(0, 4)}`),
      h('button', { type: 'button', disabled: mese >= ultimo, onclick: () => conParametri({ mese: spostaMese(mese, 1) }), 'aria-label': 'Mese successivo' }, '›'),
      h('button', { type: 'button', onclick: () => conParametri({ mese: meseDi(oggi) }) }, 'Questo mese'),
      h('span.spazio'),
      h('span.conta-firme', !totale ? 'Nessuna lezione da firmare'
        : [daFirmare.length ? `${daFirmare.length} lezioni svolte` : '', usciteDaFirmare.length ? `${usciteDaFirmare.length} uscite` : ''].filter(Boolean).join(' e ') + ' da firmare'),
      totale ? h('button.primario', {
        type: 'button', onclick: () => prova(() => ctx.store.aggiorna((s) => firmaUscite(firmaSvolte(s, daFirmare), usciteDaFirmare)), `${totale} firme segnate`)
      }, 'Segna firmate tutte le svolte del mese') : null),
    h('p.legenda-mese',
      h('span.l-firmata', '✓ firmata'), h('span.l-da-firmare', '! svolta, da firmare'), h('span.l-non-svolta', '✕ non svolta (io / classe / entrambi)'),
      h('span.l-uscita', 'Uscita: ore fuori da firmare sulla classe accompagnata'),
      h('span.l-festa', 'festività o ponte')),
    h('div.griglia-mese', { role: 'grid', 'aria-label': `Calendario di ${NOMI_MESI[Number(mese.slice(5, 7)) - 1]}` },
      GIORNI_BREVI.map((g) => h('div.testa-giorno-mese', { role: 'columnheader' }, g)),
      celle.map((d) => (d ? giornoMese(ctx, stato, d, lezioni.filter((l) => l.data === d), oggi, uscite.filter((f) => f.data === d)) : h('div.giorno-mese.vuoto-mese')))));
}

function giornoMese(ctx, stato, d, lezioni, oggi, uscite = []) {
  const dow = new Date(`${d}T12:00:00`).getDay();
  const weekend = dow === 0 || dow === 6;
  const chiusura = stato.anno.chiusure.find((c) => d >= c.dal && d <= c.al);
  const ponte = chiusura && /ponte/i.test(chiusura.motivo);
  const impegni = impegniNelPeriodo(stato, d);
  return h(`div.giorno-mese${weekend ? '.weekend' : ''}${chiusura && !weekend ? (ponte ? '.ponte' : '.festa') : ''}${d === oggi ? '.oggi' : ''}`, { role: 'gridcell', 'data-data': d },
    h('div.numero-giorno', Number(d.slice(8, 10))),
    chiusura && !weekend ? h('div.motivo-chiusura', chiusura.motivo) : null,
    lezioni.map((l) => {
      const st = statoLezione(stato, l, oggi);
      const evento = stato.eventi.find((e) => e.classe === l.classe && e.data === l.data);
      const chi = st === 'non-svolta' ? (evento?.impegnoId ? 'gita' : CHI[evento?.chi ?? 'saltata']) : '';
      return h(`button.lezione-mese.s-${st}`, {
        type: 'button', title: [`${l.inizio} ${l.classe}`, ETICHETTE_STATO[st], evento?.motivo].filter(Boolean).join(' · '),
        'aria-label': `${l.classe} ${d} ${ETICHETTE_STATO[st] || 'in programma'}${chi ? ` (${chi})` : ''}`,
        onclick: () => apriLezioneMese(ctx, l)
      }, `${{ firmata: '✓ ', 'da-firmare': '! ', 'non-svolta': '✕ ', 'da-confermare': '? ', futura: '' }[st]}${l.classe}${chi ? ` · ${chi}` : ''}`);
    }),
    uscite.map((f) => bottoneFirmaUscita(ctx, f, 'lezione-mese')),
    impegni.map((i) => h(`div.impegno-mese.tipo-${i.tipo}`, { title: i.titolo }, `${i.inizio ? `${i.inizio} ` : ''}${i.titolo}`)));
}

function apriLezioneMese(ctx, l) {
  const oggi = oggiISO();
  const corpo = h('div');
  const disegna = () => {
    const stato = ctx.store.get();
    const agg = (fn, msg) => { prova(() => ctx.store.aggiorna(fn), msg); disegna(); };
    corpo.replaceChildren(
      h('ul.lezioni-agenda', rigaLezione(ctx, { ...l, ...(lezioniNelPeriodo(stato, l.data, l.data, { conSaltate: true }).find((x) => x.classe === l.classe) ?? {}) }, oggi, agg, { conRegistro: true })),
      esitoEffettivo(stato, l.classe, l.data, oggi) === 'svolta' ? null
        : h('p.tenue', firmeUscite(stato, l.data, l.data, oggi).some((f) => f.classe === l.classe)
          ? 'Lezione in uscita: firma sul RE le ore dell\'uscita con la voce «Uscita» del giorno.'
          : 'La firma sul registro elettronico si segna per le lezioni svolte (non nei giorni di tua assenza).'));
  };
  disegna();
  modale(`${l.classe} · ${formatta(l.data, true)}`, corpo, { largo: true });
}
