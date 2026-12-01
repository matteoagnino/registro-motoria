// Materiale della palestra per plesso: nome, categoria, quantità, note.
import { h, select, prova, conferma } from '../dom.js';
import { conParametri } from '../app.js';
import { PLESSI, CATEGORIE, materialeDi, salvaAttrezzo, eliminaAttrezzo, copiaElenco } from '../../materiale/materiale.js';
import { intestazione } from './comuni.js';

export function vistaMateriale(ctx, { params }) {
  const stato = ctx.store.get();
  const plesso = PLESSI.includes(params.plesso) ? params.plesso : PLESSI[0];
  const altro = PLESSI.find((p) => p !== plesso);
  const lista = materialeDi(stato, plesso);
  const agg = (fn, msg) => prova(() => ctx.store.aggiorna(fn), msg);

  const nuovo = h('form.nuovo-attrezzo', {
    onsubmit: (e) => {
      e.preventDefault();
      const f = e.target.elements;
      const ok = agg((s) => salvaAttrezzo(s, { plesso, nome: f.nome.value, categoria: f.categoria.value, quantita: Number(f.quantita.value), note: f.note.value }), 'Attrezzo aggiunto');
      if (ok !== undefined) e.target.reset();
    }
  },
  h('input', { name: 'nome', placeholder: 'Nome (es. Palloni da minivolley)', 'aria-label': 'Nome dell\'attrezzo', required: true }),
  select(CATEGORIE, CATEGORIE[0], { name: 'categoria', 'aria-label': 'Categoria' }),
  h('input', { name: 'quantita', type: 'number', min: 0, max: 999, value: 1, 'aria-label': 'Quantità', style: { width: '6rem' } }),
  h('input', { name: 'note', placeholder: 'Note (stato, dove si trova…)', 'aria-label': 'Note' }),
  h('button.primario', { type: 'submit' }, 'Aggiungi attrezzo'));

  return h('div.vista-materiale',
    intestazione({ titolo: 'Materiale' },
      h('div.segmenti', { role: 'group', 'aria-label': 'Plesso' }, PLESSI.map((p) => h(`button${p === plesso ? '.attivo' : ''}`, {
        type: 'button', 'aria-pressed': String(p === plesso), onclick: () => conParametri({ plesso: p })
      }, p)))),
    h('p.tenue', 'Le attività possono indicare gli attrezzi che servono: nell\'archivio vedi subito se si possono fare in un plesso o in tutti e due.'),
    h('div.scheda', h('h2', `Nuovo attrezzo al ${plesso}`), nuovo),
    lista.length === 0
      ? h('div.vuoto', h('p', `Nessun attrezzo segnato al ${plesso}.`),
        (stato.materiale ?? []).some((m) => m.plesso === altro)
          ? h('button', { onclick: () => agg((s) => copiaElenco(s, altro, plesso), `Elenco copiato dal ${altro}: conta le quantità`) }, `Copia l'elenco dal ${altro}`) : null)
      : h('div.tabella-scorri', h('table.tab-materiale.righe-evidenziabili',
        h('thead', h('tr', ['Attrezzo', 'Categoria', 'Quantità', 'Note', ''].map((t, i) => h(i === 0 ? 'th.nome' : 'th', t)))),
        h('tbody', lista.map((m) => h('tr',
          h('td.nome', h('input', { value: m.nome, 'aria-label': `Nome ${m.nome}`, 'data-focus': `mat-n-${m.id}`, onchange: (e) => agg((s) => salvaAttrezzo(s, { ...m, nome: e.target.value })) })),
          h('td', select(CATEGORIE, m.categoria, { 'aria-label': `Categoria ${m.nome}`, onchange: (e) => agg((s) => salvaAttrezzo(s, { ...m, categoria: e.target.value })) })),
          h('td', h('input', {
            type: 'number', min: 0, max: 999, value: m.quantita, 'aria-label': `Quantità ${m.nome}`, 'data-focus': `mat-q-${m.id}`, style: { width: '6rem' },
            onchange: (e) => agg((s) => salvaAttrezzo(s, { ...m, quantita: Number(e.target.value) }))
          })),
          h('td', h('input', { value: m.note ?? '', 'aria-label': `Note ${m.nome}`, 'data-focus': `mat-o-${m.id}`, onchange: (e) => agg((s) => salvaAttrezzo(s, { ...m, note: e.target.value })) })),
          h('td', h('button.pericolo', {
            'aria-label': `Elimina ${m.nome}`,
            onclick: async () => {
              if (await conferma(`Togliere «${m.nome}»?`, `L'attrezzo viene tolto dal materiale del ${plesso}.`, 'Togli l\'attrezzo')) agg((s) => eliminaAttrezzo(s, m.id), 'Attrezzo tolto');
            }
          }, 'Togli'))))))));
}
