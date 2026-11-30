// Attività e giochi sull'iPad: stesso archivio del Mac (ricerca, tag, scheda, disegno), modificabile anche qui.
// Le modifiche arrivano al Mac con la sincronizzazione; quelle del Mac arrivano qui allo stesso modo.
import { h, avviso, prova } from '../dom.js';
import { vai } from '../app.js';
import { dettaglioAttivita, elencoAttivita, sceltaAttivitaLezione } from '../viste/attivita.js';
import {
  attivitaCampo, campoSalvaAttivita, campoEliminaAttivita, campoCollegaAttivita
} from '../../dati/campo.js';
import { attivitaDellaLezione, lezioniDellAttivita } from '../../attivita/attivita.js';
import { formatta } from '../../pianificazione/date.js';

function archivioCampo(ctx) {
  return {
    base: '#/campo/attivita',
    lista: () => attivitaCampo(ctx.campoStore.get()),
    lezioni: (id) => lezioniDellAttivita(ctx.campoStore.get(), id),
    penalita: ctx.campoStore.get().pacchetto?.giochi?.penalita ?? [],
    salva: (att) => prova(() => ctx.campoStore.aggiorna((s) => campoSalvaAttivita(s, att)), 'Scheda salvata') !== undefined,
    elimina: (id) => prova(() => ctx.campoStore.aggiorna((s) => campoEliminaAttivita(s, id)), 'Attività eliminata')
  };
}

export function vistaAttivitaCampo(ctx, rotta, testa, indietro) {
  const archivio = archivioCampo(ctx);
  const att = archivio.lista().find((a) => a.id === rotta.params.id);
  const testaCampo = (titolo, ...azioni) => testa(titolo, att ? 'Scheda e disegno' : `${archivio.lista().length} attività`,
    att ? null : indietro('#/campo/home', 'Classi'), ...azioni);
  return h('div', h('div.campo-corpo', att ? dettaglioAttivita(ctx, archivio, att, testaCampo) : elencoAttivita(archivio, rotta.params, testaCampo)));
}

/** iPad: attività proposte nella lezione di una classe in un giorno. */
export function vistaAttivitaLezione(ctx, classe, data, testa, indietro) {
  const c = ctx.campoStore.get();
  return h('div',
    testa(`${classe} · attività della lezione`, formatta(data, true), indietro('#/campo/home', 'Classi')),
    h('div.campo-corpo', h('div.scheda', sceltaAttivitaLezione(attivitaCampo(c), attivitaDellaLezione(c, classe, data), (ids) => {
      ctx.campoStore.aggiorna((s) => campoCollegaAttivita(s, { classe, data, attivitaIds: ids }));
      avviso(`${classe}: attività della lezione salvate`);
      vai('campo', 'home');
    }))));
}
