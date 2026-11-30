// Prove in itinere: tutte le valutazioni programmate in un posto solo. Si creano, si modificano, si rinviano e si
// annullano per una classe o per tutte. Le date si calcolano dalla sequenza; un rinvio fissa il giorno scelto.
import { h, select, campo, modale, prova, conferma } from '../dom.js';
import { conParametri } from '../app.js';
import * as A from '../../dati/azioni.js';
import { piano, avanzamentoGiornata, sottoObiettiviDi, sottoObiettivo } from '../../dati/selettori.js';
import { formatta, oggiISO } from '../../pianificazione/date.js';
import { intestazione, classeNucleo } from './comuni.js';

const NOMI_Q = { Q1: '1° quadrimestre', Q2: '2° quadrimestre' };
const STATI = {
  programmata: 'programmata', svolta: 'svolta', rinviata: 'rinviata', slittata: 'spostata (lezione non svolta)',
  annullata: 'annullata', 'non collocabile': 'senza data', 'da pianificare': 'senza data'
};

/** Stato della prova per una classe, con data. */
export function statoProvaClasse(stato, p, g, codice, oggi) {
  const x = p[codice]?.giornate[g.id] ?? { data: null, stato: 'da pianificare' };
  if (x.stato === 'annullata') return { data: null, stato: 'annullata' };
  if (!x.data) return { data: null, stato: x.stato };
  if (x.data <= oggi) return { data: x.data, stato: 'svolta' };
  return { data: x.data, stato: x.stato === 'pianificata' ? 'programmata' : x.stato };
}

/** Obiettivi valutati, come testo colorato del nucleo con un quadratino (niente pillole). */
export function obiettivi(stato, livello, codici) {
  if (!codici?.length) return h('span.tenue', '—');
  return h('span.obiettivi', codici.map((c) => {
    const so = sottoObiettivo(stato, livello, c);
    return h(`span.obiettivo.${classeNucleo(so)}`, { title: so ? `${so.codice} ${so.etichetta}` : c }, h('i.segno-nucleo', { 'aria-hidden': 'true' }), c);
  }));
}

export function vistaProve(ctx, { params }) {
  const stato = ctx.store.get();
  const q = params.q === 'Q2' ? 'Q2' : 'Q1';
  const prove = stato.giornate.filter((g) => g.quadrimestre === q);
  const p = piano(stato);
  const oggi = oggiISO();
  if (params.nuova) queueMicrotask(() => { conParametri({ nuova: '' }); editorProva(ctx, nuovaProva(ctx.store.get(), q), true); });
  return h('div.vista-prove',
    intestazione({ titolo: 'Prove in itinere' },
      h('div.segmenti', { role: 'group', 'aria-label': 'Quadrimestre' },
        ['Q1', 'Q2'].map((k) => h(`button${k === q ? '.attivo' : ''}`, { type: 'button', 'aria-pressed': String(k === q), onclick: () => conParametri({ q: k, aperta: '' }) }, NOMI_Q[k]))),
      h('button.primario', { onclick: () => editorProva(ctx, nuovaProva(stato, q), true) }, 'Nuova prova')),
    prove.length ? h('div.elenco-prove', prove.map((g) => schedaProva(ctx, stato, p, g, oggi, params.aperta === g.id)))
      : h('div.vuoto', h('p', `Nessuna prova nel ${NOMI_Q[q]}.`), h('button.primario', { onclick: () => editorProva(ctx, nuovaProva(stato, q), true) }, 'Crea la prima prova')));
}

const nuovaProva = (stato, q) => ({ id: A.prossimoIdGiornata(stato, q), sottoObiettivi: { 4: [], 5: [] }, ancora: {}, tipoProva: 'pratico', strumento: '' });

