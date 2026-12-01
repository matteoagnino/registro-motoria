// Attività e giochi: archivio di percorsi, circuiti, giochi ed esercizi con tag, ricerca, scheda e disegno.
// Gli stessi componenti servono il Mac e l'iPad (cambia solo dove si salva: `archivio`).
import { h, select, modale, conferma, prova, avviso, campo as campoForm } from '../dom.js';
import { svgDisegno } from '../../attivita/disegno.js';
import {
  TIPI_ATTIVITA, CAMPI_SCHEDA, nuovaAttivita, salvaAttivita, eliminaAttivita, attivitaVisibili, tuttiITag, cercaAttivita,
  normalizzaTag, lezioniDellAttivita, attivitaDellaLezione, collegaAttivita
} from '../../attivita/attivita.js';
import { formatta } from '../../pianificazione/date.js';
import { PLESSI, mancanze, fattibile, nomiAttrezzi } from '../../materiale/materiale.js';
import { nuovoId } from '../../dati/id.js';
import { intestazione } from './comuni.js';
import { apriEditorDisegno } from './editorDisegno.js';

const NOMI_TIPO = Object.fromEntries(TIPI_ATTIVITA);
const MAX_DOCUMENTO_MB = 40;
const TIPI_DOCUMENTO = /^(application\/pdf|image\/)/;

/** Tavola SVG di un'attività: i testi passano dall'escape di svgDisegno. */
export function tavola(att, opzioni = {}) {
  const el = h('div.tavola');
  el.innerHTML = svgDisegno(att.disegno, { titolo: att.nome, sottotitolo: [NOMI_TIPO[att.tipo], att.gruppo].filter(Boolean).join(' · '), ...opzioni });
  return el;
}

/** Testo della scheda tecnica, con le penalità della prova se ne ha. */
export function schedaTecnica(att, penalita = []) {
  const voci = CAMPI_SCHEDA.filter(([k]) => att.scheda?.[k]);
  return h('div.scheda-tecnica',
    voci.length ? voci.map(([k, nome]) => [h('h3', nome), h('p', att.scheda[k])]) : h('p.tenue', 'Scheda ancora da compilare.'),
    att.proveGiochi === 'supergym' && penalita.length ? [
      h('h3', 'Penalità'),
      h('div.tabella-scorri', h('table',
        h('thead', h('tr', ['Stazione', 'Errore', 'Secondi'].map((t) => h('th', t)))),
        h('tbody', penalita.map((p) => h('tr', h('td', p.stazione), h('td', p.errore), h('td.num', `+${p.secondi}`))))))] : null);
}

/** Documenti allegati: PDF e immagini, salvati su questo dispositivo. */
export function documentiAttivita(ctx, attivitaId) {
  const elenco = h('ul.elenco-documenti');
  const url = [];
  const aggiorna = async () => {
    const lista = await ctx.documenti.di(attivitaId);
    url.splice(0).forEach((u) => URL.revokeObjectURL(u));
    elenco.replaceChildren(...(lista.length ? lista.map((d) => {
      const u = URL.createObjectURL(d.file);
      url.push(u);
      return h('li',
        h('a', { href: u, target: '_blank', rel: 'noopener' }, d.nome),
        h('button', {
          'aria-label': `Elimina ${d.nome}`,
          onclick: async () => {
            if (!(await conferma('Eliminare il documento?', `«${d.nome}» verrà tolto da questo dispositivo.`, 'Elimina'))) return;
            await ctx.documenti.elimina(d.id);
            await aggiorna();
          }
        }, 'Elimina'));
    }) : [h('li.tenue', 'Nessun documento su questo dispositivo.')]));
  };
  const allega = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!TIPI_DOCUMENTO.test(file.type)) return avviso('Si possono allegare solo PDF e immagini.', 'errore');
    if (file.size > MAX_DOCUMENTO_MB * 1024 * 1024) return avviso(`Il file supera i ${MAX_DOCUMENTO_MB} MB.`, 'errore');
    try {
      await ctx.documenti.aggiungi({ id: nuovoId(), attivitaId, nome: file.name, file, creatoIl: new Date().toISOString() });
      await aggiorna();
      avviso('Documento allegato');
    } catch (err) {
      avviso(`Documento non salvato: ${err.message}`, 'errore');
    }
  };
  aggiorna().catch((err) => avviso(`Documenti non leggibili: ${err.message}`, 'errore'));
  return h('div.no-stampa', h('h3', 'Documenti originali'),
    h('p.tenue', 'Restano su questo dispositivo, fuori dall\'archivio e dal pacchetto.'),
    elenco,
    h('label.bottone', 'Allega PDF o immagine…', h('input', { type: 'file', accept: 'application/pdf,image/*', hidden: true, 'aria-label': 'Allega PDF o immagine', onchange: allega })));
}

