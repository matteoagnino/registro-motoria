// Materiale formativo e didattico: documenti sul dispositivo, ricerca anche nel testo dei PDF, schede ricavate.
import { h, modale, avviso, conferma, prova, campo } from '../dom.js';
import { conParametri } from '../app.js';
import { nuovoId } from '../../dati/id.js';
import { CONTENITORE, MAX_MB, TIPI, estraiTesto, cercaDocumenti, brano, leggiFileSchede } from '../../formativo/formativo.js';
import { attivitaVisibili, nuovaAttivita, salvaAttivita, tuttiITag } from '../../attivita/attivita.js';
import { scegliFile } from '../../dati/archivio.js';
import { formatta } from '../../pianificazione/date.js';
import { intestazione } from './comuni.js';
import { editorScheda, sceltaTag } from './attivita.js';

export function vistaFormativo(ctx, { params }) {
  const corpo = h('div.elenco-formativo', h('p.tenue', 'Carico i documenti…'));
  const cerca = params.cerca ?? '';
  const disegna = async () => {
    const tutti = (await ctx.documenti.di(CONTENITORE)).sort((a, b) => (b.creatoIl ?? '').localeCompare(a.creatoIl ?? ''));
    const doc = tutti.find((d) => d.id === params.id);
    corpo.replaceChildren(doc ? dettaglio(ctx, doc) : elenco(ctx, tutti, cerca));
  };
  disegna().catch((e) => corpo.replaceChildren(h('p.violazione', `Documenti non leggibili: ${e.message}`)));
  return h('div.vista-formativo',
    intestazione({ titolo: 'Materiale formativo' },
      h('label.bottone.primario', 'Carica un documento…', h('input', {
        type: 'file', accept: 'application/pdf,image/*,text/plain', hidden: true, 'aria-label': 'Carica un documento',
        onchange: (e) => carica(ctx, e)
      }))),
    h('p.tenue', 'PDF, immagini e testi restano solo su questo dispositivo. Nei PDF si cerca anche nel testo. Le schede ricavate da un documento lo citano come fonte.'),
    corpo);
}

async function carica(ctx, e) {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  if (!TIPI.test(file.type)) return avviso('Si possono caricare PDF, immagini e file di testo.', 'errore');
  if (file.size > MAX_MB * 1024 * 1024) return avviso(`Il file supera i ${MAX_MB} MB.`, 'errore');
  avviso('Leggo il documento…');
  let testo = '';
  try { testo = await estraiTesto(file); } catch (err) { avviso(`Testo non leggibile (${err.message}): il documento si salva lo stesso.`, 'errore'); }
  const id = nuovoId();
  await ctx.documenti.aggiungi({
    id, attivitaId: CONTENITORE, nome: file.name, file, creatoIl: new Date().toISOString(),
    titolo: file.name.replace(/\.[^.]+$/, ''), tag: [], note: '', testo
  });
  avviso(testo ? 'Documento salvato, testo pronto per la ricerca' : 'Documento salvato');
  conParametri({ id });
  ctx.ridisegna();
}

function elenco(ctx, tutti, cerca) {
  const lista = cercaDocumenti(tutti, cerca);
  const campoCerca = h('input.cerca-attivita', {
    type: 'search', value: cerca, placeholder: 'Cerca nei titoli, nei tag e nel testo dei PDF…', 'aria-label': 'Cerca nel materiale formativo',
    onchange: (e) => conParametri({ cerca: e.target.value })
  });
  return h('div',
    h('div.ricerca-attivita', campoCerca),
    tutti.length === 0 ? h('div.vuoto', h('p', 'Nessun documento. Carica regolamenti, schede federali, guide didattiche…'))
      : lista.length === 0 ? h('div.vuoto', 'Nessun documento trovato.')
        : h('ul.lista-formativo', lista.map((d) => h('li.scheda',
          h('a', { href: `#/gestionale/formativo?id=${d.id}` }, h('b', d.titolo)),
          h('span.tenue', ` · ${d.nome} · ${formatta(d.creatoIl.slice(0, 10))}`),
          d.tag?.length ? h('p.tag-attivita', d.tag.map((t) => `# ${t}`).join('  ')) : null,
          cerca && brano(d.testo, cerca) ? h('p.brano', brano(d.testo, cerca)) : null))));
}

