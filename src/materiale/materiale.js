// Materiale della palestra, distinto per plesso: serve a progettare attività e lezioni con quello che c'è davvero.
import { nuovoId } from '../dati/id.js';

export const PLESSI = ['Manzoni', 'Boncompagni'];
export const CATEGORIE = [
  'Palloni', 'Coni e delimitatori', 'Ostacoli', 'Cerchi', 'Funicelle e corde', 'Tappeti e materassi', 'Bacchette e aste',
  'Casacche', 'Piccoli attrezzi', 'Grandi attrezzi', 'Altro'
];

const chiave = (nome) => String(nome ?? '').trim().toLowerCase();

export function validaAttrezzo(x) {
  if (!PLESSI.includes(x.plesso)) throw new Error('Plesso non valido.');
  if (!String(x.nome ?? '').trim()) throw new Error('Scrivi il nome dell\'attrezzo.');
  if (!CATEGORIE.includes(x.categoria)) throw new Error('Scegli una categoria.');
  if (!(Number.isInteger(x.quantita) && x.quantita >= 0 && x.quantita <= 999)) throw new Error('Quantità non valida (0–999).');
}

/** Aggiunge o modifica un attrezzo di un plesso. Nello stesso plesso il nome non si ripete. */
export function salvaAttrezzo(stato, attrezzo) {
  const x = { id: attrezzo.id || nuovoId(), note: '', ...attrezzo, nome: String(attrezzo.nome).trim(), quantita: Number(attrezzo.quantita) };
  validaAttrezzo(x);
  const lista = stato.materiale ?? [];
  if (lista.some((m) => m.id !== x.id && m.plesso === x.plesso && chiave(m.nome) === chiave(x.nome))) {
    throw new Error(`«${x.nome}» c'è già al ${x.plesso}: cambia la quantità di quello.`);
  }
  const esiste = lista.some((m) => m.id === x.id);
  return { ...stato, materiale: esiste ? lista.map((m) => (m.id === x.id ? x : m)) : [...lista, x] };
}

export const eliminaAttrezzo = (stato, id) => ({ ...stato, materiale: (stato.materiale ?? []).filter((m) => m.id !== id) });

/** Copia nel plesso di destinazione gli attrezzi che lì mancano (quantità 0, da contare). */
export function copiaElenco(stato, da, a) {
  const presenti = new Set((stato.materiale ?? []).filter((m) => m.plesso === a).map((m) => chiave(m.nome)));
  const nuovi = (stato.materiale ?? []).filter((m) => m.plesso === da && !presenti.has(chiave(m.nome)))
    .map((m) => ({ ...m, id: nuovoId(), plesso: a, quantita: 0, note: '' }));
  return { ...stato, materiale: [...(stato.materiale ?? []), ...nuovi] };
}

export const materialeDi = (stato, plesso) => (stato.materiale ?? []).filter((m) => m.plesso === plesso)
  .sort((x, y) => CATEGORIE.indexOf(x.categoria) - CATEGORIE.indexOf(y.categoria) || x.nome.localeCompare(y.nome, 'it'));

/** Nomi di tutti gli attrezzi (dei due plessi), per scegliere quelli che servono a un'attività. */
export function nomiAttrezzi(stato) {
  const nomi = new Map();
  for (const m of stato.materiale ?? []) if (!nomi.has(chiave(m.nome))) nomi.set(chiave(m.nome), m.nome);
  return [...nomi.values()].sort((a, b) => a.localeCompare(b, 'it'));
}

/** Cosa manca in un plesso per fare un'attività: [{nome, serve, ci sono}]. */
export function mancanze(stato, attivita, plesso) {
  const qui = new Map(materialeDi(stato, plesso).map((m) => [chiave(m.nome), m.quantita]));
  return (attivita.attrezzi ?? []).map((x) => ({ nome: x.nome, serve: x.quantita, ci: qui.get(chiave(x.nome)) ?? 0 }))
    .filter((x) => x.ci < x.serve);
}

/** L'attività si può fare nel plesso (o in tutti e due: plesso = 'entrambi'). Senza attrezzi indicati: sì. */
export const fattibile = (stato, attivita, plesso) => (plesso === 'entrambi'
  ? PLESSI.every((p) => mancanze(stato, attivita, p).length === 0)
  : mancanze(stato, attivita, plesso).length === 0);

/** Attrezzi necessari puliti: nomi non vuoti, quantità intere ≥ 1, senza doppioni. */
export function pulisciAttrezzi(lista) {
  const visti = new Map();
  for (const x of lista ?? []) {
    const nome = String(x.nome ?? '').trim();
    const q = Number(x.quantita);
    if (!nome || !Number.isInteger(q) || q < 1) continue;
    const k = chiave(nome);
    visti.set(k, { nome: visti.get(k)?.nome ?? nome, quantita: (visti.get(k)?.quantita ?? 0) + q });
  }
  return [...visti.values()];
}
