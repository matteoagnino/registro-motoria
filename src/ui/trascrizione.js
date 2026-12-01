// Trascrizione rapida dall'agenda: alunni nell'ordine del registro (lo stesso dell'agenda), per ogni obiettivo un tocco
// sul voto 5–10 (la media dei 4 indicatori già arrotondata). Finita una riga si passa da soli alla successiva.
// Serve all'iPad (campo) e al Mac (registro): cambia solo dove si salva.
import { h } from './dom.js';

const VOTI = [10, 9, 8, 7, 6, 5];
// Il salvataggio ridisegna la pagina: dopo un tocco recente la nuova griglia porta in vista la riga da fare.
let ultimoTocco = 0;
const SEGUI_MS = 1500;

/**
 * @param {{ alunni, obiettivi: Array<{codice, etichetta, nucleo}>, valore: (a, so) => number|null,
 *           imposta: (a, so, v) => void, stato: (a) => string|null }} p
 */
export function grigliaTrascrizione({ alunni, obiettivi, valore, imposta, stato }) {
  const righe = new Map();
  const segnaCorrente = (id) => {
    for (const [k, el] of righe) el.classList.toggle('corrente', k === id);
    righe.get(id)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  const completa = (a) => obiettivi.every((so) => valore(a, so) != null) || Boolean(stato(a));
  const riga = (a, i) => {
    const el = h('li.riga-trascrizione', { 'data-alunno': a.numero });
    const disegna = () => {
      el.classList.toggle('fatta', completa(a));
      el.replaceChildren(
        h('div.chi', h('span.numero', a.numero), h('span.nome', a.cognomeNome), stato(a) ? h('small.tenue', ` · ${stato(a)}`) : null),
        h('div.voti-trascrizione', obiettivi.map((so) => {
          const v = valore(a, so);
          return h('div.obiettivo-trascrizione', { role: 'group', 'aria-label': `${a.numero} ${so.codice}` },
            h(`span.obiettivo.n-${so.nucleo}`, h('i.segno-nucleo', { 'aria-hidden': 'true' }), so.codice),
            VOTI.map((n) => h(`button.voto${v === n ? '.attivo' : ''}`, {
              type: 'button', 'aria-pressed': String(v === n), 'aria-label': `${a.numero} ${so.codice} voto ${n}`, 'data-l': n,
              onclick: () => {
                ultimoTocco = Date.now();
                imposta(a, so, v === n ? null : n);
                disegna();
                // riga completa: si passa alla prossima ancora da fare
                if (completa(a)) {
                  const prossimo = alunni.slice(i + 1).find((x) => !completa(x));
                  if (prossimo) segnaCorrente(prossimo.id);
                }
              }
            }, n)));
        })));
    };
    disegna();
    el.addEventListener('click', () => segnaCorrente(a.id));
    righe.set(a.id, el);
    return el;
  };
  const lista = h('ol.lista-trascrizione', alunni.map(riga));
  const primo = alunni.find((a) => !completa(a));
  if (primo) {
    righe.get(primo.id).classList.add('corrente');
    if (Date.now() - ultimoTocco < SEGUI_MS) requestAnimationFrame(() => righe.get(primo.id)?.scrollIntoView({ block: 'center' }));
  }
  return h('div.trascrizione',
    h('p.tenue', 'Un tocco sul voto di ogni obiettivo (la media dei 4 indicatori che hai segnato in agenda). Un secondo tocco lo toglie. Assenti e altri stati si segnano nel registro.'),
    lista);
}
