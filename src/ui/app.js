// Shell dell'applicazione: router a hash, layout delle due modalità, ri-render sullo store.
import { h } from './dom.js';
import { icona } from './icone.js';
import { lezioniDaConfermare } from '../dati/selettori.js';
import { oggiISO } from '../pianificazione/date.js';

export const VISTE_GESTIONALE = [
  ['oggi', 'Oggi'],
  ['calendario', 'Calendario'],
  ['prove', 'Prove in itinere'],
  ['registro', 'Registro'],
  ['riepilogo', 'Riepilogo e giudizi'],
  ['argo', 'Argo'],
  ['classi', 'Alunni'],
  ['verifica', 'Argo'],
  ['agenda', 'Calendario'],
  ['settimana', 'Calendario'],
  ['rubriche', 'Rubriche'],
  ['giochi', 'Giochi'],
  ['attivita', 'Attività e giochi'],
  ['materiale', 'Materiale'],
  ['lezioni', 'Lezioni'],
  ['formativo', 'Materiale formativo'],
  ['note', 'Note delle lezioni'],
  ['impegni', 'Impegni'],
  ['claude', 'Progettazione con Claude'],
  ['scambio', 'Archivio e backup'],
  ['impostazioni', 'Impostazioni'],
  ['guida', 'Guida']
];

