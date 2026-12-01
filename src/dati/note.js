// Note della lezione: appunti personali di Matteo su come è andata una lezione con una classe (Mac e iPad).
// Restano solo sui suoi dispositivi; un testo vuoto resta come record per togliere la nota anche sull'altro.
export const MAX_NOTA = 4000;
export const idNota = (classe, data) => `nl|${classe}|${data}`;

export function salvaNota(s, { classe, data, testo, deviceId = 'gestionale', adesso = new Date() }) {
  if (!classe || !/^\d{4}-\d{2}-\d{2}$/.test(data || '')) throw new Error('Classe e data sono obbligatorie.');
  const t = String(testo ?? '').trim();
  if (t.length > MAX_NOTA) throw new Error(`La nota è troppo lunga (al massimo ${MAX_NOTA} caratteri).`);
  const id = idNota(classe, data);
  const lista = s.noteLezioni ?? [];
  const prima = lista.find((n) => n.id === id);
  if (!prima && !t) return { s, cambiata: null };
  if (prima && prima.testo === t) return { s, cambiata: null };
  const rec = { id, classe, data, testo: t, updatedAt: adesso.toISOString(), deviceId };
  return { s: { ...s, noteLezioni: prima ? lista.map((n) => (n.id === id ? rec : n)) : [...lista, rec] }, cambiata: id };
}

export const notaLezione = (s, classe, data) => (s.noteLezioni ?? []).find((n) => n.id === idNota(classe, data) && n.testo)?.testo ?? '';

const norm = (x) => String(x ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Note non vuote, dalla più recente; filtro per classe e per parole. */
export function elencoNote(s, { classe = '', cerca = '' } = {}) {
  const parole = norm(cerca).split(/\s+/).filter(Boolean);
  return (s.noteLezioni ?? []).filter((n) => n.testo && (!classe || n.classe === classe)
    && parole.every((p) => norm(`${n.classe} ${n.testo}`).includes(p)))
    .sort((a, b) => b.data.localeCompare(a.data) || a.classe.localeCompare(b.classe));
}
