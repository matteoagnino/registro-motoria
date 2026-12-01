// File preparati da Claude (Progetto «Registro Motoria · progettazione»): schede, lezioni e impegni. Nessun dato degli
// alunni. Arrivano con «Importa da Claude» o, sul Mac, da soli dalla cartella «da-claude» dentro la cartella archivio.
import { salvaAttivita } from '../attivita/attivita.js';
import { salvaModello } from '../lezioni/lezioni.js';
import { salvaImpegno } from '../impegni/impegni.js';
import { FORMATO_SCHEDE } from './formativo.js';
import { lezioniNelPeriodo } from '../dati/selettori.js';
import { firmaSvolte, firmaUscite, firmeUscite } from '../dati/firme.js';

export const FORMATO_CLAUDE = 'registro-motoria-claude';

/** Legge un file da Claude (anche il vecchio formato con le sole schede). */
export function leggiFileClaude(testo) {
  let f;
  try { f = JSON.parse(testo); } catch { throw new Error('Il file non è leggibile.'); }
  if (f?.formato === FORMATO_SCHEDE && Array.isArray(f.attivita)) return { schede: f.attivita, lezioni: [], impegni: [], firme: null };
  if (f?.formato !== FORMATO_CLAUDE) throw new Error('Questo non è un file di Claude per Registro Motoria.');
  const lista = (k) => (Array.isArray(f[k]) ? f[k] : []);
  const firme = f.firme && typeof f.firme === 'object' ? f.firme : null;
  if (firme && !/^\d{4}-\d{2}-\d{2}$/.test(firme.fino ?? '')) throw new Error('Firme: manca la data «fino» (aaaa-mm-gg).');
  if (!lista('schede').length && !lista('lezioni').length && !lista('impegni').length && !firme) throw new Error('Il file non contiene schede, lezioni, impegni o firme.');
  return { schede: lista('schede'), lezioni: lista('lezioni'), impegni: lista('impegni'), firme };
}

/** Applica il contenuto (tutto o niente: un errore in una voce ferma l'import con un messaggio chiaro). */
export function applicaFileClaude(stato, { schede, lezioni, impegni, firme = null }) {
  let s = stato;
  const passo = (tipo, voce, fn) => {
    try { s = fn(s); } catch (e) { throw new Error(`${tipo} «${voce.nome ?? voce.titolo ?? voce.id ?? '?'}»: ${e.message}`, { cause: e }); }
  };
  for (const a of schede) passo('Scheda', a, (x) => salvaAttivita(x, a));
  for (const m of lezioni) passo('Lezione', m, (x) => salvaModello(x, { tag: [], note: '', ...m }));
  for (const i of impegni) passo('Impegno', i, (x) => salvaImpegno(x, i));
  // «firme»: segna firmate sul RE le lezioni svolte e le ore delle uscite fino a quel giorno (non le lezioni non
  // svolte: giorni di mia assenza, conferenze, lezioni tolte dalle uscite)
  if (firme) {
    const dal = s.anno.inizio;
    s = firmaUscite(firmaSvolte(s, lezioniNelPeriodo(s, dal, firme.fino, { conSaltate: true }), firme.fino), firmeUscite(s, dal, firme.fino, firme.fino), firme.fino);
  }
  return s;
}

export const descriviFileClaude = ({ schede, lezioni, impegni, firme = null }) => [
  schede.length ? `${schede.length} schede` : null, lezioni.length ? `${lezioni.length} lezioni` : null, impegni.length ? `${impegni.length} impegni` : null,
  firme ? `firme sul RE fino al ${firme.fino.split('-').reverse().join('/')}` : null
].filter(Boolean).join(', ');
