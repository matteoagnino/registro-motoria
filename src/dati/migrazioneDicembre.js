// Migrazione 7 → 8 (decisioni di Matteo del 2026-12-01). Ogni passo tocca i dati solo se sono ancora quelli
// iniziali o se manca ciò che aggiunge: rieseguita non cambia nulla.
import { pianificaTutte } from '../pianificazione/planner.js';
import { lunediDi, aggiungiGiorni } from '../pianificazione/date.js';
import { PROGRAMMA_GIOCHI_2026_27 } from '../giochi/giochi.js';

const ANNO = '2026/27';
const SETTIMANA_BASKET = '2026-11-30';
const QUINTE_BONCOMPAGNI_32 = ['5AB', '5BB', '5CB'];

/** Lezioni (date) di una classe nel piano, in ordine. */
const dateLezioni = (piano, codice) => (piano[codice]?.lezioni ?? []).filter((l) => l.tipo !== 'saltata').map((l) => l.data);

export function migra_7_to_8(s) {
  let out = { ...s, schemaVersion: 8 };
  if (s.anno?.id !== ANNO) return { ...out, impostazioni: { ...out.impostazioni, pianificazione: 'tabella' } };

  // 1. Palestra del Boncompagni agibile dal 30/11 (fino al 29/11 lezioni in aula).
  out.anno = {
    ...out.anno,
    vincoli: (out.anno.vincoli ?? []).map((v) => (v.tipo === 'spazio' && v.plesso === 'Boncompagni' && v.al > '2026-11-29'
      ? { ...v, al: '2026-11-29', nota: 'Palestra inagibile fino al 29/11/2026: lezioni in aula. Agibile dal 30/11/2026.' } : v))
  };

  // 2. Progetto basket al Boncompagni dal 01/12, 4 lezioni (7–8/12 già chiusi per l'Immacolata).
  out.progetti = (out.progetti ?? []).map((p) => (p.codice === 'basket' && p.plesso === 'Boncompagni' && !p.dal
    ? { ...p, dal: '2026-12-01', al: '2027-01-15', nLezioni: 4, nota: 'Progetto basket con esperto dal 01/12/2026: 4 lezioni per classe' } : p));

  // 3. Q1-G03 è un percorso motorio (non il Circuito Super Gym), per entrambi i plessi.
  out.giornate = out.giornate.map((g) => (g.id === 'Q1-G03' && /super gym/i.test(g.descrizione ?? '')
    ? { ...g, descrizione: 'Percorso motorio' } : g));

  // 4. Le date di oggi diventano il piano in tabella (Q1-G03 al Boncompagni la inserisce Matteo).
  const piano = pianificaTutte(out);
  out.giornate = out.giornate.map((g) => {
    const perClasse = { ...(g.perClasse ?? {}) };
    for (const c of out.classi) {
      if (perClasse[c.codice]?.data || perClasse[c.codice]?.annullata) continue;
      if (g.id === 'Q1-G03' && c.plesso === 'Boncompagni') continue;
      if (g.id === 'Q1-G02' && c.plesso === 'Boncompagni') continue;
      const d = piano[c.codice]?.giornate[g.id]?.data;
      if (d) perClasse[c.codice] = { ...(perClasse[c.codice] ?? {}), data: d };
    }
    return { ...g, perClasse };
  });

  // 5. Basket al Boncompagni: Q1-G02 alla 3ª lezione del progetto.
  const basket = Object.fromEntries(out.classi.filter((c) => c.plesso === 'Boncompagni').map((c) => [c.codice,
    dateLezioni(piano, c.codice).filter((d) => d >= '2026-12-01').slice(0, 4)]));
  out.giornate = out.giornate.map((g) => {
    if (g.id !== 'Q1-G02') return g;
    const perClasse = { ...(g.perClasse ?? {}) };
    for (const [codice, date] of Object.entries(basket)) if (date[2] && !perClasse[codice]?.data) perClasse[codice] = { ...(perClasse[codice] ?? {}), data: date[2] };
    return { ...g, perClasse };
  });

  // 6. Prova della settimana del 30/11: 3.1 per tutti, 3.2 per le quinte del Boncompagni (1ª lezione di basket).
  const giaFatta = out.giornate.some((g) => Object.values(g.perClasse ?? {}).some((x) => x.data && lunediDi(x.data) === SETTIMANA_BASKET && g.id !== 'Q1-G02'));
  if (!giaFatta) {
    const n = out.giornate.filter((g) => g.quadrimestre === 'Q1').map((g) => Number(g.id.slice(4)));
    const id = `Q1-G${String(Math.max(0, ...n) + 1).padStart(2, '0')}`;
    const perClasse = {};
    for (const c of out.classi) {
      const d = dateLezioni(piano, c.codice).find((x) => x >= SETTIMANA_BASKET && x <= aggiungiGiorni(SETTIMANA_BASKET, 4));
      if (!d) continue;
      perClasse[c.codice] = { data: d, ...(QUINTE_BONCOMPAGNI_32.includes(c.codice) ? { sottoObiettivi: ['3.2'] } : {}) };
    }
    out.giornate = [...out.giornate, {
      id, quadrimestre: 'Q1', descrizione: 'Osservazione 3.1 (5ª Boncompagni: 3.2) · 1ª lezione di basket al Boncompagni',
      tipoProva: 'pratico', strumento: 'Osservazione durante il gioco', sottoObiettivi: { 4: ['3.1'], 5: ['3.1'] },
      ancora: {}, progetto: null, giochi: false, perClasse
    }].sort((a, b) => a.id.localeCompare(b.id));
  }

  // 7. Giochi: i risultati 2026/27 si cancellano per sempre, ma solo dopo la conferma di Matteo nell'app;
  //    3 rilevazioni con il programma delle sessioni dal 18/01, uguale per tutte le classi.
  const conRisultati = (out.giochi?.risultati ?? []).some((r) => r.anno === ANNO);
  out.giochi = {
    ...out.giochi,
    azzeramentoDaConfermare: out.giochi?.azzeratiIl ? false : conRisultati,
    programma: out.giochi?.programma?.length ? out.giochi.programma : PROGRAMMA_GIOCHI_2026_27.map((x) => ({ ...x, prove: [...x.prove] }))
  };

  // 8. Da ora la tabella comanda le date delle prove.
  out.impostazioni = { ...out.impostazioni, pianificazione: 'tabella' };
  return out;
}
