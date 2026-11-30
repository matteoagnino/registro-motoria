// Ricerca rapida (⌘K o Ctrl+K): classi, alunni, prove, attività e azioni in un solo campo.
// Frecce su e giù per scegliere, Invio per aprire, Esc per chiudere.
import { h, modale } from './dom.js';
import { ordinaClassi } from '../dati/azioni.js';
import { attivitaVisibili } from '../attivita/attivita.js';
import { ricordaClasse } from './viste/comuni.js';
import { apriSchedaAlunno } from './viste/schedaAlunno.js';

const MAX_RISULTATI = 12;
const senzaAccenti = (x) => String(x ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const AZIONI = [
  ['Oggi', '#/gestionale/oggi'], ['Calendario', '#/gestionale/calendario'], ['Prove in itinere', '#/gestionale/prove'],
  ['Nuova prova', '#/gestionale/prove?nuova=1'], ['Lezioni non svolte', '#/gestionale/calendario?nonSvolte=1'],
  ['Giudizi per Argo', '#/gestionale/argo?modo=fine'], ['Giochi della Gioventù', '#/gestionale/giochi'],
  ['Attività e giochi', '#/gestionale/attivita'], ['Rubriche', '#/gestionale/rubriche'],
  ['Sincronizza con l\'iPad', '#/gestionale/scambio'], ['Archivio e backup', '#/gestionale/scambio'],
  ['Impostazioni', '#/gestionale/impostazioni'], ['Guida', '#/gestionale/guida'], ['Modalità campo (iPad)', '#/campo/home']
];

/** Voci cercabili, ognuna con testo, gruppo e azione. */
export function vociRicerca(stato) {
  const voci = [];
  for (const c of ordinaClassi(stato.classi)) {
    voci.push({ gruppo: 'Classe', testo: `Classe ${c.codice}`, extra: `${c.livello}ª ${c.plesso}`, href: `#/gestionale/registro?classe=${c.codice}`, classe: c.codice });
  }
  for (const a of stato.alunni.filter((x) => x.stato !== 'Ritirato')) {
    voci.push({ gruppo: 'Alunno', testo: a.cognomeNome, extra: `${a.classe} n. ${a.numero}`, alunnoId: a.id, classe: a.classe });
  }
  for (const g of stato.giornate) {
    voci.push({ gruppo: 'Prova', testo: `${g.id} ${g.descrizione || ''}`.trim(), extra: g.strumento || '', href: `#/gestionale/prove?q=${g.quadrimestre}&aperta=${g.id}` });
  }
  for (const a of attivitaVisibili(stato.attivita)) {
    voci.push({ gruppo: 'Attività', testo: a.nome, extra: (a.tag ?? []).join(', '), href: `#/gestionale/attivita?id=${a.id}` });
  }
  for (const [testo, href] of AZIONI) voci.push({ gruppo: 'Vai a', testo, href });
  return voci;
}

/** Risultati: tutte le parole devono comparire (senza accenti); prima chi comincia con la prima parola. */
export function cerca(voci, testo) {
  const parole = senzaAccenti(testo).split(/\s+/).filter(Boolean);
  if (!parole.length) return voci.filter((v) => v.gruppo === 'Vai a').slice(0, MAX_RISULTATI);
  const punteggio = (v) => {
    const t = senzaAccenti(`${v.testo} ${v.extra ?? ''} ${v.gruppo}`);
    if (!parole.every((p) => t.includes(p))) return -1;
    return senzaAccenti(v.testo).startsWith(parole[0]) ? 2 : 1;
  };
  return voci.map((v) => [v, punteggio(v)]).filter(([, p]) => p > 0)
    .sort((a, b) => b[1] - a[1]).map(([v]) => v).slice(0, MAX_RISULTATI);
}

export function apriRicerca(ctx) {
  if (document.querySelector('.modale-sfondo .ricerca-rapida')) return;
  const voci = vociRicerca(ctx.store.get());
  let risultati = cerca(voci, '');
  let scelto = 0;
  let chiudi = null;
  const elenco = h('ul.risultati-ricerca', { role: 'listbox', id: 'risultati-ricerca', 'aria-label': 'Risultati' });
  const vai = (v) => {
    chiudi?.();
    if (v.classe) ricordaClasse(v.classe);
    if (v.alunnoId) return apriSchedaAlunno(ctx, v.alunnoId);
    location.hash = v.href;
  };
  const disegna = () => {
    elenco.replaceChildren(...(risultati.length ? risultati.map((v, i) => h(`li${i === scelto ? '.scelto' : ''}`, {
      role: 'option', 'aria-selected': String(i === scelto), id: `ris-${i}`,
      onclick: () => vai(v)
    }, h('span.gruppo-ris', v.gruppo), h('b', v.testo), v.extra ? h('span.tenue', ` ${v.extra}`) : null))
      : [h('li.tenue', 'Nessun risultato')]));
    campo.setAttribute('aria-activedescendant', risultati.length ? `ris-${scelto}` : '');
  };
  const campo = h('input.campo-ricerca', {
    type: 'search', placeholder: 'Classe, alunno, prova, attività o azione…', 'aria-label': 'Cerca nel registro',
    role: 'combobox', 'aria-controls': 'risultati-ricerca', 'aria-expanded': 'true', autocomplete: 'off',
    oninput: (e) => { risultati = cerca(voci, e.target.value); scelto = 0; disegna(); },
    onkeydown: (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); scelto = Math.min(scelto + 1, risultati.length - 1); disegna(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); scelto = Math.max(scelto - 1, 0); disegna(); }
      if (e.key === 'Enter' && risultati[scelto]) { e.preventDefault(); vai(risultati[scelto]); }
    }
  });
  disegna();
  chiudi = modale('Cerca', h('div.ricerca-rapida', campo, elenco));
  campo.focus();
}

/** Scorciatoia ⌘K / Ctrl+K nel gestionale. */
export function attivaScorciatoiaRicerca(ctx) {
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && document.body.dataset.modo === 'gestionale') {
      e.preventDefault();
      apriRicerca(ctx);
    }
  });
}
