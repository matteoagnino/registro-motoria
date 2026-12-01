// Note della lezione (Mac): finestra dalla riga della lezione e pagina con tutte le note, per classe e cercabili.
import { h, modale, prova } from '../dom.js';
import { conParametri } from '../app.js';
import { salvaNota, notaLezione, elencoNote, MAX_NOTA } from '../../dati/note.js';
import { ordinaClassi } from '../../dati/azioni.js';
import { formatta } from '../../pianificazione/date.js';
import { intestazione } from './comuni.js';

/** Campo di testo della nota (Mac e iPad). */
export function campoNota(valore) {
  return h('textarea.testo-nota', { rows: 8, maxlength: MAX_NOTA, value: valore, 'aria-label': 'Note della lezione',
    placeholder: 'Come è andata, cosa riprendere, chi seguire di più… (solo per te, resta sui tuoi dispositivi)' });
}

export function apriNota(ctx, classe, data) {
  const area = campoNota(notaLezione(ctx.store.get(), classe, data));
  modale(`Note · ${classe} · ${formatta(data, true)}`, area, {
    largo: true,
    azioni: [{
      testo: 'Salva la nota', primario: true,
      azione: () => prova(() => ctx.store.aggiorna((s) => salvaNota(s, { classe, data, testo: area.value }).s), 'Nota salvata') !== undefined
    }]
  });
  area.focus();
}

/** Bottone nella riga della lezione. */
export function bottoneNota(ctx, l) {
  const c = notaLezione(ctx.store.get(), l.classe, l.data);
  return h('button', { type: 'button', 'aria-label': `Note ${l.classe} ${l.data}`, title: c || 'Scrivi una nota sulla lezione', onclick: () => apriNota(ctx, l.classe, l.data) },
    c ? '✓ Note' : 'Note…');
}

export function vistaNote(ctx, { params }) {
  const stato = ctx.store.get();
  const classe = params.classe ?? '';
  const note = elencoNote(stato, { classe, cerca: params.cerca ?? '' });
  return h('div.vista-note',
    intestazione({ titolo: 'Note delle lezioni' }),
    h('div.barra',
      h('div.segmenti', { role: 'group', 'aria-label': 'Classe' },
        h(`button${!classe ? '.attivo' : ''}`, { type: 'button', 'aria-pressed': String(!classe), onclick: () => conParametri({ classe: '' }) }, 'Tutte'),
        ordinaClassi(stato.classi).map((c) => h(`button${c.codice === classe ? '.attivo' : ''}`, {
          type: 'button', 'aria-pressed': String(c.codice === classe), onclick: () => conParametri({ classe: c.codice })
        }, c.codice))),
      h('input.cerca-attivita', { type: 'search', value: params.cerca ?? '', placeholder: 'Cerca nelle note…', 'aria-label': 'Cerca nelle note', onchange: (e) => conParametri({ cerca: e.target.value }) })),
    note.length ? h('ul.lista-note', note.map((n) => h('li.scheda',
      h('div.testa-nota', h('b', `${n.classe} · ${formatta(n.data, true)}`),
        h('button', { type: 'button', onclick: () => apriNota(ctx, n.classe, n.data) }, 'Modifica')),
      h('p.testo', n.testo))))
      : h('div.vuoto', 'Nessuna nota. Si scrivono dalla riga della lezione, in Oggi o nel Calendario (anche sull\'iPad).'));
}
