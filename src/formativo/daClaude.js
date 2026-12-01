// File preparati da Claude (Progetto «Registro Motoria · progettazione»): schede, lezioni e impegni. Nessun dato degli
// alunni. Arrivano con «Importa da Claude» o, sul Mac, da soli dalla cartella «da-claude» dentro la cartella archivio.
import { salvaAttivita } from '../attivita/attivita.js';
import { salvaModello } from '../lezioni/lezioni.js';
import { salvaImpegno } from '../impegni/impegni.js';
import { FORMATO_SCHEDE } from './formativo.js';

export const FORMATO_CLAUDE = 'registro-motoria-claude';

/** Legge un file da Claude (anche il vecchio formato con le sole schede). */
export function leggiFileClaude(testo) {
  let f;
  try { f = JSON.parse(testo); } catch { throw new Error('Il file non è leggibile.'); }
  if (f?.formato === FORMATO_SCHEDE && Array.isArray(f.attivita)) return { schede: f.attivita, lezioni: [], impegni: [] };
  if (f?.formato !== FORMATO_CLAUDE) throw new Error('Questo non è un file di Claude per Registro Motoria.');
  const lista = (k) => (Array.isArray(f[k]) ? f[k] : []);
  if (!lista('schede').length && !lista('lezioni').length && !lista('impegni').length) throw new Error('Il file non contiene schede, lezioni o impegni.');
  return { schede: lista('schede'), lezioni: lista('lezioni'), impegni: lista('impegni') };
}

/** Applica il contenuto (tutto o niente: un errore in una voce ferma l'import con un messaggio chiaro). */
export function applicaFileClaude(stato, { schede, lezioni, impegni }) {
  let s = stato;
  const passo = (tipo, voce, fn) => {
    try { s = fn(s); } catch (e) { throw new Error(`${tipo} «${voce.nome ?? voce.titolo ?? voce.id ?? '?'}»: ${e.message}`, { cause: e }); }
  };
  for (const a of schede) passo('Scheda', a, (x) => salvaAttivita(x, a));
  for (const m of lezioni) passo('Lezione', m, (x) => salvaModello(x, { tag: [], note: '', ...m }));
  for (const i of impegni) passo('Impegno', i, (x) => salvaImpegno(x, i));
  return s;
}

export const descriviFileClaude = ({ schede, lezioni, impegni }) => [
  schede.length ? `${schede.length} schede` : null, lezioni.length ? `${lezioni.length} lezioni` : null, impegni.length ? `${impegni.length} impegni` : null
].filter(Boolean).join(', ');