/** Scelta dei tag: quelli già usati (e quelli iniziali) a un tocco, più un tag nuovo scritto a mano. */
export function sceltaTag(tutti, scelti) {
  const scelta = new Set(scelti.map((t) => t.toLowerCase()));
  const voci = [...tutti];
  const elenco = h('div.tag-scelta', { role: 'group', 'aria-label': 'Tag' });
  const disegna = () => elenco.replaceChildren(...voci.map((t) => h(`button.tag${scelta.has(t.toLowerCase()) ? '.attivo' : ''}`, {
    type: 'button', 'aria-pressed': String(scelta.has(t.toLowerCase())),
    onclick: () => { const k = t.toLowerCase(); if (scelta.has(k)) scelta.delete(k); else scelta.add(k); disegna(); }
  }, scelta.has(t.toLowerCase()) ? '✓ ' : '', t)));
  const nuovo = h('input', { placeholder: 'Nuovo tag', 'aria-label': 'Nuovo tag', maxlength: 40 });
  const aggiungi = () => {
    const t = normalizzaTag(nuovo.value);
    if (!t) return;
    if (!voci.some((x) => x.toLowerCase() === t.toLowerCase())) voci.push(t);
    scelta.add(t.toLowerCase());
    nuovo.value = '';
    disegna();
  };
  nuovo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); aggiungi(); } });
  disegna();
  return {
    el: h('div.campo-tag', elenco, h('div.riga', nuovo, h('button', { type: 'button', onclick: aggiungi }, 'Aggiungi tag'))),
    valore: () => voci.filter((t) => scelta.has(t.toLowerCase()))
  };
}

/**
 * Editor della scheda (Mac e iPad). `archivio`: { lista, salva(att) → bool, base } con `base` l'indirizzo dell'archivio.
 */
/** Attrezzi che servono: righe nome + quantità; i nomi si scelgono tra quelli del materiale dei plessi. */
function sceltaAttrezzi(nomi, iniziali) {
  const idLista = `attrezzi-${Math.random().toString(36).slice(2, 8)}`;
  const righe = h('div.righe-attrezzi');
  const riga = (x = { nome: '', quantita: 1 }) => {
    const r = h('div.riga-attrezzo',
      h('input.nome-attrezzo', { value: x.nome, list: idLista, placeholder: 'Attrezzo', 'aria-label': 'Attrezzo che serve' }),
      h('input.quantita-attrezzo', { type: 'number', min: 1, max: 999, value: x.quantita, 'aria-label': 'Quanti ne servono', style: { width: '5.5rem' } }),
      h('button', { type: 'button', 'aria-label': 'Togli questo attrezzo', onclick: () => r.remove() }, 'Togli'));
    righe.append(r);
  };
  (iniziali?.length ? iniziali : []).forEach(riga);
  return {
    el: h('div.campo-attrezzi', h('datalist', { id: idLista }, nomi.map((n) => h('option', { value: n }))), righe,
      h('button', { type: 'button', onclick: () => riga() }, 'Aggiungi un attrezzo')),
    valore: () => [...righe.querySelectorAll('.riga-attrezzo')].map((r) => ({
      nome: r.querySelector('.nome-attrezzo').value, quantita: Number(r.querySelector('.quantita-attrezzo').value)
    }))
  };
}

