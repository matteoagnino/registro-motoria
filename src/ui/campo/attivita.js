// Schede e disegni sull'iPad, in sola lettura: arrivano con il pacchetto classe.
import { h } from '../dom.js';
import { tavola, schedaTecnica, documentiAttivita } from '../viste/attivita.js';

export function vistaAttivitaCampo(ctx, id, testa, indietro) {
  const { pacchetto } = ctx.campoStore.get();
  const lista = pacchetto.attivita ?? [];
  const att = lista.find((a) => a.id === id);
  if (att) {
    return h('div',
      testa(att.nome, 'Scheda e disegno', h('button.grande.indietro', { onclick: () => history.back() }, 'Indietro')),
      h('div.campo-corpo',
        h('div.scheda', tavola(att)),
        h('div.scheda', schedaTecnica(att, pacchetto.giochi?.penalita ?? []), documentiAttivita(ctx, att.id))));
  }
  return h('div',
    testa('Schede e disegni', `${lista.length} attività`, indietro('#/campo/home', 'Classi')),
    h('div.campo-corpo', lista.length === 0
      ? h('div.vuoto', 'Nessuna scheda sull\'iPad: importa un nuovo pacchetto classe dal Mac.')
      : h('div.griglia-attivita', lista.map((a) => h('a.tessera-attivita', { href: `#/campo/attivita/${a.id}` }, tavola(a), h('strong', a.nome))))));
}
