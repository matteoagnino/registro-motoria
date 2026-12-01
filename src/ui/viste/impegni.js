// Impegni: attività funzionali, uscite e gite, sostituzioni; riepilogo della settimana; calendario con promemoria.
import { h, select, modale, prova, conferma, campo, avviso } from '../dom.js';
import { conParametri } from '../app.js';
import { TIPI_IMPEGNO, salvaImpegno, eliminaImpegno, impegniDaDefinire, luogoImpegno, riepilogoSettimana, testoRiepilogo, esportaICS } from '../../impegni/impegni.js';
import { ordinaClassi } from '../../dati/azioni.js';
import { scaricaTesto, marcaTemporale } from '../../dati/archivio.js';
import { formatta, lunediDi, oggiISO, aggiungiGiorni } from '../../pianificazione/date.js';
import { PLESSI } from '../../materiale/materiale.js';
import { intestazione } from './comuni.js';

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

export function vistaImpegni(ctx, { params }) {
  const stato = ctx.store.get();
  const oggi = oggiISO();
  const tipo = params.tipo || '';
  const lista = (stato.impegni ?? []).filter((x) => x.data && (!tipo || x.tipo === tipo))
    .sort((a, b) => a.data.localeCompare(b.data) || (a.inizio ?? '').localeCompare(b.inizio ?? ''));
  const perMese = new Map();
  for (const x of lista) {
    const k = x.data.slice(0, 7);
    if (!perMese.has(k)) perMese.set(k, []);
    perMese.get(k).push(x);
  }
  return h('div.vista-impegni',
    intestazione({ titolo: 'Impegni' },
      h('button', { onclick: () => scaricaTesto(`registro-motoria-impegni_${marcaTemporale()}.ics`, esportaICS(ctx.store.get()), 'text/calendar') }, 'Esporta nel calendario (.ics)'),
      h('button.primario', { onclick: () => editor(ctx, { tipo: 'funzionale', data: oggi }) }, 'Nuovo impegno')),
    h('p.tenue', 'Il file .ics si apre con Calendario (Mac, iPad) o Google Calendar: ogni impegno ha due avvisi, il giorno prima alle 18:00 e un\'ora prima. Dopo una modifica, esportalo di nuovo.'),
    riepilogo(stato, lunediDi(params.settimana || oggi)),
    h('div.barra',
      h('div.segmenti', { role: 'group', 'aria-label': 'Tipo di impegno' },
        [['', 'Tutti'], ...Object.entries(TIPI_IMPEGNO)].map(([k, t]) => h(`button${k === tipo ? '.attivo' : ''}`, {
          type: 'button', 'aria-pressed': String(k === tipo), onclick: () => conParametri({ tipo: k })
        }, t))),
      h('label.campo-in-linea', h('span', 'Plesso di appartenenza'), select(PLESSI, stato.impostazioni.plessoAppartenenza ?? 'Manzoni', {
        'aria-label': 'Plesso di appartenenza',
        onchange: (e) => prova(() => ctx.store.aggiorna((s) => ({ ...s, impostazioni: { ...s.impostazioni, plessoAppartenenza: e.target.value } })), 'Plesso di appartenenza aggiornato')
      }))),
    [...perMese].map(([mese, voci]) => h('section.scheda.mese-impegni', { 'aria-label': mese },
      h('h2', `${MESI[Number(mese.slice(5, 7)) - 1]} ${mese.slice(0, 4)}`),
      h('ul.lista-impegni', voci.map((x) => riga(ctx, stato, x, oggi))))),
    impegniDaDefinire(stato).length ? h('section.scheda', { 'aria-label': 'Da definire' }, h('h2', 'Da definire'),
      h('ul.lista-impegni', impegniDaDefinire(stato).map((x) => riga(ctx, stato, x, oggi)))) : null);
}

function riga(ctx, stato, x, oggi) {
  const svolto = x.data && x.data < oggi;
  return h(`li.impegno.tipo-${x.tipo}${svolto ? '.svolto' : ''}`,
    h('div.quando-impegno', x.data ? h('b', x.al && x.al !== x.data ? `dal ${formatta(x.data)} al ${formatta(x.al)}` : formatta(x.data, true)) : h('b', x.quando || 'Data da definire'),
      x.inizio ? h('span', `${x.inizio}${x.fine ? `–${x.fine}` : ''}`) : x.data && x.quando ? h('span.tenue', x.quando) : null),
    h('div.cosa-impegno',
      h('span.tipo-impegno', TIPI_IMPEGNO[x.tipo]), ' ', h('b', x.titolo),
      x.facoltativo ? h('span.tenue', ' · facoltativo') : null,
      x.classi?.length ? h('span', ` · ${x.classi.join(', ')}${x.tipo === 'uscita' ? (x.conMe ? ' · accompagno io' : ' · senza di me') : ''}`) : null,
      luogoImpegno(stato, x) ? h('div.tenue', luogoImpegno(stato, x)) : null,
      x.note ? h('div.tenue', x.note) : null,
      svolto ? h('div.tenue', 'Svolto') : null),
    h('button', { type: 'button', onclick: () => editor(ctx, x), 'aria-label': `Modifica ${x.titolo} ${x.data ?? ''}` }, 'Modifica'));
}