export function editorScheda(archivio, att, titolo) {
  const tag = sceltaTag(tuttiITag(archivio.lista()), att.tag ?? []);
  const attrezzi = sceltaAttrezzi(archivio.nomiAttrezzi?.() ?? [], att.attrezzi);
  const form = h('form',
    campoForm('Nome', h('input', { name: 'nome', value: att.nome, size: 40 })),
    h('div.riga',
      campoForm('Tipo', select(TIPI_ATTIVITA, att.tipo, { name: 'tipo' })),
      campoForm('Gruppo (es. Giochi, 1° quadrimestre)', h('input', { name: 'gruppo', value: att.gruppo ?? '' })),
      campoForm('Larghezza campo (m)', h('input', { name: 'larghezza', type: 'number', min: 1, step: 0.5, value: att.disegno.larghezza })),
      campoForm('Altezza campo (m)', h('input', { name: 'altezza', type: 'number', min: 1, step: 0.5, value: att.disegno.altezza }))),
    h('div.campo', h('span.etichetta', 'Tag (per ritrovarla per argomento)'), tag.el),
    h('div.campo', h('span.etichetta', 'Attrezzi che servono'), attrezzi.el),
    CAMPI_SCHEDA.map(([k, nome]) => campoForm(nome, h('textarea', { name: k, rows: 3, style: { width: '100%' }, value: att.scheda?.[k] ?? '' }))));
  modale(titolo, form, {
    largo: true,
    azioni: [{
      testo: 'Salva la scheda', primario: true,
      azione: () => {
        const f = form.elements;
        const scheda = Object.fromEntries(CAMPI_SCHEDA.map(([k]) => [k, f[k].value.trim()]).filter(([, v]) => v));
        const nuova = {
          ...att, nome: f.nome.value, tipo: f.tipo.value, gruppo: f.gruppo.value.trim(), scheda, tag: tag.valore(), attrezzi: attrezzi.valore(),
          disegno: { ...att.disegno, larghezza: Number(f.larghezza.value), altezza: Number(f.altezza.value) }
        };
        if (!archivio.salva(nuova)) return false;
        location.hash = `${archivio.base}${archivio.base.includes('?') ? '&' : '?'}id=${nuova.id}`;
        return true;
      }
    }]
  });
}

/** Dove è stata proposta: «12/11 4AM · 19/11 5BB». */
function proposta(archivio, att) {
  const lezioni = archivio.lezioni(att.id);
  return h('div.proposta-in',
    h('h3', 'Proposta nelle lezioni'),
    lezioni.length ? h('p', lezioni.map((l) => `${formatta(l.data).slice(0, 5)} ${l.classe}`).join(' · '))
      : h('p.tenue', 'Non ancora collegata a una lezione: si collega da Oggi, dal Calendario o dall\'iPad.'));
}

export function dettaglioAttivita(ctx, archivio, att, testa) {
  const disegnoSalvato = (disegno) => archivio.salva({ ...att, disegno });
  return h('div',
    testa(att.nome,
      h('a.bottone', { href: archivio.base }, 'Tutte le attività'),
      h('button', { onclick: () => apriEditorDisegno(att, disegnoSalvato) }, 'Modifica il disegno'),
      h('button', { onclick: () => editorScheda(archivio, att, `Scheda · ${att.nome}`) }, 'Modifica la scheda'),
      h('button', { onclick: () => window.print() }, 'Stampa'),
      h('button.pericolo', {
        onclick: async () => {
          if (!(await conferma('Eliminare l\'attività?', `«${att.nome}» verrà tolta con scheda e disegno, anche dall'altro dispositivo alla prossima sincronizzazione. Resta recuperabile dai backup, non i documenti allegati.`, 'Elimina l\'attività'))) return;
          await Promise.all((await ctx.documenti.di(att.id)).map((d) => ctx.documenti.elimina(d.id)));
          archivio.elimina(att.id);
          location.hash = archivio.base;
        }
      }, 'Elimina')),
    att.tag?.length ? h('p.tag-attivita', att.tag.map((t) => h('span.tag', `# ${t}`))) : null,
    archivio.disponibilita ? archivio.disponibilita(att) : null,
    h('div.scheda', tavola(att)),
    h('div.scheda', schedaTecnica(att, archivio.penalita), proposta(archivio, att), documentiAttivita(ctx, att.id)));
}