function dettaglio(ctx, d) {
  const stato = ctx.store.get();
  const url = URL.createObjectURL(d.file);
  const ricavate = attivitaVisibili(stato.attivita).filter((a) => a.documentoId === d.id);
  const archivio = {
    base: '#/gestionale/attivita', lista: () => attivitaVisibili(ctx.store.get().attivita), lezioni: () => [],
    salva: (att) => prova(() => ctx.store.aggiorna((s) => salvaAttivita(s, att)), 'Scheda salvata') !== undefined
  };
  return h('div',
    h('div.barra',
      h('a.bottone', { href: '#/gestionale/formativo' }, 'Tutti i documenti'),
      h('a.bottone', { href: url, target: '_blank', rel: 'noopener' }, 'Apri il documento'),
      h('button', { onclick: () => modificaDati(ctx, d) }, 'Titolo, tag e note…'),
      h('button.primario', {
        onclick: () => editorScheda(archivio, { ...nuovaAttivita({ nome: '' }), documentoId: d.id, scheda: { fonte: d.titolo } }, `Nuova attività da «${d.titolo}»`)
      }, 'Nuova attività da questo documento'),
      h('button.pericolo', {
        onclick: async () => {
          if (!(await conferma('Eliminare il documento?', `«${d.titolo}» viene tolto da questo dispositivo. Le schede ricavate restano.`, 'Elimina il documento'))) return;
          await ctx.documenti.elimina(d.id);
          conParametri({ id: '' });
        }
      }, 'Elimina')),
    h('div.scheda',
      h('h2', d.titolo),
      d.tag?.length ? h('p.tag-attivita', d.tag.map((t) => `# ${t}`).join('  ')) : null,
      d.note ? h('p', d.note) : null,
      h('p.tenue', d.testo ? `Testo estratto: ${d.testo.length.toLocaleString('it-IT')} caratteri, cercabile.` : 'Nessun testo estratto (immagine o PDF scansionato).')),
    h('div.scheda', h('h3', 'Schede ricavate'),
      ricavate.length ? h('ul', ricavate.map((a) => h('li', h('a', { href: `#/gestionale/attivita?id=${a.id}` }, a.nome))))
        : h('p.tenue', 'Nessuna. Crea una scheda qui sopra, oppure manda il documento a Claude: prepara le schede con disegno e tu le importi da Attività e giochi → «Importa schede».')));
}

function modificaDati(ctx, d) {
  const stato = ctx.store.get();
  const tag = sceltaTag(tuttiITag(attivitaVisibili(stato.attivita)), d.tag ?? []);
  const titolo = h('input', { value: d.titolo, size: 40 });
  const note = h('textarea', { rows: 3, value: d.note ?? '' });
  modale('Titolo, tag e note', h('div', campo('Titolo', titolo), h('div.campo', h('span.etichetta', 'Tag'), tag.el), campo('Note', note)), {
    azioni: [{
      testo: 'Salva', primario: true,
      azione: async () => {
        await ctx.documenti.aggiungi({ ...d, titolo: titolo.value.trim() || d.titolo, tag: tag.valore(), note: note.value });
        ctx.ridisegna();
        return true;
      }
    }]
  });
}

/** Attività e giochi → «Importa schede»: file preparato da Claude (skill schede-attivita). Backup prima. */
export async function importaSchede(ctx) {
  const f = await scegliFile('.json,application/json');
  if (!f) return;
  let nuove;
  try { nuove = leggiFileSchede(f.testo); } catch (e) { return avviso(e.message, 'errore'); }
  const stato = ctx.store.get();
  const esistenti = new Set(stato.attivita.map((a) => a.id));
  const n = nuove.filter((a) => !esistenti.has(a.id)).length;
  const ok = await conferma(`Importare «${f.nome}»?`, `${nuove.length} schede: ${n} nuove, ${nuove.length - n} da aggiornare. Prima viene fatto un backup.`, 'Importa le schede', false);
  if (!ok) return;
  await ctx.persistenza.aggiungiBackup(stato, `prima di importare ${f.nome}`);
  const fatto = prova(() => ctx.store.aggiorna((s) => nuove.reduce((x, a) => salvaAttivita(x, a), s)), `${nuove.length} schede importate`);
  if (fatto === undefined) avviso('Nessuna scheda importata: il file ha un errore.', 'errore');
}