function schedaProva(ctx, stato, p, g, oggi, aperta) {
  const classi = A.ordinaClassi(stato.classi);
  const stati = classi.map((c) => ({ c, ...statoProvaClasse(stato, p, g, c.codice, oggi) }));
  const date = stati.map((x) => x.data).filter(Boolean).sort();
  const svolte = stati.filter((x) => x.stato === 'svolta').length;
  const annullate = stati.filter((x) => x.stato === 'annullata').length;
  const quando = date.length ? (date[0] === date[date.length - 1] ? formatta(date[0]) : `dal ${formatta(date[0]).slice(0, 5)} al ${formatta(date[date.length - 1])}`) : 'senza data';
  return h('details.scheda.prova', { open: aperta || undefined, 'data-prova': g.id, ontoggle: (e) => { if (e.target.open) conParametri({ aperta: g.id }); } },
    h('summary',
      h('div.prova-titolo', h('strong', g.id), h('span', g.descrizione || '(senza descrizione)'), g.giochi ? h('span.segno-giochi', '★ Giochi') : null),
      h('div.prova-meta',
        h('span', A.TIPI_PROVA[g.tipoProva ?? 'pratico']),
        h('span', quando),
        h('span', `svolta da ${svolte} su ${classi.length - annullate}${annullate ? ` · annullata per ${annullate}` : ''}`))),
    h('div.prova-corpo',
      h('dl.prova-dati',
        h('dt', 'Strumento/prova'), h('dd', g.strumento || h('span.tenue', 'da scrivere')),
        h('dt', 'Obiettivi 4ª'), h('dd', obiettivi(stato, 4, g.sottoObiettivi?.['4'])),
        h('dt', 'Obiettivi 5ª'), h('dd', obiettivi(stato, 5, g.sottoObiettivi?.['5']))),
      h('div.barra',
        h('button', { onclick: () => editorProva(ctx, g, false) }, 'Modifica prova'),
        h('button', { onclick: () => rinvia(ctx, g, classi.map((c) => c.codice), 'tutte le classi') }, 'Rinvia per tutte…'),
        annullate === classi.length
          ? h('button', { onclick: () => ripristina(ctx, g, classi.map((c) => c.codice)) }, 'Ripristina per tutte')
          : h('button.pericolo', { onclick: () => annulla(ctx, g, classi.map((c) => c.codice), 'tutte le classi') }, 'Annulla per tutte…')),
      h('div.tabella-scorri', h('table.tab-prove',
        h('thead', h('tr', ['Classe', 'Data', 'Stato', 'Voti', ''].map((t) => h('th', t)))),
        h('tbody', stati.map(({ c, data, stato: st }) => {
          const { fatti, totale } = avanzamentoGiornata(stato, c.codice, g.id);
          const eccezione = g.perClasse?.[c.codice];
          return h(`tr.stato-${st.replace(' ', '-')}`,
            h('th', { scope: 'row' }, c.codice, h('small.tenue', ` ${c.plesso}`)),
            h('td', data ? formatta(data, true) : '—'),
            h('td', h('span.stato-prova', STATI[st] ?? st)),
            h('td', st === 'annullata' || !totale ? '—' : h('a', { href: `#/gestionale/registro?classe=${c.codice}&g=${g.id}` }, `${fatti}/${totale}`)),
            h('td.azioni',
              st === 'annullata' || eccezione?.data
                ? h('button', { onclick: () => ripristina(ctx, g, [c.codice]) }, st === 'annullata' ? 'Ripristina' : 'Togli il rinvio')
                : null,
              st !== 'annullata' ? h('button', { onclick: () => rinvia(ctx, g, [c.codice], c.codice) }, 'Rinvia…') : null,
              st !== 'annullata' ? h('button.pericolo', { onclick: () => annulla(ctx, g, [c.codice], c.codice) }, 'Annulla…') : null));
        }))))));
}

function rinvia(ctx, g, classi, chi) {
  const stato = ctx.store.get();
  const oggi = oggiISO();
  const input = h('input', { type: 'date', name: 'data', min: stato.anno.inizio, max: stato.anno.fine, value: oggi > stato.anno.inizio ? oggi : stato.anno.inizio, 'aria-label': 'Giorno del rinvio' });
  const errore = h('p.errore-campo', { 'aria-live': 'polite' });
  modale(`Rinvia ${g.id} · ${chi}`, h('div',
    campo('Dal giorno', input, classi.length > 1
      ? 'Ogni classe fa la prova alla sua prima lezione da questo giorno.'
      : 'Se quel giorno la classe non ha lezione, la prova va alla prima lezione successiva.'),
    g.giochi ? h('p.attenzione-testo', '★ È una prova dei Giochi: tutte le classi devono svolgerla.') : null,
    errore), {
    azioni: [{
      testo: 'Rinvia la prova', primario: true,
      azione: () => {
        try {
          ctx.store.aggiorna((s) => A.rinviaProva(s, g.id, classi, input.value));
          return true;
        } catch (e) { errore.textContent = e.message; return false; }
      }
    }]
  });
}

async function annulla(ctx, g, classi, chi) {
  const stato = ctx.store.get();
  const conVoti = stato.registrazioni.some((r) => r.giornataId === g.id && classi.includes(r.classe));
  const testo = [
    `La prova ${g.id} non si farà per ${chi}: la lezione torna libera.`,
    conVoti ? ' Ci sono già voti registrati: restano salvati e non contano finché non la ripristini.' : '',
    g.giochi ? ' Attenzione: è una prova dei Giochi, che tutte le classi devono svolgere.' : ''
  ].join('');
  if (!(await conferma(`Annullare ${g.id} per ${chi}?`, testo, 'Annulla la prova'))) return;
  prova(() => ctx.store.aggiorna((s) => A.annullaProva(s, g.id, classi)), `${g.id} annullata per ${chi}`);
}