/** Elenco con ricerca per testo e per tag (filtra subito, senza ridisegnare la pagina). */
export function elencoAttivita(archivio, params, testa) {
  const lista = archivio.lista();
  const tipo = params.tipo || '';
  const tagScelti = (params.tag || '').split('|').filter(Boolean);
  const dove = params.dove || '';
  const filtrate = cercaAttivita(lista.filter((a) => (!tipo || a.tipo === tipo) && (!dove || !archivio.fattibile || archivio.fattibile(a, dove))), { tag: tagScelti });
  const conTag = (t) => {
    const k = t.toLowerCase();
    const nuovi = tagScelti.some((x) => x.toLowerCase() === k) ? tagScelti.filter((x) => x.toLowerCase() !== k) : [...tagScelti, t];
    const q = new URLSearchParams({ ...(tipo ? { tipo } : {}), ...(nuovi.length ? { tag: nuovi.join('|') } : {}) }).toString();
    return `${archivio.base}${q ? `${archivio.base.includes('?') ? '&' : '?'}${q}` : ''}`;
  };
  const carte = filtrate.map((a) => h('a.tessera-attivita', { href: `${archivio.base}${archivio.base.includes('?') ? '&' : '?'}id=${a.id}`, 'data-id': a.id },
    tavola(a), h('strong', a.nome), h('span.tenue', [NOMI_TIPO[a.tipo], a.gruppo].filter(Boolean).join(' · ')),
    a.tag?.length ? h('span.tag-attivita', a.tag.map((t) => `# ${t}`).join('  ')) : null));
  const nessuno = h('div.vuoto', { hidden: true }, 'Nessuna attività trovata. Prova con meno parole o togli un tag.');
  const cerca = h('input.cerca-attivita', {
    type: 'search', placeholder: 'Cerca per nome, argomento, materiale…', 'aria-label': 'Cerca attività',
    oninput: (e) => {
      const trovate = new Set(cercaAttivita(filtrate, { testo: e.target.value }).map((a) => a.id));
      for (const c of carte) c.hidden = !trovate.has(c.dataset.id);
      nessuno.hidden = trovate.size > 0;
    }
  });
  return h('div.archivio-attivita',
    testa('Attività e giochi',
      select([['', 'Tutti i tipi'], ...TIPI_ATTIVITA], tipo, { 'aria-label': 'Tipo di attività', onchange: (e) => { location.hash = `${archivio.base}${archivio.base.includes('?') ? '&' : '?'}tipo=${e.target.value}`; } }),
      archivio.fattibile ? select([['', 'In qualunque plesso'], ['entrambi', 'Fattibili in tutti e due'], ['Manzoni', 'Fattibili al Manzoni'], ['Boncompagni', 'Fattibili al Boncompagni']], dove, {
        'aria-label': 'Fattibili con il materiale', onchange: (e) => { location.hash = `${archivio.base}${archivio.base.includes('?') ? '&' : '?'}dove=${e.target.value}`; }
      }) : null,
      archivio.importa ? h('button', { onclick: archivio.importa }, 'Importa schede…') : null,
      h('button.primario', { onclick: () => editorScheda(archivio, nuovaAttivita({ nome: '' }), 'Nuova attività') }, 'Nuova attività')),
    h('div.ricerca-attivita',
      cerca,
      h('nav.filtro-tag', { 'aria-label': 'Filtra per tag' }, tuttiITag(lista).map((t) => {
        const attivo = tagScelti.some((x) => x.toLowerCase() === t.toLowerCase());
        return h(`a.tag${attivo ? '.attivo' : ''}`, { href: conTag(t), 'aria-pressed': String(attivo) }, attivo ? '✓ ' : '# ', t);
      }))),
    filtrate.length === 0 ? h('div.vuoto', 'Nessuna attività con questi filtri.') : [h('div.griglia-attivita', carte), nessuno]);
}