/** Riepilogo della settimana: lezioni, prove, Giochi e impegni giorno per giorno. */
export function riepilogo(stato, lunedi) {
  const r = riepilogoSettimana(stato, lunedi);
  const testo = testoRiepilogo(stato, r);
  return h('section.scheda.riepilogo-settimana', { 'aria-label': 'La tua settimana' },
    h('div.intestazione-riepilogo', h('h2', `La tua settimana dal ${formatta(lunedi).slice(0, 5)}`),
      h('div.barra',
        h('a.bottone', { href: `#/gestionale/impegni?settimana=${aggiungiGiorni(lunedi, -7)}` }, '‹'),
        h('a.bottone', { href: `#/gestionale/impegni?settimana=${aggiungiGiorni(lunedi, 7)}` }, '›'),
        h('button', {
          type: 'button',
          onclick: async () => {
            try { await navigator.clipboard.writeText(testo); avviso('Riepilogo copiato'); } catch { avviso('Copia non riuscita', 'errore'); }
          }
        }, 'Copia il testo'),
        h('button', { type: 'button', onclick: () => window.print() }, 'Stampa'))),
    r.giochi ? h('p.sessione-giochi', `★ Giochi: ${r.giochi}`) : null,
    h('div.giorni-riepilogo', r.giorni.map((g) => h('div.giorno-riepilogo',
      h('h3', `${g.nome} ${formatta(g.data).slice(0, 5)}`),
      g.chiusura ? h('p.tenue', `Chiuso: ${g.chiusura}`) : null,
      g.lezioni.length ? h('p', g.lezioni.map((l) => h(`span.lezione-breve${l.tipo === 'saltata' ? '.non-svolta' : ''}`, `${l.inizio} ${l.classe}`))) : null,
      g.prove.map((x) => h('p.prova-breve', `Prova ${x.giornataId} · ${x.classe}`)),
      g.impegni.map((i) => h(`p.impegno-breve.tipo-${i.tipo}`, `${i.inizio ? `${i.inizio} ` : ''}${i.titolo}`))))));
}

function editor(ctx, x) {
  const stato = ctx.store.get();
  const classi = new Set(x.classi ?? []);
  const f = h('form.editor-impegno',
    h('div.riga',
      campo('Tipo', select(Object.entries(TIPI_IMPEGNO), x.tipo ?? 'funzionale', { name: 'tipo' })),
      campo('Cosa', h('input', { name: 'titolo', value: x.titolo ?? '', size: 40, placeholder: 'es. Collegio docenti, Gita al museo, Sostituzione in 3B' }))),
    h('div.riga',
      campo('Giorno', h('input', { type: 'date', name: 'data', value: x.data ?? '' })),
      campo('Fino al (più giorni)', h('input', { type: 'date', name: 'al', value: x.al ?? '' })),
      campo('Dalle', h('input', { type: 'time', name: 'inizio', value: x.inizio ?? '' })),
      campo('Alle', h('input', { type: 'time', name: 'fine', value: x.fine ?? '' }))),
    campo('Se la data non c\'è ancora', h('input', { name: 'quando', value: x.quando ?? '', placeholder: 'es. entro il 31/05' })),
    campo('Dove', h('input', { name: 'luogo', value: x.luogo === 'appartenenza' ? '' : x.luogo ?? '', placeholder: x.luogo === 'appartenenza' ? 'Plesso di appartenenza' : 'es. Manzoni, Liceo Berti' })),
    h('fieldset.classi-impegno', h('legend', 'Classi (uscite e gite)'), ordinaClassi(stato.classi).map((c) => h('label', h('input', {
      type: 'checkbox', checked: classi.has(c.codice), onchange: (e) => (e.target.checked ? classi.add(c.codice) : classi.delete(c.codice))
    }), ` ${c.codice}`))),
    h('label.spunta-giochi', h('input', { type: 'checkbox', name: 'conMe', checked: x.conMe !== false }), h('span', ' Ci sono anch\'io (uscite: accompagno le classi). Con l\'orario saltano solo le lezioni coperte per intero')),
    h('label.spunta-giochi', h('input', { type: 'checkbox', name: 'facoltativo', checked: Boolean(x.facoltativo) }), h('span', ' Facoltativo')),
    campo('Note', h('textarea', { name: 'note', rows: 3, value: x.note ?? '' })));
  const errore = h('p.errore-campo', { 'aria-live': 'polite' });
  const azioni = [{
    testo: 'Salva l\'impegno', primario: true,
    azione: () => {
      const e = f.elements;
      const nuovo = {
        ...x, tipo: e.tipo.value, titolo: e.titolo.value, data: e.data.value || null, al: e.al.value || null, inizio: e.inizio.value, fine: e.fine.value,
        quando: e.quando.value.trim(), luogo: e.luogo.value.trim() || (x.luogo === 'appartenenza' ? 'appartenenza' : ''),
        classi: [...classi], conMe: e.conMe.checked, facoltativo: e.facoltativo.checked, note: e.note.value.trim()
      };
      try { ctx.store.aggiorna((s) => salvaImpegno(s, nuovo)); return true; } catch (err) { errore.textContent = err.message; return false; }
    }
  }];
  if (x.id) {
    azioni.push({
      testo: 'Elimina', pericolo: true,
      azione: async () => {
        if (!(await conferma(`Eliminare «${x.titolo}»?`, x.tipo === 'uscita' ? 'Le lezioni tolte da questa uscita tornano normali.' : 'L\'impegno viene tolto.', 'Elimina l\'impegno'))) return false;
        return prova(() => ctx.store.aggiorna((s) => eliminaImpegno(s, x.id)), 'Impegno eliminato') !== undefined;
      }
    });
  }
  modale(x.id ? 'Impegno' : 'Nuovo impegno', h('div', f, errore), { largo: true, azioni });
}
