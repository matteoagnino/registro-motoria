# PIANO_DIC2 — richieste di Matteo del 2026-12-01 (seconda parte)

Pubblicazione autorizzata alla fine. Regole di CLAUDE.md §2 valide; eccezione nuova (E5) annotata in CLAUDE.md.

## E1 — Appello: presente ma infortunato / a riposo (Mac e iPad)
- Nuovi stati di presenza: **I** infortunato (presente), **P** a riposo (poco in forma), con nota facoltativa
  (niente diagnosi). Nel giorno di una prova: I → stato **INF** (da recuperare), P → nuovo stato di giornata **RIP**
  (da recuperare alla lezione successiva, ma il voto si può inserire a mano comunque).
- RIP: in STATI_GIORNATA e STATI_CON_RECUPERO; nel registro (Mac e iPad) i livelli restano modificabili.

## E2 — Note della lezione (Mac e iPad, sincronizzate)
- `noteLezioni` [{id 'nl|classe|data', classe, data, testo, updatedAt, deviceId}]; bottone «Note…» nella riga della
  lezione (Oggi/Calendario) e sull'iPad; pagina **Note** (filtro classe, ricerca), collegamento dalla testata di classe.

## E3 — Calendario a mese
- Nuova vista «Mese» (predefinita) da settembre 2026: weekend, festività e ponti evidenziati; per ogni giorno le
  lezioni: svolte firmate, **svolte non firmate sul registro elettronico** (arancione), **non svolte** in rosso con il
  motivo (io, classe, entrambi, gita, sostituzione), da confermare; impegni del giorno.
- Spunta «Firmato sul registro elettronico» per lezione (`firmeRE`), «Segna firmate» per le svolte del mese fino a oggi.

## E4 — Impegni (attività funzionali, uscite e gite, sostituzioni)
- `impegni` [{id, tipo: funzionale|uscita|sostituzione|altro, titolo, data|null, quando (testo se da definire),
  inizio, fine, luogo, plesso, classi, conMe, facoltativo, note, ore, updatedAt}]. `impostazioni.plessoAppartenenza`
  = Manzoni (modificabile): «Plesso di appartenenza» si risolve lì.
- Uscita con Matteo → le sue lezioni di quel giorno «non svolte – assente io (uscita didattica)»; uscita senza di lui →
  lezione della classe «non svolta – classe assente»; sostituzione = impegno (classe anche non sua, orario).
- Circolare n. 30 (30/10/2026) caricata dalla migrazione (escluse: assemblea classi prime 14/09, Open Day De Filippo,
  passaggio infanzia-primaria, GLO). Colloqui: 25/11 Manzoni, 26/11 Boncompagni, 12/04 Manzoni, 14/04 Boncompagni.
  Open Day Boncompagni e Manzoni. Passati = svolti; senza data = «da definire».
- Esporta calendario (.ics) con avvisi: giorno prima alle 18:00 e 1 ora prima. Riepilogo «La tua settimana» in Oggi
  il lunedì (stampabile) e sempre nella pagina Impegni.

## E5 — Progettazione con Claude
- Voce di menu che apre il Progetto su claude.ai (link scelto da Matteo in Impostazioni; eccezione autorizzata il
  2026-12-01: solo un collegamento, nessun dato inviato). Pagina con le istruzioni del Progetto da copiare
  (docs/progetto-claude.md). «Importa da Claude» accetta schede, lezioni e impegni (formato registro-motoria-claude),
  con backup prima.

## E6 — Chiusura: guida, changelog, test, pubblicazione
