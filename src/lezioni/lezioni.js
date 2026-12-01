// Lezioni: modelli da 4 momenti (3 attività tra giochi, esercizi e percorsi + il gioco a squadre finale), uguali nei
// due plessi. Si costruiscono a mano o con una proposta automatica a regole fisse (tag, materiale dei due plessi,
// attività usate meno di recente), si riusano e si collegano alle lezioni svolte come registro.
import { nuovoId } from '../dati/id.js';
import { attivitaVisibili, cercaAttivita, lezioniDellAttivita, senzaDoppioni } from '../attivita/attivita.js';
import { fattibile } from '../materiale/materiale.js';

export const MOMENTI = ['Primo momento', 'Secondo momento', 'Terzo momento', 'Gioco a squadre finale'];
export const N_MOMENTI = MOMENTI.length;
const TAG_SQUADRE = 'giochi di squadra';

export const nuovoModello = (nome = '') => ({ id: nuovoId(), nome, tag: [], momenti: Array(N_MOMENTI).fill(null), note: '' });

export function salvaModello(stato, m) {
  const nome = String(m.nome ?? '').trim();
  if (!nome) throw new Error('Dai un nome alla lezione.');
  if (!Array.isArray(m.momenti) || m.momenti.length !== N_MOMENTI) throw new Error('La lezione ha 4 momenti.');
  const ids = new Set(attivitaVisibili(stato.attivita).map((a) => a.id));
  for (const id of m.momenti) if (id != null && !ids.has(id)) throw new Error('Una delle attività non è più nell\'archivio.');
  const pulito = { ...m, nome, tag: senzaDoppioni(m.tag ?? []), updatedAt: new Date().toISOString() };
  const lista = stato.lezioniModelli ?? [];
  const esiste = lista.some((x) => x.id === m.id);
  return { ...stato, lezioniModelli: esiste ? lista.map((x) => (x.id === m.id ? pulito : x)) : [...lista, pulito] };
}

export const eliminaModello = (stato, id) => ({
  ...stato,
  lezioniModelli: (stato.lezioniModelli ?? []).filter((x) => x.id !== id),
  modelliUsati: (stato.modelliUsati ?? []).filter((x) => x.modelloId !== id)
});

/** Data in cui un'attività è stata usata l'ultima volta (in qualunque classe), o '' se mai. */
const ultimoUso = (stato, attId) => lezioniDellAttivita(stato, attId)[0]?.data ?? '';

/**
 * Proposta automatica: per i 3 momenti attività che hanno i tag scelti (più tag in comune = meglio), fattibili nei due
 * plessi, usate meno di recente; per il gioco finale un gioco con il tag «giochi di squadra». Mai la stessa attività
 * due volte. `tieni`: momenti già scelti da Matteo, che restano.
 */
export function proponiLezione(stato, { tag = [], tieni = Array(N_MOMENTI).fill(null) } = {}) {
  const tutte = attivitaVisibili(stato.attivita).filter((a) => fattibile(stato, a, 'entrambi'));
  const usate = new Set(tieni.filter(Boolean));
  const voluti = tag.map((t) => t.toLowerCase());
  const punteggio = (a) => (a.tag ?? []).filter((t) => voluti.includes(t.toLowerCase())).length;
  const ordina = (lista) => [...lista].sort((x, y) => punteggio(y) - punteggio(x)
    || ultimoUso(stato, x.id).localeCompare(ultimoUso(stato, y.id)) || x.nome.localeCompare(y.nome, 'it'));
  const scegli = (candidate) => {
    const a = ordina(candidate.filter((x) => !usate.has(x.id)))[0] ?? null;
    if (a) usate.add(a.id);
    return a?.id ?? null;
  };
  const conTag = voluti.length ? tutte.filter((a) => punteggio(a) > 0) : tutte;
  const squadre = cercaAttivita(tutte, { tag: [TAG_SQUADRE] });
  // prima il gioco a squadre finale (così non lo «consumano» i primi momenti), poi gli altri tre
  const finale = tieni[N_MOMENTI - 1] ?? scegli(squadre.length ? squadre : tutte.filter((a) => a.tipo === 'gioco')) ?? scegli(tutte);
  const altri = tieni.slice(0, N_MOMENTI - 1).map((id) => id
    ?? scegli(conTag.filter((a) => !(a.tag ?? []).some((t) => t.toLowerCase() === TAG_SQUADRE))) ?? scegli(conTag) ?? scegli(tutte));
  return [...altri, finale];
}

export const idUso = (classe, data) => `lm|${classe}|${data}`;

/** Modello usato in una lezione (classe e data) o null. */
export const modelloDellaLezione = (stato, classe, data) => {
  const u = (stato.modelliUsati ?? []).find((x) => x.id === idUso(classe, data) && !x.rimosso);
  return u ? (stato.lezioniModelli ?? []).find((m) => m.id === u.modelloId) ?? null : null;
};

/** Lezioni in cui il modello è stato usato, dalla più recente. */
export const usiDelModello = (stato, modelloId) => (stato.modelliUsati ?? [])
  .filter((x) => x.modelloId === modelloId && !x.rimosso).sort((a, b) => b.data.localeCompare(a.data) || a.classe.localeCompare(b.classe));

/**
 * Collega il modello alle lezioni indicate ([{classe, data}]): resta come registro di cosa si è fatto.
 * modelloId null toglie il collegamento.
 */
export function usaModello(stato, lezioni, modelloId, adesso = new Date()) {
  const quando = adesso.toISOString();
  const perId = new Map((stato.modelliUsati ?? []).map((x) => [x.id, x]));
  for (const { classe, data } of lezioni) {
    const id = idUso(classe, data);
    perId.set(id, modelloId ? { id, classe, data, modelloId, rimosso: false, updatedAt: quando } : { ...(perId.get(id) ?? { id, classe, data }), rimosso: true, updatedAt: quando });
  }
  return { ...stato, modelliUsati: [...perId.values()] };
}
