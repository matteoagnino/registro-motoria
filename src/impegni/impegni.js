// Impegni oltre le lezioni: attività funzionali (circolari), uscite didattiche e gite, sostituzioni, altro.
// Un'uscita rende non svolte le lezioni coinvolte: se Matteo accompagna, tutte le sue lezioni di quel giorno
// («assente io»); se la classe esce senza di lui, la lezione di quella classe («classe assente»).
import { nuovoId } from '../dati/id.js';
import { lezioniNelPeriodo, piano } from '../dati/selettori.js';
import { aggiungiGiorni, formatta, GIORNI_LUNGHI, toDate } from '../pianificazione/date.js';
import { sessioneGiochi, nomiProve } from '../giochi/giochi.js';

export const TIPI_IMPEGNO = { funzionale: 'Attività funzionale', uscita: 'Uscita o gita', assenza: 'Mia assenza', sostituzione: 'Sostituzione', altro: 'Altro' };
const ORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;

/** Luogo da mostrare: «appartenenza» = il plesso di appartenenza scelto in Impostazioni. */
export const luogoImpegno = (stato, imp) => (imp.luogo === 'appartenenza'
  ? `${stato.impostazioni?.plessoAppartenenza ?? 'Manzoni'} (plesso di appartenenza)` : imp.luogo || '');

function valida(imp) {
  if (!TIPI_IMPEGNO[imp.tipo]) throw new Error('Tipo di impegno non valido.');
  if (!String(imp.titolo ?? '').trim()) throw new Error('Scrivi di che impegno si tratta.');
  if (imp.data != null && imp.data !== '' && !DATA.test(imp.data)) throw new Error('Data non valida.');
  for (const k of ['inizio', 'fine']) if (imp[k] && !ORA.test(imp[k])) throw new Error('Orario non valido (hh:mm).');
  if (imp.inizio && imp.fine && imp.fine <= imp.inizio) throw new Error('L\'orario di fine è prima dell\'inizio.');
  if (imp.tipo === 'uscita' && (!imp.data || !imp.classi?.length)) throw new Error('Per un\'uscita servono la data e almeno una classe.');
  if (imp.tipo === 'sostituzione' && !imp.data) throw new Error('Per una sostituzione serve la data.');
  if (imp.tipo === 'assenza' && !imp.data) throw new Error('Per un\'assenza serve la data.');
  if (imp.al && (!DATA.test(imp.al) || !imp.data || imp.al < imp.data)) throw new Error('Il giorno finale è prima di quello iniziale.');
}

const minutiDi = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));

/**
 * La lezione salta solo se l'impegno la copre tutta (es. uscita 09:30–12:30: la lezione 10:30–12:30 salta, quella
 * 08:30–10:30 si fa, anche solo in parte). Senza orario l'impegno vale per tutta la giornata.
 */
function copre(imp, l) {
  if (!imp.inizio || !imp.fine) return true;
  return minutiDi(imp.inizio) <= minutiDi(l.inizio) && minutiDi(imp.fine) >= minutiDi(l.fine);
}

/**
 * Ricalcola le lezioni non svolte che dipendono dagli impegni (gli eventi segnati a mano restano):
 * - mia assenza (anche su più giorni): le mie lezioni coperte → «assente io»;
 * - uscita con me: le lezioni coperte → «assente io», quella della classe che accompagno → «entrambi»;
 * - uscita senza di me: la lezione della classe che esce → «classe assente».
 */
export function eventiDaUscite(stato) {
  const manuali = stato.eventi.filter((e) => !e.impegnoId);
  const base = { ...stato, eventi: manuali };
  const occupate = new Set(manuali.map((e) => `${e.classe}|${e.data}`));
  const nuovi = [];
  for (const imp of (stato.impegni ?? []).filter((x) => ['uscita', 'assenza'].includes(x.tipo) && x.data)) {
    const lezioni = lezioniNelPeriodo(base, imp.data, imp.al || imp.data, { conSaltate: true }).filter((l) => copre(imp, l));
    const coinvolte = imp.tipo === 'assenza' || imp.conMe ? lezioni : lezioni.filter((l) => imp.classi.includes(l.classe));
    for (const l of coinvolte) {
      const k = `${l.classe}|${l.data}`;
      if (occupate.has(k)) continue;
      occupate.add(k);
      const propria = (imp.classi ?? []).includes(l.classe);
      let chi = 'docente';
      let motivo = imp.titolo;
      if (imp.tipo === 'uscita') {
        chi = !imp.conMe ? 'classe' : propria ? 'entrambi' : 'docente';
        motivo = !imp.conMe ? `Uscita didattica senza di me: ${imp.titolo}`
          : propria ? `Uscita didattica: ${imp.titolo}` : `Assente io: accompagno ${imp.classi.join(', ')} (${imp.titolo})`;
      }
      nuovi.push({ id: `u|${imp.id}|${l.classe}|${l.data}`, impegnoId: imp.id, classe: l.classe, data: l.data, chi, motivo });
    }
  }
  // una lezione tolta da un impegno non resta segnata come svolta
  const tolte = new Set(nuovi.map((e) => `${e.classe}|${e.data}`));
  return { ...stato, eventi: [...manuali, ...nuovi], lezioniSvolte: (stato.lezioniSvolte ?? []).filter((x) => !tolte.has(`${x.classe}|${x.data}`)) };
}