function ripristina(ctx, g, classi) {
  prova(() => ctx.store.aggiorna((s) => A.ripristinaProva(s, g.id, classi)), `${g.id} di nuovo in sequenza`);
}

function sceltaSotto(stato, livello, valori, nome) {
  const opz = [['', '—'], ...sottoObiettiviDi(stato, livello).map((s) => [s.codice, `${s.codice} ${s.etichetta}`])];
  return h('div.riga', [0, 1, 2, 3].map((i) => select(opz, valori[i] ?? '', { name: `${nome}${i}`, 'aria-label': `Sotto-obiettivo ${i + 1} classe ${livello}ª` })));
}

/** Crea o modifica una prova: descrizione, tipo, strumento, obiettivi, quando. */
export function editorProva(ctx, g, nuova) {
  const stato = ctx.store.get();
  const form = h('form.editor-prova',
    campo('Codice', h('input', { name: 'id', value: g.id, readOnly: !nuova })),
    campo('Descrizione della prova', h('input', { name: 'descrizione', value: g.descrizione || '', size: 50 })),
    h('div.riga',
      campo('Tipo di prova', select(Object.entries(A.TIPI_PROVA), g.tipoProva ?? 'pratico', { name: 'tipoProva' })),
      campo('Strumento/prova', h('input', { name: 'strumento', value: g.strumento || '', size: 40, placeholder: 'Es. percorso a stazioni con osservazione' }),
        'Che cosa viene fatto od osservato per dare il voto.')),
    campo('Obiettivi classi 4ª (max 4)', sceltaSotto(stato, 4, g.sottoObiettivi['4'] || [], 's4_')),
    campo('Obiettivi classi 5ª (max 4)', sceltaSotto(stato, 5, g.sottoObiettivi['5'] || [], 's5_')),
    h('div.riga',
      campo('Settimana Manzoni (lunedì)', h('input', { type: 'date', name: 'aM', value: g.ancora?.Manzoni || '' })),
      campo('Settimana Boncompagni (lunedì)', h('input', { type: 'date', name: 'aB', value: g.ancora?.Boncompagni || '' }))),
    h('p.tenue', 'Senza settimana la prova va alla prima lezione utile dopo la precedente. Per un giorno preciso usa «Rinvia».'),
    h('label.spunta-giochi', h('input', { type: 'checkbox', name: 'giochi', checked: Boolean(g.giochi) }),
      h('span', h('b', 'Giochi della Gioventù'), h('small.tenue', ' · tutte le classi devono svolgerla'))),
    campo('Collegata a un progetto', select([['', 'No'], ...[...new Set(stato.progetti.map((x) => x.codice))].map((c) => [c, c])], g.progetto || '', { name: 'progetto' })));
  const leggi = () => {
    const f = form.elements;
    const lista = (pr) => [0, 1, 2, 3].map((i) => f[`${pr}${i}`].value).filter(Boolean);
    return {
      ...g, id: f.id.value.trim(), descrizione: f.descrizione.value.trim(),
      tipoProva: f.tipoProva.value, strumento: f.strumento.value.trim(),
      sottoObiettivi: { 4: lista('s4_'), 5: lista('s5_') },
      ancora: { Manzoni: f.aM.value || null, Boncompagni: f.aB.value || null },
      progetto: f.progetto.value || null,
      giochi: f.giochi.checked
    };
  };
  const azioni = [{ testo: nuova ? 'Crea la prova' : 'Salva la prova', primario: true, azione: () => Boolean(prova(() => ctx.store.aggiorna((s) => A.salvaGiornata(s, leggi())), 'Prova salvata')) }];
  if (!nuova) {
    azioni.push({
      testo: 'Elimina la prova', pericolo: true,
      azione: async () => {
        if (!(await conferma(`Eliminare ${g.id}?`, `La prova ${g.id} verrà tolta per tutte le classi. Si può solo se non ha voti registrati; altrimenti usa «Annulla».`, 'Elimina la prova'))) return false;
        return Boolean(prova(() => ctx.store.aggiorna((s) => A.eliminaGiornata(s, g.id)), 'Prova eliminata'));
      }
    });
  }
  modale(nuova ? 'Nuova prova' : `Prova ${g.id}`, form, { azioni, largo: true });
}
