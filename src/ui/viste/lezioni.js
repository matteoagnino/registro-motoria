// Lezioni: modelli da 4 momenti (3 attività + gioco a squadre finale), uguali nei due plessi; proposta automatica;
// uso in una settimana per tutte le classi o in una lezione; registro di dove sono state usate.
import { h, select, modale, prova, conferma, campo } from '../dom.js';
import { conParametri } from '../app.js';
import { attivitaVisibili, tuttiITag, collegaAttivita, attivitaDellaLezione } from '../../attivita/attivita.js';
import { MOMENTI, nuovoModello, salvaModello, eliminaModello, proponiLezione, usaModello, usiDelModello, modelloDellaLezione } from '../../lezioni/lezioni.js';
import { lezioniNelPeriodo } from '../../dati/selettori.js';
import { lunediDi, aggiungiGiorni, formatta, oggiISO } from '../../pianificazione/date.js';
import { intestazione } from './comuni.js';
import { sceltaTag, tavola } from './attivita.js';

const nomeAtt = (stato, id) => attivitaVisibili(stato.attivita).find((a) => a.id === id)?.nome ?? '—';

export function vistaLezioni(ctx, { params }) {
  const stato = ctx.store.get();
  const m = (stato.lezioniModelli ?? []).find((x) => x.id === params.id);
  return m ? dettaglio(ctx, m) : elenco(ctx, params);
}

function elenco(ctx, params) {
  const stato = ctx.store.get();
  const tag = (params.tag || '').split('|').filter(Boolean);
  const lista = (stato.lezioniModelli ?? []).filter((m) => tag.every((t) => (m.tag ?? []).some((x) => x.toLowerCase() === t.toLowerCase())));
  const tutti = tuttiITag([...attivitaVisibili(stato.attivita), ...(stato.lezioniModelli ?? [])]);
  return h('div.vista-lezioni',
    intestazione({ titolo: 'Lezioni' }, h('button.primario', { onclick: () => editor(ctx, nuovoModello(), true) }, 'Nuova lezione')),
    h('p.tenue', 'Ogni lezione ha quattro momenti: tre tra giochi, esercizi e percorsi, poi il gioco a squadre finale. È la stessa nei due plessi: le attività proposte usano il materiale che c\'è in tutti e due.'),
    h('nav.filtro-tag', { 'aria-label': 'Filtra le lezioni per tag' }, tutti.map((t) => {
      const attivo = tag.some((x) => x.toLowerCase() === t.toLowerCase());
      const nuovi = attivo ? tag.filter((x) => x.toLowerCase() !== t.toLowerCase()) : [...tag, t];
      return h(`a.tag${attivo ? '.attivo' : ''}`, { href: `#/gestionale/lezioni${nuovi.length ? `?tag=${nuovi.join('|')}` : ''}`, 'aria-pressed': String(attivo) }, attivo ? '✓ ' : '# ', t);
    })),
    lista.length === 0 ? h('div.vuoto', h('p', 'Nessuna lezione salvata con questi tag.'), h('button.primario', { onclick: () => editor(ctx, nuovoModello(), true) }, 'Crea una lezione'))
      : h('div.elenco-lezioni', lista.map((m) => {
        const usi = usiDelModello(stato, m.id);
        return h('a.scheda.lezione-modello', { href: `#/gestionale/lezioni?id=${m.id}` },
          h('h2', m.nome),
          m.tag?.length ? h('p.tag-attivita', m.tag.map((t) => `# ${t}`).join('  ')) : null,
          h('ol.momenti-breve', m.momenti.map((id, i) => h('li', h('span.tenue', `${MOMENTI[i]}: `), nomeAtt(stato, id)))),
          h('p.tenue', usi.length ? `Usata ${usi.length} volte · ultima il ${formatta(usi[0].data)}` : 'Non ancora usata'));
      })));
}

function dettaglio(ctx, m) {
  const stato = ctx.store.get();
  const usi = usiDelModello(stato, m.id);
  return h('div.vista-lezioni',
    intestazione({ titolo: m.nome },
      h('a.bottone', { href: '#/gestionale/lezioni' }, 'Tutte le lezioni'),
      h('button', { onclick: () => editor(ctx, m, false) }, 'Modifica la lezione'),
      h('button.primario', { onclick: () => usaInSettimana(ctx, m) }, 'Usa in una settimana…'),
      h('button', { onclick: () => window.print() }, 'Stampa'),
      h('button.pericolo', {
        onclick: async () => {
          if (!(await conferma(`Eliminare «${m.nome}»?`, 'Il modello viene tolto; le attività restano nell\'archivio e nelle lezioni in cui le hai collegate.', 'Elimina la lezione'))) return;
          prova(() => ctx.store.aggiorna((s) => eliminaModello(s, m.id)), 'Lezione eliminata');
          conParametri({ id: '' });
        }
      }, 'Elimina')),
    m.tag?.length ? h('p.tag-attivita', m.tag.map((t) => `# ${t}`).join('  ')) : null,
    h('div.momenti', m.momenti.map((id, i) => {
      const a = attivitaVisibili(stato.attivita).find((x) => x.id === id);
      return h('section.scheda.momento', { 'aria-label': MOMENTI[i] },
        h('h3', MOMENTI[i]),
        a ? [h('a', { href: `#/gestionale/attivita?id=${a.id}` }, h('b', a.nome)), tavola(a)] : h('p.tenue', 'Da scegliere'));
    })),
    m.note ? h('div.scheda', h('h3', 'Note'), h('p', m.note)) : null,
    h('div.scheda', h('h3', 'Svolta nelle lezioni'),
      usi.length ? h('p', usi.map((u) => `${formatta(u.data).slice(0, 5)} ${u.classe}`).join(' · ')) : h('p.tenue', 'Non ancora usata.')));
}

