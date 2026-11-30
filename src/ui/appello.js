// Appello della lezione (Mac e iPad): tutti presenti di partenza, si toccano solo assenti, ritardi e uscite.
// Le scelte restano nel componente finché non si preme «Salva presenze».
import { h } from './dom.js';
import { STATI_PRESENZA } from '../dati/presenze.js';

const SCELTE = [[null, 'Presente'], ['A', 'Assente'], ['R', 'Ritardo'], ['U', 'Uscita']];

/**
 * @param {{ alunni: Array<{id, numero, cognomeNome, stato}>, iniziali: Map, conProva: boolean, onSalva: (voci) => void, testoSalva?: string }} p
 */
export function elencoAppello({ alunni, iniziali, conProva, onSalva, testoSalva = 'Salva presenze' }) {
  const scelte = new Map(alunni.map((a) => [a.id, { stato: iniziali.get(a.id)?.stato ?? null, ora: iniziali.get(a.id)?.ora ?? '' }]));
  const riepilogo = h('p.riepilogo-appello', { 'aria-live': 'polite' });
  const errore = h('p.errore-campo', { 'aria-live': 'polite' });

  const aggiornaRiepilogo = () => {
    const n = { A: 0, R: 0, U: 0 };
    for (const v of scelte.values()) if (v.stato) n[v.stato] += 1;
    const presenti = alunni.filter((a) => scelte.get(a.id).stato !== 'A').length;
    riepilogo.textContent = `Presenti ${presenti} su ${alunni.length}${n.A ? ` · assenti ${n.A}` : ''}${n.R ? ` · ritardi ${n.R}` : ''}${n.U ? ` · uscite ${n.U}` : ''}`;
  };

  const riga = (a) => {
    const li = h('li.riga-appello');
    const disegna = () => {
      const v = scelte.get(a.id);
      li.className = `riga-appello${v.stato ? ` stato-${v.stato}` : ''}`;
      li.replaceChildren(
        h('span.numero', a.numero),
        h('span.nome', a.cognomeNome, v.stato ? h('small.stato-presenza', ` · ${STATI_PRESENZA[v.stato]}`) : null),
        h('div.scelte-appello', { role: 'group', 'aria-label': `Presenza ${a.numero}` },
          SCELTE.map(([k, testo]) => h(`button${v.stato === k ? '.attivo' : ''}${k ? `.p-${k}` : '.p-presente'}`, {
            type: 'button', 'aria-pressed': String(v.stato === k),
            onclick: () => { scelte.set(a.id, { stato: k, ora: k && k !== 'A' ? v.ora : '' }); disegna(); aggiornaRiepilogo(); }
          }, testo))),
        v.stato === 'R' || v.stato === 'U' ? h('label.ora-appello', h('span', v.stato === 'R' ? 'Entrato alle' : 'Uscito alle'), h('input', {
          type: 'time', value: v.ora, 'aria-label': `${v.stato === 'R' ? 'Ingresso' : 'Uscita'} ${a.numero}`,
          oninput: (e) => { scelte.set(a.id, { ...scelte.get(a.id), ora: e.target.value }); }
        })) : null);
    };
    disegna();
    return li;
  };

  aggiornaRiepilogo();
  return h('div.appello',
    conProva ? h('p.tenue', 'Oggi c\'è una prova: chi è assente diventa AS (da recuperare). Ritardi e uscite non cambiano i voti.') : null,
    riepilogo,
    h('ol.lista-appello', alunni.map(riga)),
    errore,
    h('div.barra-appello',
      h('button.primario.grande', {
        type: 'button',
        onclick: () => {
          const voci = alunni.map((a) => ({ alunnoId: a.id, stato: scelte.get(a.id).stato, ora: scelte.get(a.id).ora || null }));
          try { errore.textContent = ''; onSalva(voci); } catch (e) { errore.textContent = e.message; }
        }
      }, testoSalva)));
}