export function salvaImpegno(stato, impegno) {
  const imp = {
    tipo: 'altro', inizio: '', fine: '', luogo: '', note: '', quando: '', classi: [], conMe: true,
    facoltativo: false, ...impegno, id: impegno.id || nuovoId(), titolo: String(impegno.titolo ?? '').trim(),
    data: impegno.data || null, al: impegno.al || null, updatedAt: new Date().toISOString()
  };
  valida(imp);
  const lista = stato.impegni ?? [];
  const esiste = lista.some((x) => x.id === imp.id);
  return eventiDaUscite({ ...stato, impegni: esiste ? lista.map((x) => (x.id === imp.id ? imp : x)) : [...lista, imp] });
}

export const eliminaImpegno = (stato, id) => eventiDaUscite({ ...stato, impegni: (stato.impegni ?? []).filter((x) => x.id !== id) });

const ordine = (a, b) => (a.data ?? '9999').localeCompare(b.data ?? '9999') || (a.inizio ?? '').localeCompare(b.inizio ?? '');

/** Impegni con data tra `dal` e `al`, in ordine. */
export const impegniNelPeriodo = (stato, dal, al = dal) => (stato.impegni ?? []).filter((x) => x.data && x.data <= al && (x.al || x.data) >= dal).sort(ordine);
/** Impegni senza data (da definire). */
export const impegniDaDefinire = (stato) => (stato.impegni ?? []).filter((x) => !x.data);

/**
 * Riepilogo della settimana (lunedì → venerdì): per ogni giorno lezioni, prove e impegni; più la sessione dei Giochi.
 */
export function riepilogoSettimana(stato, lunedi) {
  const p = piano(stato);
  const giorni = [0, 1, 2, 3, 4].map((i) => {
    const d = aggiungiGiorni(lunedi, i);
    const lezioni = lezioniNelPeriodo(stato, d, d, { conSaltate: true });
    return {
      data: d,
      nome: GIORNI_LUNGHI[toDate(d).getUTCDay()],
      chiusura: stato.anno.chiusure.find((c) => d >= c.dal && d <= c.al)?.motivo ?? null,
      lezioni,
      prove: lezioni.filter((l) => l.giornataId && p[l.classe]?.giornate[l.giornataId]?.data === d).map((l) => ({ classe: l.classe, giornataId: l.giornataId })),
      impegni: impegniNelPeriodo(stato, d)
    };
  });
  const s = sessioneGiochi(stato.giochi, lunedi);
  return { lunedi, giorni, giochi: s ? `${nomiProve(stato.giochi, s.prove)} · ${s.rilevazione}ª rilevazione` : null };
}

/** Testo del riepilogo (da condividere o copiare). */
export function testoRiepilogo(stato, r) {
  const righe = [`Settimana dal ${formatta(r.lunedi)}`];
  if (r.giochi) righe.push(`Giochi: ${r.giochi}`);
  for (const g of r.giorni) {
    righe.push('', `${g.nome} ${formatta(g.data)}${g.chiusura ? ` · chiuso (${g.chiusura})` : ''}`);
    if (g.lezioni.length) righe.push(`  Lezioni: ${g.lezioni.map((l) => `${l.inizio} ${l.classe}${l.tipo === 'saltata' ? ' (non svolta)' : ''}`).join(', ')}`);
    for (const x of g.prove) righe.push(`  Prova ${x.giornataId} con ${x.classe}`);
    for (const i of g.impegni) righe.push(`  ${i.inizio ? `${i.inizio}–${i.fine} ` : ''}${i.titolo}${luogoImpegno(stato, i) ? ` · ${luogoImpegno(stato, i)}` : ''}`);
  }
  return righe.join('\n');
}

// ---------- Calendario (.ics) con promemoria: il giorno prima alle 18:00 e 1 ora prima ----------

const escICS = (t) => String(t ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const dt = (d, hm) => `${d.replace(/-/g, '')}T${hm.replace(':', '')}00`;
const minuti = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));

/** Minuti tra il giorno prima alle 18:00 e l'inizio dell'impegno (per l'avviso relativo). */
const anticipoGiornoPrima = (inizio) => 24 * 60 - 18 * 60 + minuti(inizio || '09:00');

export function esportaICS(stato, adesso = new Date()) {
  const stamp = adesso.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const righe = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Registro Motoria//Impegni//IT', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Registro Motoria · impegni'];
  for (const i of (stato.impegni ?? []).filter((x) => x.data).sort(ordine)) {
    righe.push('BEGIN:VEVENT', `UID:${i.id}@registro-motoria`, `DTSTAMP:${stamp}`);
    if (i.inizio) {
      righe.push(`DTSTART:${dt(i.data, i.inizio)}`, `DTEND:${dt(i.data, i.fine || i.inizio)}`);
    } else {
      righe.push(`DTSTART;VALUE=DATE:${i.data.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${aggiungiGiorni(i.al || i.data, 1).replace(/-/g, '')}`);
    }
    const classi = i.classi?.length ? ` (${i.classi.join(', ')})` : '';
    righe.push(`SUMMARY:${escICS(`${i.facoltativo ? '(facoltativo) ' : ''}${i.titolo}${classi}`)}`);
    if (luogoImpegno(stato, i)) righe.push(`LOCATION:${escICS(luogoImpegno(stato, i))}`);
    const desc = [TIPI_IMPEGNO[i.tipo], i.quando, i.note, i.fonte].filter(Boolean).join(' · ');
    if (desc) righe.push(`DESCRIPTION:${escICS(desc)}`);
    righe.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escICS(i.titolo)}`, `TRIGGER:-PT${anticipoGiornoPrima(i.inizio)}M`, 'END:VALARM');
    if (i.inizio) righe.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escICS(i.titolo)}`, 'TRIGGER:-PT60M', 'END:VALARM');
    righe.push('END:VEVENT');
  }
  righe.push('END:VCALENDAR');
  return righe.join('\r\n');
}