/** Editor: nome, tag, 4 momenti (scelta dall'archivio) e proposta automatica dei momenti vuoti. */
function editor(ctx, m, nuova) {
  const stato = ctx.store.get();
  const attivita = attivitaVisibili(stato.attivita);
  const tag = sceltaTag(tuttiITag([...attivita, ...(stato.lezioniModelli ?? [])]), m.tag ?? []);
  const scelte = m.momenti.map((id, i) => select([['', '— da scegliere —'], ...attivita.map((a) => [a.id, a.nome])], id ?? '', {
    'aria-label': MOMENTI[i], name: `momento${i}`
  }));
  const errore = h('p.errore-campo', { 'aria-live': 'polite' });
  const form = h('form.editor-lezione',
    campo('Nome della lezione', h('input', { name: 'nome', value: m.nome, size: 40 })),
    h('div.campo', h('span.etichetta', 'Tag (tema, argomento)'), tag.el),
    h('div.momenti-editor', scelte.map((sel, i) => campo(MOMENTI[i], sel))),
    h('button', {
      type: 'button',
      onclick: () => {
        const proposta = proponiLezione(ctx.store.get(), { tag: tag.valore(), tieni: scelte.map((x) => x.value || null) });
        proposta.forEach((id, i) => { scelte[i].value = id ?? ''; });
        errore.textContent = proposta.some((x) => !x) ? 'Per qualche momento non c\'è un\'attività adatta: aggiungine all\'archivio o togli un tag.' : '';
      }
    }, 'Proponi i momenti vuoti'),
    campo('Note', h('textarea', { name: 'note', rows: 3, value: m.note ?? '' })),
    errore);
  modale(nuova ? 'Nuova lezione' : `Lezione · ${m.nome}`, form, {
    largo: true,
    azioni: [{
      testo: 'Salva la lezione', primario: true,
      azione: () => {
        const f = form.elements;
        const nuovo = { ...m, nome: f.nome.value, tag: tag.valore(), momenti: scelte.map((x) => x.value || null), note: f.note.value.trim() };
        try {
          ctx.store.aggiorna((s) => salvaModello(s, nuovo));
          location.hash = `#/gestionale/lezioni?id=${nuovo.id}`;
          return true;
        } catch (e) { errore.textContent = e.message; return false; }
      }
    }]
  });
}

/** Collega il modello alle lezioni (e le sue attività alle lezioni, come registro). */
export function applicaModello(stato, lezioni, m) {
  let s = usaModello(stato, lezioni, m?.id ?? null);
  if (m) {
    for (const l of lezioni) {
      const gia = attivitaDellaLezione(s, l.classe, l.data);
      s = collegaAttivita(s, { classe: l.classe, data: l.data, attivitaIds: [...new Set([...gia, ...m.momenti.filter(Boolean)])] }).s;
    }
  }
  return s;
}

/** Usa la lezione in una settimana: tutte le classi (uguale nei due plessi) o solo alcune. */
function usaInSettimana(ctx, m) {
  const oggi = oggiISO();
  const input = h('input', { type: 'date', value: lunediDi(oggi), 'aria-label': 'Settimana' });
  const elenco = h('ul.lezioni-settimana');
  const scelte = new Set();
  const aggiorna = () => {
    const lun = lunediDi(input.value || oggi);
    const lezioni = lezioniNelPeriodo(ctx.store.get(), lun, aggiungiGiorni(lun, 4));
    scelte.clear();
    elenco.replaceChildren(...lezioni.map((l) => {
      const k = `${l.classe}|${l.data}`;
      scelte.add(k);
      return h('li', h('label.spunta-attivita', h('input', { type: 'checkbox', checked: true, onchange: (e) => (e.target.checked ? scelte.add(k) : scelte.delete(k)), 'aria-label': `${l.classe} ${l.data}` }),
        h('span', `${l.classe} · ${formatta(l.data, true)}`)));
    }));
  };
  input.addEventListener('change', aggiorna);
  aggiorna();
  modale(`Usa «${m.nome}»`, h('div', campo('Settimana (un giorno qualunque)', input), elenco), {
    azioni: [{
      testo: 'Usa nelle lezioni scelte', primario: true,
      azione: () => {
        const lezioni = [...scelte].map((k) => { const [classe, data] = k.split('|'); return { classe, data }; });
        return prova(() => ctx.store.aggiorna((s) => applicaModello(s, lezioni, m)), `Lezione usata in ${lezioni.length} classi`) !== undefined;
      }
    }]
  });
}

/** Riga della lezione (Oggi, Calendario): modello usato e scelta del modello. */
export function bottoneLezione(ctx, l) {
  const stato = ctx.store.get();
  const m = modelloDellaLezione(stato, l.classe, l.data);
  return h('button', {
    type: 'button', 'aria-label': `Lezione ${l.classe} ${l.data}`,
    onclick: () => {
      const modelli = stato.lezioniModelli ?? [];
      const sel = select([['', '— nessuna —'], ...modelli.map((x) => [x.id, x.nome])], m?.id ?? '', { 'aria-label': 'Lezione da usare' });
      modale(`Lezione · ${l.classe} · ${formatta(l.data, true)}`, h('div', modelli.length ? campo('Lezione', sel) : h('p.tenue', 'Nessuna lezione salvata: creale in Risorse → Lezioni.')), {
        azioni: modelli.length ? [{
          testo: 'Salva', primario: true,
          azione: () => prova(() => ctx.store.aggiorna((s) => applicaModello(s, [l], modelli.find((x) => x.id === sel.value) ?? null)), 'Lezione salvata') !== undefined
        }] : []
      });
    }
  }, m ? `Lezione: ${m.nome}` : 'Lezione…');
}

