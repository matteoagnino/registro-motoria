// Pannelli d'avviso condivisi (Oggi) e utilità della settimana.
import { h } from '../dom.js';
import { daRecuperareClasse, allertaPochiVoti, allertaGiochi } from '../../dati/selettori.js';
import { alunniDi } from '../../dati/azioni.js';
import { lunediDi, formatta, oggiISO } from '../../pianificazione/date.js';

export function settimanaIniziale(stato, oggi = oggiISO()) {
  const d = oggi < stato.anno.inizio ? stato.anno.inizio : oggi > stato.anno.fine ? stato.anno.fine : oggi;
  return lunediDi(d);
}

/** Fasce orarie distinte della settimana (stesso inizio e fine = stessa fascia), in ordine di orario. */
export function fasceOrarie(lezioni) {
  const minuti = (hhmm) => { const [o, m] = hhmm.split(':').map(Number); return o * 60 + m; };
  const chiavi = [...new Set(lezioni.map((l) => `${l.inizio}–${l.fine}`))];
  return chiavi.map((k) => {
    const [inizio, fine] = k.split('–');
    return { chiave: k, inizio, fine };
  }).sort((a, b) => minuti(a.inizio) - minuti(b.inizio) || minuti(a.fine) - minuti(b.fine));
}

/** Recuperi in sospeso di tutte le classi, con collegamento al registro della giornata. */
export function pannelloRecuperi(stato) {
  const voci = stato.classi.flatMap((c) => {
    const daRec = daRecuperareClasse(stato, c.codice);
    return alunniDi(stato, c.codice).filter((a) => daRec.has(a.id))
      .flatMap((a) => [...daRec.get(a.id)].map((gId) => ({ c, a, gId })));
  });
  if (!voci.length) return null;
  return h('details.scheda',
    h('summary', h('strong', 'Recuperi in sospeso '), h('span.badge-rec', voci.length)),
    h('ul', voci.map(({ c, a, gId }) => h('li',
      h('a', { href: `#/gestionale/registro?classe=${c.codice}&g=${gId}` }, `${c.codice} · n. ${a.numero} ${a.cognomeNome} · ${gId}`)))));
}

/** Avviso di fine quadrimestre: chi ha ancora pochi voti e quante lezioni restano per rimediare. */
/** Giochi della Gioventù: classi rimaste indietro rispetto alle altre su una giornata dei Giochi. */
export function pannelloGiochi(stato, oggi) {
  const allerte = allertaGiochi(stato, oggi);
  if (!allerte.length) return null;
  const quando = (m) => (m.data ? `prevista il ${formatta(m.data)}` : m.stato);
  return h('details.scheda.attenzione', { open: true },
    h('summary', h('strong', 'Giochi della Gioventù: '), 'classi rimaste indietro'),
    h('ul', allerte.map((a) => h('li',
      h('b', `${a.giornata.id} ${a.giornata.descrizione}`), ` — già svolta da ${a.svolte.join(', ')}; manca a `,
      a.mancanti.map((m, i) => [i ? ', ' : '', h('a', { href: `#/gestionale/calendario?vista=classe&classe=${m.classe}` }, h('b', m.classe)), ` (${quando(m)})`])))),
    h('p.tenue', 'Tutte le classi devono avere le stesse rilevazioni e le stesse opportunità per i Giochi: recupera queste giornate prima di altre prove.'));
}

export function pannelloPochiVoti(stato, oggi) {
  const a = allertaPochiVoti(stato, oggi);
  if (!a?.classi.length) return null;
  const n = a.classi.reduce((t, c) => t + c.alunni.length, 0);
  return h('details.scheda.attenzione', { open: true },
    h('summary', h('strong', `Fine del ${a.quadrimestre === 'Q1' ? '1°' : '2°'} quadrimestre tra ${a.giorni} giorni (${formatta(a.fine)}): `),
      `${n} alunni con meno di ${a.min} voti in A o B`),
    h('ul', a.classi.map((c) => h('li',
      h('a', { href: `#/gestionale/riepilogo?classe=${c.classe}&q=${a.quadrimestre}` }, h('b', c.classe)),
      ` (${c.lezioniRimaste} lezioni rimaste): `,
      c.alunni.map((x) => `n. ${x.numero} ${x.cognomeNome} (A ${x.nA}, B ${x.nB})`).join(' · ')))),
    h('p.tenue', 'Usa le lezioni rimaste per i recuperi, oppure prevedi una valutazione alternativa (scritta/orale).'));
}
