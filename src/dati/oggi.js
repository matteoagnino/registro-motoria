// Selettori della pagina Oggi: fasce orarie del giorno (con pausa pranzo) e classe in uso adesso.
import { lezioniNelPeriodo } from './selettori.js';
import { aggiungiGiorni } from '../pianificazione/date.js';

export const PAUSA_PRANZO_PREDEFINITA = { inizio: '12:30', fine: '14:30' };
const GIORNI_AVANTI = 21;

export const minuti = (hhmm) => { const [o, m] = hhmm.split(':').map(Number); return o * 60 + m; };
export const pausaPranzo = (stato) => stato.impostazioni?.pausaPranzo ?? PAUSA_PRANZO_PREDEFINITA;

/**
 * Fasce orarie della giornata scolastica: tutte quelle dell'orario settimanale (qualunque classe e giorno),
 * più la pausa pranzo, sempre presente anche se non ci sono lezioni in quella fascia. In ordine di orario.
 */
export function fasceDelGiorno(stato) {
  const pausa = pausaPranzo(stato);
  const viste = new Map();
  for (const c of stato.classi) {
    for (const l of c.lezioni ?? []) {
      const chiave = `${l.inizio}–${l.fine}`;
      if (!viste.has(chiave)) viste.set(chiave, { chiave, inizio: l.inizio, fine: l.fine, pausa: false });
    }
  }
  const chiavePausa = `${pausa.inizio}–${pausa.fine}`;
  viste.set(chiavePausa, { chiave: chiavePausa, inizio: pausa.inizio, fine: pausa.fine, pausa: true });
  return [...viste.values()].sort((a, b) => minuti(a.inizio) - minuti(b.inizio) || minuti(a.fine) - minuti(b.fine));
}

/**
 * Classe con cui si fa lezione adesso; se in questo momento non c'è lezione, quella della lezione successiva
 * (oggi più tardi o nei prossimi giorni di scuola). `null` se non ce ne sono nelle prossime tre settimane.
 * @param {{ data: string, ora: string }} adesso data ISO e ora «HH:MM»
 */
export function lezioneInUso(stato, adesso) {
  const t = minuti(adesso.ora);
  const diOggi = lezioniNelPeriodo(stato, adesso.data);
  const inCorso = diOggi.find((l) => minuti(l.inizio) <= t && t < minuti(l.fine));
  if (inCorso) return { ...inCorso, inCorso: true };
  const dopo = diOggi.find((l) => minuti(l.inizio) >= t);
  if (dopo) return { ...dopo, inCorso: false };
  for (let i = 1; i <= GIORNI_AVANTI; i++) {
    const d = aggiungiGiorni(adesso.data, i);
    if (d > stato.anno.fine) break;
    const prima = lezioniNelPeriodo(stato, d)[0];
    if (prima) return { ...prima, inCorso: false };
  }
  return null;
}

/** «Adesso» nel fuso del dispositivo, nel formato dei selettori. */
export function adessoLocale(d = new Date()) {
  const due = (n) => String(n).padStart(2, '0');
  return { data: `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`, ora: `${due(d.getHours())}:${due(d.getMinutes())}` };
}
