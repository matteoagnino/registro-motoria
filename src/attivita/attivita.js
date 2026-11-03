// Archivio delle attività (percorsi, circuiti, giochi, esercizi): scheda tecnica e disegno.
import { nuovoId } from '../dati/id.js';
import { TIPI_ELEMENTO } from './disegno.js';

export const TIPI_ATTIVITA = [['circuito', 'Circuito'], ['percorso', 'Percorso'], ['gioco', 'Gioco'], ['esercizio', 'Esercizio']];
export const CAMPI_SCHEDA = [
  ['spazio', 'Spazio'], ['materiale', 'Materiale'], ['allestimento', 'Allestimento'], ['svolgimento', 'Svolgimento'],
  ['punteggio', 'Punteggio'], ['adattamenti', 'Adattamenti'], ['note', 'Note'], ['fonte', 'Fonte']
];
const MAX_LATO_M = 60;

const tipiValidi = new Set(TIPI_ATTIVITA.map(([t]) => t));

export function nuovaAttivita({ nome, tipo = 'esercizio', gruppo = '' }, id = nuovoId()) {
  return { id, nome, tipo, gruppo, proveGiochi: null, scheda: {}, disegno: { larghezza: 10, altezza: 6, elementi: [] } };
}

/** Controllo prima del salvataggio: lancia Error con un messaggio leggibile. */
export function validaDisegno(d) {
  const lato = (v) => Number.isFinite(v) && v > 0 && v <= MAX_LATO_M;
  if (!lato(d?.larghezza) || !lato(d?.altezza)) throw new Error(`Il campo deve misurare tra 0 e ${MAX_LATO_M} m per lato.`);
  if (!Array.isArray(d.elementi)) throw new Error('Il disegno non contiene un elenco di elementi.');
  for (const el of d.elementi) {
    const def = TIPI_ELEMENTO[el.tipo];
    if (!def) throw new Error(`Elemento sconosciuto: ${el.tipo}`);
    const coordinate = def.forma === 'segmento' ? [el.x, el.y, el.x2, el.y2] : [el.x, el.y];
    if (!coordinate.every(Number.isFinite)) throw new Error(`Posizione non valida per «${def.nome}».`);
  }
  return d;
}

export function salvaAttivita(stato, att) {
  const nome = att.nome?.trim();
  if (!nome) throw new Error('Dai un nome all\'attività.');
  if (!tipiValidi.has(att.tipo)) throw new Error('Tipo di attività non valido.');
  validaDisegno(att.disegno);
  const pulita = { ...att, nome };
  const esiste = stato.attivita.some((a) => a.id === att.id);
  return { ...stato, attivita: esiste ? stato.attivita.map((a) => (a.id === att.id ? pulita : a)) : [...stato.attivita, pulita] };
}

export function eliminaAttivita(stato, id) {
  return { ...stato, attivita: stato.attivita.filter((a) => a.id !== id) };
}
