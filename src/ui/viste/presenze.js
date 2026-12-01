// Mac: appello di una lezione in una finestra (stesso elenco dell'iPad).
import { h, modale, avviso } from '../dom.js';
import { elencoAppello } from '../appello.js';
import { alunniDi } from '../../dati/azioni.js';
import { giornata } from '../../dati/selettori.js';
import { obiettiviProva } from '../../pianificazione/planner.js';
import { salvaAppello, presenzeLezione, riassuntoPresenze, appelloFatto } from '../../dati/presenze.js';
import { formatta } from '../../pianificazione/date.js';

/** Prova della lezione per la classe ({id, sottoObiettivi}) o null. */
export function provaDellaLezione(stato, l) {
  if (!l.giornataId) return null;
  const g = giornata(stato, l.giornataId);
  const cl = stato.classi.find((c) => c.codice === l.classe);
  const sottoObiettivi = g && cl ? obiettiviProva(g, cl) : [];
  return sottoObiettivi.length ? { id: g.id, sottoObiettivi } : null;
}

export function apriAppello(ctx, l) {
  const stato = ctx.store.get();
  const alunni = alunniDi(stato, l.classe).filter((a) => a.stato !== 'Ritirato');
  const prova = provaDellaLezione(stato, l);
  let chiudi = null;
  const corpo = alunni.length ? elencoAppello({
    alunni, iniziali: presenzeLezione(stato, l.classe, l.data), conProva: Boolean(prova),
    onSalva: (voci) => {
      ctx.store.aggiorna((s) => salvaAppello(s, { classe: l.classe, data: l.data, voci, giornata: prova }));
      chiudi?.();
      avviso(`${l.classe}: presenze salvate, lezione svolta`);
    }
  }) : h('p', 'Nessun alunno in questa classe.');
  chiudi = modale(`Presenze ${l.classe} · ${formatta(l.data, true)}`, corpo, { largo: true });
}

/** Bottone «Presenze» con il riassunto (per le righe delle lezioni). */
export function bottonePresenze(ctx, l, oggi) {
  if (l.data > oggi) return null;
  const stato = ctx.store.get();
  const fatto = appelloFatto(stato, l.classe, l.data);
  return h('button.bottone-presenze', {
    type: 'button', onclick: () => apriAppello(ctx, l), 'aria-label': `Presenze ${l.classe} ${l.data}`
  }, fatto ? `Presenze: ${riassuntoPresenze(presenzeLezione(stato, l.classe, l.data))}` : 'Fai l\'appello');
}