/** Archivio sul Mac. */
function archivioMac(ctx) {
  return {
    base: '#/gestionale/attivita',
    lista: () => attivitaVisibili(ctx.store.get().attivita),
    lezioni: (id) => lezioniDellAttivita(ctx.store.get(), id),
    penalita: ctx.store.get().giochi.penalitaSupergym,
    salva: (att) => prova(() => ctx.store.aggiorna((s) => salvaAttivita(s, att)), 'Scheda salvata') !== undefined,
    elimina: (id) => prova(() => ctx.store.aggiorna((s) => eliminaAttivita(s, id)), 'Attività eliminata'),
    nomiAttrezzi: () => nomiAttrezzi(ctx.store.get()),
    fattibile: (a, dove) => fattibile(ctx.store.get(), a, dove),
    disponibilita: (att) => disponibilita(ctx.store.get(), att),
    importa: () => import('./formativo.js').then((m) => m.importaSchede(ctx))
  };
}

/** Attrezzi che servono e se ci sono in ciascun plesso. */
function disponibilita(stato, att) {
  if (!att.attrezzi?.length) return null;
  return h('div.scheda.disponibilita',
    h('h3', 'Attrezzi'),
    h('p', att.attrezzi.map((x) => `${x.quantita} ${x.nome}`).join(' · ')),
    h('ul', PLESSI.map((p) => {
      const manca = mancanze(stato, att, p);
      return h(`li${manca.length ? '.manca' : '.ok'}`, h('b', `${p}: `),
        manca.length ? `mancano ${manca.map((m) => `${m.serve - m.ci} ${m.nome}`).join(', ')}` : '✓ c\'è tutto');
    })));
}

export function vistaAttivita(ctx, { params }) {
  const archivio = archivioMac(ctx);
  const att = archivio.lista().find((a) => a.id === params.id);
  const testa = (titolo, ...controlli) => intestazione(titolo, ...controlli);
  return att ? dettaglioAttivita(ctx, archivio, att, testa) : elencoAttivita(archivio, params, testa);
}

/** Scelta delle attività proposte in una lezione (Mac e iPad): ricerca e spunte, poi «Salva». */
export function sceltaAttivitaLezione(lista, scelte, onSalva) {
  const sel = new Set(scelte);
  const righe = lista.map((a) => {
    const li = h('li', h('label.spunta-attivita', h('input', {
      type: 'checkbox', checked: sel.has(a.id), 'aria-label': a.nome,
      onchange: (e) => (e.target.checked ? sel.add(a.id) : sel.delete(a.id))
    }), h('span', h('b', a.nome), a.tag?.length ? h('small.tenue', `  # ${a.tag.join('  # ')}`) : null)));
    li.dataset.id = a.id;
    return li;
  });
  const cerca = h('input.cerca-attivita', {
    type: 'search', placeholder: 'Cerca…', 'aria-label': 'Cerca attività',
    oninput: (e) => {
      const ok = new Set(cercaAttivita(lista, { testo: e.target.value }).map((a) => a.id));
      for (const li of righe) li.hidden = !ok.has(li.dataset.id);
    }
  });
  return h('div.scelta-attivita',
    cerca,
    lista.length ? h('ul.lista-scelta-attivita', righe) : h('p.tenue', 'L\'archivio è vuoto: crea le attività in «Attività e giochi».'),
    h('div.barra-appello', h('button.primario.grande', { type: 'button', onclick: () => onSalva([...sel]) }, 'Salva le attività della lezione')));
}

/** Mac: finestra per collegare attività a una lezione. */
export function apriAttivitaLezione(ctx, l) {
  const stato = ctx.store.get();
  let chiudi = null;
  const corpo = sceltaAttivitaLezione(attivitaVisibili(stato.attivita), attivitaDellaLezione(stato, l.classe, l.data), (ids) => {
    prova(() => ctx.store.aggiorna((s) => collegaAttivita(s, { classe: l.classe, data: l.data, attivitaIds: ids }).s), 'Attività della lezione salvate');
    chiudi?.();
  });
  chiudi = modale(`Attività proposte · ${l.classe} · ${formatta(l.data, true)}`, corpo, { largo: true });
}
