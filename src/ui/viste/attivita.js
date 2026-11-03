// Schede e disegni: archivio di percorsi, circuiti, giochi ed esercizi, ricostruibili sempre allo stesso modo.
import { h, select, modale, conferma, prova, avviso, campo as campoForm } from '../dom.js';
import { conParametri } from '../app.js';
import { svgDisegno } from '../../attivita/disegno.js';
import { TIPI_ATTIVITA, CAMPI_SCHEDA, nuovaAttivita, salvaAttivita, eliminaAttivita } from '../../attivita/attivita.js';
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

function editorScheda(ctx, att, titolo) {
  const form = h('form',
    campoForm('Nome', h('input', { name: 'nome', value: att.nome, size: 40 })),
    h('div.riga',
      campoForm('Tipo', select(TIPI_ATTIVITA, att.tipo, { name: 'tipo' })),
      campoForm('Gruppo (es. Giochi, 1° quadrimestre)', h('input', { name: 'gruppo', value: att.gruppo ?? '' })),
      campoForm('Larghezza campo (m)', h('input', { name: 'larghezza', type: 'number', min: 1, step: 0.5, value: att.disegno.larghezza })),
      campoForm('Altezza campo (m)', h('input', { name: 'altezza', type: 'number', min: 1, step: 0.5, value: att.disegno.altezza }))),
    CAMPI_SCHEDA.map(([k, nome]) => campoForm(nome, h('textarea', { name: k, rows: 3, style: { width: '100%' }, value: att.scheda?.[k] ?? '' }))));
  modale(titolo, form, {
    largo: true,
    azioni: [{
      testo: 'Salva', primario: true,
      azione: () => {
        const f = form.elements;
        const scheda = Object.fromEntries(CAMPI_SCHEDA.map(([k]) => [k, f[k].value.trim()]).filter(([, v]) => v));
        const nuova = {
          ...att, nome: f.nome.value, tipo: f.tipo.value, gruppo: f.gruppo.value.trim(), scheda,
          disegno: { ...att.disegno, larghezza: Number(f.larghezza.value), altezza: Number(f.altezza.value) }
        };
        const salvata = prova(() => ctx.store.aggiorna((s) => salvaAttivita(s, nuova)), 'Scheda salvata');
        if (salvata === undefined) return false;
        conParametri({ id: nuova.id });
        return true;
      }
    }]
  });
}

function dettaglio(ctx, att) {
  const stato = ctx.store.get();
  const disegnoSalvato = (disegno) => prova(() => ctx.store.aggiorna((s) => salvaAttivita(s, { ...att, disegno })), 'Disegno salvato') !== undefined;
  return h('div',
    intestazione(att.nome,
      h('button', { onclick: () => conParametri({ id: '' }) }, 'Tutte le attività'),
      h('button', { onclick: () => apriEditorDisegno(att, disegnoSalvato) }, 'Modifica il disegno'),
      h('button', { onclick: () => editorScheda(ctx, att, `Scheda · ${att.nome}`) }, 'Modifica la scheda'),
      h('button', { onclick: () => window.print() }, 'Stampa'),
      h('button.pericolo', {
        onclick: async () => {
          if (!(await conferma('Eliminare l\'attività?', `«${att.nome}» verrà tolta con scheda e disegno. Resta recuperabile dai backup, non i documenti allegati.`, 'Elimina'))) return;
          await Promise.all((await ctx.documenti.di(att.id)).map((d) => ctx.documenti.elimina(d.id)));
          prova(() => ctx.store.aggiorna((s) => eliminaAttivita(s, att.id)), 'Attività eliminata');
          conParametri({ id: '' });
        }
      }, 'Elimina')),
    h('div.scheda', tavola(att)),
    h('div.scheda', schedaTecnica(att, stato.giochi.penalitaSupergym), documentiAttivita(ctx, att.id)));
}

export function vistaAttivita(ctx, { params }) {
  const stato = ctx.store.get();
  const att = stato.attivita.find((a) => a.id === params.id);
  if (att) return dettaglio(ctx, att);
  const tipo = params.tipo || '';
  const lista = stato.attivita.filter((a) => !tipo || a.tipo === tipo);
  return h('div',
    intestazione('Schede e disegni',
      select([['', 'Tutti i tipi'], ...TIPI_ATTIVITA], tipo, { 'aria-label': 'Tipo di attività', onchange: (e) => conParametri({ tipo: e.target.value }) }),
      h('button.primario', { onclick: () => editorScheda(ctx, nuovaAttivita({ nome: '' }), 'Nuova attività') }, 'Nuova attività')),
    lista.length === 0 ? h('div.vuoto', 'Nessuna attività di questo tipo.') : h('div.griglia-attivita', lista.map((a) => h('a.tessera-attivita', { href: `#/gestionale/attivita?id=${a.id}` },
      tavola(a), h('strong', a.nome), h('span.tenue', [NOMI_TIPO[a.tipo], a.gruppo].filter(Boolean).join(' · '))))));
}