export function leggiRotta(hash = location.hash) {
  const [percorso, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const [modo = '', vista = '', ...resto] = percorso.split('/').filter(Boolean);
  return { modo, vista, resto, params: Object.fromEntries(new URLSearchParams(query)) };
}

export function vai(modo, vista, params = {}) {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString();
  location.hash = `#/${modo}/${vista}${q ? `?${q}` : ''}`;
}

/** Aggiorna i parametri della rotta corrente senza cambiare vista. */
export function conParametri(patch) {
  const r = leggiRotta();
  vai(r.modo, r.vista, { ...r.params, ...patch });
}

function preservaFocus(radice, render) {
  const attivo = document.activeElement;
  const chiave = attivo?.dataset?.focus;
  const scroll = [...radice.querySelectorAll('[data-scroll]')].map((el) => [el.dataset.scroll, el.scrollLeft, el.scrollTop]);
  const y = window.scrollY;
  render();
  for (const [k, l, t] of scroll) {
    const el = radice.querySelector(`[data-scroll="${k}"]`);
    if (el) { el.scrollLeft = l; el.scrollTop = t; }
  }
  window.scrollTo(0, y);
  if (chiave) radice.querySelector(`[data-focus="${CSS.escape(chiave)}"]`)?.focus();
}

export function avviaApp(radice, ctx, { viste, vistaCampo, home, allAvvio }) {
  allAvvio?.(ctx);
  const render = () => {
    const r = leggiRotta();
    preservaFocus(radice, () => {
      radice.replaceChildren();
      if (r.modo === 'campo') {
        document.body.dataset.modo = 'campo';
        radice.append(vistaCampo(ctx, r));
        return;
      }
      if (r.modo !== 'gestionale') {
        document.body.dataset.modo = 'home';
        radice.append(home(ctx));
        return;
      }
      document.body.dataset.modo = 'gestionale';
      const vista = viste[r.vista] ? r.vista : 'oggi';
      // gli elementi entrano in cascata solo quando si cambia pagina, non a ogni aggiornamento dei dati
      const nuovaPagina = ctx.ultimaPagina !== vista;
      ctx.ultimaPagina = vista;
      radice.append(layoutGestionale(ctx, vista, () => viste[vista](ctx, r), nuovaPagina));
    });
  };
  window.addEventListener('hashchange', render);
  // Riga toccata evidenziata per tutta la larghezza: aiuta a non sbagliare riga copiando i voti.
  document.addEventListener('click', (e) => {
    const tr = e.target.closest?.('table.righe-evidenziabili tbody tr');
    if (!tr) return;
    for (const x of tr.parentElement.children) x.classList.toggle('riga-scelta', x === tr);
  });
  ctx.ridisegna = render;
  ctx.store.ascolta((_s, info) => {
    if (info?.erroreSalvataggio) ctx.statoSalvataggio = 'errore';
    render();
  });
  render();
}

const VISTE_DENSE = ['registro', 'riepilogo', 'verifica', 'argo'];
/**
 * Menu a due livelli al massimo: una voce madre (Classe, Archivio e impostazioni) mostra le sue pagine
 * sotto di sé quando una di esse è aperta.
 */
const MENU = [
  ['Ogni giorno', [{ id: 'oggi' }, { id: 'classe', nome: 'Classe', icona: 'classi', figli: ['registro', 'riepilogo', 'argo', 'classi'] },
    { id: 'prove' }, { id: 'calendario' }, { id: 'impegni' }, { id: 'note' }]],
  ['Risorse', [{ id: 'lezioni' }, { id: 'attivita' }, { id: 'materiale' }, { id: 'formativo' }, { id: 'claude' }, { id: 'giochi' }, { id: 'rubriche' }]],
  ['', [{ id: 'archivio', nome: 'Archivio e impostazioni', icona: 'impostazioni', figli: ['scambio', 'impostazioni', 'guida'] }]]
];
/** Pagina «madre» di una vista (per voce attiva, percorso in alto e vecchi indirizzi). */
const ALIAS = { verifica: 'argo', agenda: 'calendario', settimana: 'calendario' };
export function voceMadre(vista) {
  const v = ALIAS[vista] ?? vista;
  for (const [, voci] of MENU) for (const x of voci) if (x.id === v || x.figli?.includes(v)) return x;
  return null;
}
const NOMI_VISTE = Object.fromEntries(VISTE_GESTIONALE);

/** Numero di lezioni passate ancora da confermare nell'agenda (nel menu). */
function contaDaConfermare(stato) {
  const n = lezioniDaConfermare(stato, oggiISO()).length;
  return n ? h('span.conta.da-confermare', { title: `${n} lezioni da confermare` }, n) : null;
}
const LARGHEZZA_AMPIA = 1560;

/** Barra laterale nascosta: scelta salvata nel browser, altrimenti automatica sulle viste dense in finestre non ampie. */
function sidebarNascosta(vista) {
  let scelta = null;
  try { scelta = localStorage.getItem('rm-sidebar-nascosta'); } catch { /* storage non disponibile */ }
  if (scelta === '1') return true;
  if (scelta === '0') return false;
  return VISTE_DENSE.includes(vista) && window.innerWidth < LARGHEZZA_AMPIA;
}

function impostaSidebar(nascosta, ctx) {
  try { localStorage.setItem('rm-sidebar-nascosta', nascosta ? '1' : '0'); } catch { /* storage non disponibile */ }
  ctx.ridisegna();
}

function layoutGestionale(ctx, vista, contenuto, nuovaPagina = false) {
  let corpo;
  try {
    corpo = contenuto();
  } catch (e) {
    console.error(e);
    corpo = h('div.errore-vista', h('h2', 'Qualcosa non ha funzionato in questa schermata'), h('p', e.message),
      h('p', 'I dati sono al sicuro. Prova a ricaricare la pagina o a tornare a Oggi.'));
  }
  const nascosta = sidebarNascosta(vista);
  const stato = ctx.store.get();
  return h(`div.gestionale${nascosta ? '.senza-sidebar' : ''}`,
    h('nav.menu', { 'aria-label': 'Sezioni del gestionale', 'aria-hidden': nascosta ? 'true' : null, inert: nascosta || null },
      h('div.marchio', h('strong', 'Registro Motoria'), h('small', `${stato.anno.id} · I.C. Pacinotti`)),
      h('button.cerca-menu', { type: 'button', onclick: () => ctx.apriRicerca?.(), 'aria-label': 'Cerca (⌘K)' },
        icona('cerca'), h('span', 'Cerca'), h('kbd', '⌘K')),
      MENU.map(([titolo, voci]) => h('div.gruppo-menu',
        titolo ? h('h6', titolo) : h('div.separatore-menu'),
        h('ul', voci.map((x) => vocemenu(ctx, stato, x, vista))))),
      h('div.gruppo-menu', h('h6', 'iPad'), h('ul', h('li', h('a', { href: '#/campo/home' }, icona('campo'), h('span', 'Modalità campo')))))),
    h('div.area',
      h('header.toolbar',
        h('button.icona-sola', {
          onclick: () => impostaSidebar(!nascosta, ctx), title: nascosta ? 'Mostra la barra laterale' : 'Nascondi la barra laterale',
          'aria-label': nascosta ? 'Mostra la barra laterale' : 'Nascondi la barra laterale', 'aria-expanded': String(!nascosta)
        }, icona('sidebar')),
        vista !== 'oggi' ? h('a.bottone.torna-oggi', { href: '#/gestionale/oggi', 'aria-label': 'Torna a Oggi' }, icona('indietro'), 'Oggi') : null,
        percorso(ctx, stato, vista),
        h('div.spazio'),
        h('div.salvataggio', { role: 'status', title: ctx.descriviSalvataggio?.() ?? '' }, h('span.punto'), h('span.salvataggio-testo', ctx.descriviSalvataggio?.() ?? ''))),
      h(`main.contenuto${nuovaPagina ? '.entra' : ''}`, { id: 'contenuto' }, corpo)));
}

function vocemenu(ctx, stato, x, vista) {
  const reale = ALIAS[vista] ?? vista;
  const madreAttiva = x.figli?.includes(reale);
  const href = x.figli ? `#/gestionale/${x.figli[0]}` : `#/gestionale/${x.id}`;
  const attiva = x.id === reale || madreAttiva;
  return h('li',
    h(`a${attiva ? '.attivo' : ''}`, { href, 'aria-current': x.id === reale ? 'page' : null, 'aria-expanded': x.figli ? String(Boolean(madreAttiva)) : null },
      icona(x.icona ?? x.id), h('span', x.nome ?? NOMI_VISTE[x.id]),
      x.id === 'calendario' ? contaDaConfermare(stato) : null),
    x.figli && madreAttiva ? h('ul.sottomenu', x.figli.map((f) => h('li', h(`a${f === reale ? '.attivo' : ''}`, {
      href: `#/gestionale/${f}`, 'aria-current': f === reale ? 'page' : null
    }, h('span', NOMI_VISTE[f]))))) : null);
}

/** Percorso in alto, cliccabile: «Classe 5AM › Riepilogo e giudizi», «Archivio e impostazioni › Guida». */
function percorso(ctx, stato, vista) {
  const reale = ALIAS[vista] ?? vista;
  const madre = voceMadre(reale);
  if (!madre?.figli) return h('div.toolbar-titolo', NOMI_VISTE[reale]);
  const nomeMadre = madre.id === 'classe' ? `Classe ${classeRicordataCodice(stato)}` : madre.nome;
  return h('nav.toolbar-titolo.percorso', { 'aria-label': 'Sei qui' },
    h('a', { href: `#/gestionale/${madre.figli[0]}` }, nomeMadre), h('span.sep', { 'aria-hidden': 'true' }, ' › '), h('span', NOMI_VISTE[reale]));
}

function classeRicordataCodice(stato) {
  let c = null;
  try { c = localStorage.getItem('rm-classe'); } catch { /* storage non disponibile */ }
  return stato.classi.some((x) => x.codice === c) ? c : (stato.classi[0]?.codice ?? '');
}
