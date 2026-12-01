// Appello della lezione (Mac e iPad): tutti presenti di partenza, si toccano solo assenti, ritardi e uscite.
// Le scelte restano nel componente finché non si preme «Salva presenze».
import { h } from './dom.js';
import { STATI_PRESENZA } from '../dati/presenze.js';

const SCELTE = [[null, 'Presente'], ['A', 'Assente'], ['R', 'Ritardo'], ['U', 'Uscita'], ['I', 'Infortunato'], ['P', 'A riposo']];

/**
 * @param {{ alunni: Array<{id, numero, cognomeNome, stato}>, iniziali: Map, conProva: boolean, onSalva: (voci) => void, testoSalva?: string }} p
 */
export function elencoAppello({ alunni, iniziali, conProva, onSalva, testoSalva = 'Salva presenze' }) {
  const scelte = new Map(alunni.map((a) => [a.id, { stato: iniziali.get(a.id)?.stato ?? null, ora: iniziali.get(a.id)?.ora ?? '', nota: iniziali.get(a.id)?.nota ?? '' }]));
  const riepilogo = h('p.riepilogo-appello', { 'aria-live': 'polite' });
  const errore = h('p.errore-campo', { 'aria-live': 'polite' });

  const aggiornaRiepilogo = () => {
    const n = { A: 0, R: 0, U: 0, I: 0, P: 0 };
    for (const v of scelte.values()) if (v.stato) n[v.stato] += 1;
    const presenti = alunni.filter((a) => scelte.get(a.id).stato !== 'A').length;
    riepilogo.textContent = `Presenti ${presenti} su ${alunni.length}${n.A ? ` · assenti ${n.A}` : ''}${n.R ? ` · ritardi ${n.R}` : ''}${n.U ? ` · uscite ${n.U}` : ''}${n.I ? ` · infortunati ${n.I}` : ''}${n.P ? ` · a riposo ${n.P}` : ''}`;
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
            onclick: () => { scelte.set(a.id, { stato: k, ora: ['R', 'U'].includes(k) ? v.ora : '', nota: ['I', 'P'].includes(k) ? v.nota : '' }); disegna(); aggiornaRiepilogo(); }
          }, testo))),
        v.stato === 'R' || v.stato === 'U' ? h('label.ora-appello', h('span', v.stato === 'R' ? 'Entrato alle' : 'Uscito alle'), h('input', {
          type: 'time', value: v.ora, 'aria-label': `${v.stato === 'R' ? 'Ingresso' : 'Uscita'} ${a.numero}`,
          oninput: (e) => { scelte.set(a.id, { ...scelte.get(a.id), ora: e.target.value }); }
        })) : null,
        v.stato === 'I' || v.stato === 'P' ? h('label.ora-appello', h('span', 'Nota (facoltativa, senza diagnosi)'), h('input', {
          value: v.nota, maxlength: 200, 'aria-label': `Nota ${a.numero}`, placeholder: v.stato === 'I' ? 'es. caviglia' : 'es. stanco',
          oninput: (e) => { scelte.set(a.id, { ...scelte.get(a.id), nota: e.target.value }); }
        })) : null);
    };
    disegna();
    return li;
  };

  aggiornaRiepilogo();
  return h('div.appello',
    conProva ? h('p.tenue', 'Oggi c\'è una prova: assente → AS, infortunato → INF, a riposo → RIP (recupera alla lezione successiva, ma il voto puoi darlo lo stesso). Ritardi e uscite non cambiano i voti.') : null,
    riepilogo,
    h('ol.lista-appello', alunni.map(riga)),
    errore,
    h('div.barra-appello',
      h('button.primario.grande', {
        type: 'button',
        onclick: () => {
          const voci = alunni.map((a) => ({ alunnoId: a.id, stato: scelte.get(a.id).stato, ora: scelte.get(a.id).ora || null, nota: scelte.get(a.id).nota || null }));
          try { errore.textContent = ''; onSalva(voci); } catch (e) { errore.textContent = e.message; }
        }
      }, testoSalva)));
}
