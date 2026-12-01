#!/usr/bin/env node
// Controlla un file di schede da importare in «Attività e giochi» (formato registro-motoria-attivita).
// Uso: node scripts/valida-schede.mjs schede.json
import { readFileSync } from 'node:fs';
import { leggiFileSchede } from '../src/formativo/formativo.js';
import { validaDisegno, TIPI_ATTIVITA, CAMPI_SCHEDA } from '../src/attivita/attivita.js';

const percorso = process.argv[2];
if (!percorso) { console.error('Uso: node scripts/valida-schede.mjs <file.json>'); process.exit(2); }
const errori = [];
let schede = [];
try { schede = leggiFileSchede(readFileSync(percorso, 'utf8')); } catch (e) { console.error(`✖ ${e.message}`); process.exit(1); }
const tipi = new Set(TIPI_ATTIVITA.map(([t]) => t));
const campi = new Set(CAMPI_SCHEDA.map(([k]) => k));
const ids = new Set();
for (const a of schede) {
  const chi = a.nome || a.id || '(senza nome)';
  if (!/^[a-z0-9-]+$/.test(a.id ?? '')) errori.push(`${chi}: id mancante o con caratteri non ammessi`);
  if (ids.has(a.id)) errori.push(`${chi}: id ripetuto`);
  ids.add(a.id);
  if (!String(a.nome ?? '').trim()) errori.push(`${chi}: nome mancante`);
  if (/\.\s*$/.test(a.nome ?? '')) errori.push(`${chi}: il nome non va chiuso con il punto`);
  if (!tipi.has(a.tipo)) errori.push(`${chi}: tipo non valido (${a.tipo})`);
  if (!Array.isArray(a.tag) || !a.tag.length) errori.push(`${chi}: servono dei tag`);
  for (const k of Object.keys(a.scheda ?? {})) if (!campi.has(k)) errori.push(`${chi}: campo della scheda sconosciuto «${k}»`);
  for (const x of a.attrezzi ?? []) if (!x.nome || !(Number.isInteger(x.quantita) && x.quantita > 0)) errori.push(`${chi}: attrezzo non valido`);
  if (a.tipo === 'gioco' && (a.tag ?? []).includes('giochi di squadra') && !(a.disegno?.elementi ?? []).some((e) => e.tipo === 'persona')) {
    errori.push(`${chi}: nel disegno di un gioco a squadre metti almeno una persona per squadra`);
  }
  try { validaDisegno(a.disegno); } catch (e) { errori.push(`${chi}: ${e.message}`); }
}
if (errori.length) { console.error(`✖ ${errori.length} problemi:\n- ${errori.join('\n- ')}`); process.exit(1); }
console.log(`✔ ${schede.length} schede valide`);
