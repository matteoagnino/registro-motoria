# PROGRESS — Registro Motoria

Ultimo aggiornamento: 2026-10-21

STATO: VERSIONE GREZZA COMPLETATA

## Milestone
- [x] M0 — repository pubblico `matteoagnino/registro-motoria` (solo codice) e GitHub Pages: https://matteoagnino.github.io/registro-motoria/
- [x] M1 Modello dati, persistenza, motore di calcolo
- [x] M2 Classi, alunni, impostazioni
- [x] M3 Orario, calendario, pianificazione automatica
- [x] M4 Registro, riepilogo, verifica voti, export Excel
- [x] M5 Modalità campo e scambio file
- [x] M6 Giochi della Gioventù
- [x] M7 Rubriche, stampa, rifinitura
- [x] M8 Collaudo e consegna

## Test
- Unitari (106): calcolo (caso Rossi/Bianchi, 7,49/7,50, soglie, stati), planner (11 classi, G03 4BM 02/11/2026,
  gita, 9 giorni, cuscinetti), dati (azioni, round-trip archivio, migrazioni, IndexedDB), scambio, giochi, privacy.
- E2E (7): classe di prova con 3 alunni, descrittore, caso Excel → stessi voti/medie/giudizi + Excel esportato,
  lezione saltata, stampa/accessibilità, flusso iPad offline completo, backup/ripristino. Zero richieste esterne.

## Decisioni
- `node_modules` è un symlink verso `~/Library/Caches/registro-motoria-deps/node_modules`: la Scrivania è su iCloud
  e la sincronizzazione bloccava la lettura dei file (test e build appesi). Dopo `npm install` rifare il symlink
  (o lanciare `npm install` nella cartella in Caches).
- Usare `npm run …` o `./node_modules/.bin/…`, non `npx` (resta appeso in questo ambiente).
- Pianificatore: ancora = lunedì "non prima di" per plesso; giornate di progetto nell'ultima lezione del progetto,
  senza recupero; cuscinetti = ultime 2 lezioni libere del quadrimestre.
- Campo: export "dall'ultimo export" tracciato con un elenco esplicito (non con gli orari dell'iPad).
- Salvataggio su IndexedDB immediato a ogni modifica; archivio su cartella dopo 4 s.

## Rifinitura grafica (2026-10-07)
- Stile approvato (direzione A+C, vedi bozze): applicato a tutte le schermate. Test aggiornati al nuovo Riepilogo.

## Stile Apple (2026-10-12)
- Approvato da Matteo e applicato a tutta l'app (vedi CHANGELOG 0.3.0). Sostituisce lo stile «pista tecnica».

## Correzioni 2026-10-19 (0.4.0)
- D2/D3/D5 risolte (vedi DOMANDE.md), D4 in stand-by, osservazione basket Manzoni alla settimana del 19/10.
- Schema v2 con migrazione; test: 113 unitari, 7 E2E. Ricerca D6/D7 in `reports/` (fuori da git).

## Batch 2026-10-19 (0.5.0)
- Import Argo, Giochi da schede 2025/26, ricezione automatica voti iPad (cartella «voti-ipad»), 7 migliorie approvate.
- Test: 129 unitari, 8 E2E. La ricezione da cartella è testata nella logica (importaAutomatico), non end-to-end:
  la File System Access API richiede la scelta manuale della cartella.

## Cronometro Giochi (0.6.0, 2026-10-19)
- Tempi registrati sull'iPad → file voti (versione 2, campo `tempi`) → risultati Giochi sul Mac.

## 0.7.0 (2026-10-19)
- D6 risolta (scala 8…1, spareggio regole/comportamento/fair play); giudizi per Argo, iscrizione Giochi, avviso pochi voti,
  memoria protetta. Test: 136 unitari, 8 E2E.

## 0.7.2 (2026-10-19)
- iPad, registrazione: alunno attivo evidenziato nella barra in fondo (cerchio più grande, anello, nome sotto); segue
  lo scorrimento e l'ultimo tocco; completato un alunno si passa da soli al prossimo da registrare (0,6 s, «Annulla» lo
  blocca). Logica in `src/ui/campo/alunnoAttivo.js`. Test: 142 unitari, 8 E2E.

## 0.7.3 (2026-10-19)
- Bug: `h('div.classe#id')` ignorava l'id scritto dopo le classi → l'avviso cartella archivio si accumulava.
  Corretto `h()` in `src/ui/dom.js`; test `tests/unit/dom.test.js` (jsdom). Test: 145 unitari, 8 E2E.

## 0.8.0 — sincronizzazione diretta Mac ↔ iPad (2026-10-20)
- Scelte di Matteo: QR diretto (WebRTC, nessun server), nei due sensi, solo rete locale (CLAUDE.md §2.3
  aggiornato), sincronizzazione sia a casa sia a scuola (riserva: hotspot del telefono o file voti).
- Codice: `src/sincro/` (segnale.js: SDP compressa nel QR; pezzi.js: messaggi a pezzi; protocollo.js: logica
  pura ciao → pacchetto → fatto; connessione.js: unico punto WebRTC, `iceServers: []`), `src/ui/qr.js`
  (qrcode-generator + jsqr), `src/ui/sincroMac.js` (finestra in Import/Export), `src/ui/campo/sincro.js`
  (#/campo/sincro). privacy-check: WebRTC solo in connessione.js, vietati stun:/turn:.
- Fotocamera accesa prima di creare il collegamento: con il permesso i browser usano gli indirizzi locali
  reali (le reti senza mDNS, come molte scolastiche, altrimenti non collegano).
- Test: tests/unit/sincro.test.js (segnale, pezzi, protocollo), privacy.test.js (WebRTC);
  e2e tests/e2e/campo-sincro.spec.js (due browser collegati, codici inseriti a mano).
- Test: 164 unitari, 9 E2E verdi. DA FARE: prova reale Mac Chrome ↔ iPad Safari a casa e a scuola
  (gli e2e usano due Chromium sulla stessa macchina, non Safari né una vera Wi-Fi).
- Elenco della classe a lato (registrazione iPad): `elencoClasse` in src/ui/campo/index.js, «scelta libera»
  (`ctx.alunnoAttivo.libero`) blocca il passaggio automatico; cassetto a scomparsa sotto 900 px.
- Bug corretto: lo stato «vuoto» come classe CSS ereditava `.vuoto` (riquadro vuoto) → ora `da-fare`.
- 2026-10-21: progetto spostato in ~/Developer/registro-motoria (fuori da iCloud: la Scrivania ottimizzata
  toglieva dal Mac .git e node_modules e bloccava test e git). La vecchia cartella sulla Scrivania non si usa più.
- Test finali: 165 unitari, 9 E2E verdi.
- 2026-10-21: prova reale riuscita (Mac Chrome ↔ iPad Safari) con entrambi collegati all'hotspot del telefono.
  Da provare ancora: Wi-Fi di casa e Wi-Fi della scuola.
- Nota: con il Mac molto carico la build supera i 180 s del webServer di Playwright: fare `npm run build`,
  avviare l'anteprima e poi `npx playwright test`.

## 0.8.1 (2026-10-21)
- Elenco laterale fermo: `evidenzia(..., { porta: false })` per `.elenco-classe` (solo la barra in fondo scorre
  per mostrare l'alunno attivo). Test: 166 unitari (dom.test.js), 9 E2E.

## 0.8.2 (2026-10-21)
- Settimana a griglia: `fasceOrarie` + `griglia` in src/ui/viste/oggi.js (fasce = coppie inizio–fine distinte,
  ordine numerico). Test: tests/unit/settimana.test.js, e2e «Settimana: … stessa riga». 169 unitari, 10 E2E.

## 0.9.0 (2026-10-27) — richieste di Matteo
- Stato giornata «INF» con `infortunio: {durata, dal, al}` sulla registrazione (src/dati/infortunio.js:
  STATI_GIORNATA, DURATE_INFORTUNIO, validaInfortunio, descriviInfortunio; azione `impostaInfortunio`,
  `campoInfortunio`). INF = nessun voto (come NV), non «da recuperare». Campo nuovo opzionale: nessuna
  migrazione (assente = null); file voti e sincro lo trasportano (CONTENUTO in scambio.js) e lo validano.
- iPad: data di recupero a scelta oltre a «Recupera oggi»; striscia `classiRapide` per cambiare classe.
- `ordinaClassi` (azioni.js): Boncompagni → Manzoni, 4ª → 5ª, poi codice. Usata da selettoreClasse
  (ora bottoni per plesso), classeScelta, Import/Export, home dell'iPad.
- Ipotesi (DOMANDE.md): l'infortunato non recupera la prova; se rientra in tempo si cambia lo stato in AS.
- Nota: l'intestazione del registro (fasce dei sotto-obiettivi impilate) appare scomposta negli screenshot
  di Playwright anche prima di queste modifiche: da verificare su Chrome del Mac.
- Test: 176 unitari (tests/unit/infortunio.test.js), 10 E2E verdi.

## 0.9.1 (2026-10-28)
- Decisione di Matteo: anche l'infortunato recupera la prova (supera l'ipotesi di DOMANDE.md del 27/10).
  `STATI_CON_RECUPERO = ['AS', 'INF']` in calcolo/voti.js: votoRegistrazione (INF senza recupero → null),
  daRecuperare, inSospeso (campo.js), verificaVoti («Infortunio (…) da recuperare»), registro Mac e scheda
  iPad (`recuperoProva`). Test: 177 unitari, 10 E2E verdi.

## 0.10.0 (2026-10-28) — lezioni non svolte
- planner.js: `pianificaClasse({ riferimento })` = date del piano senza eventi; una prova non va prima della
  sua data di riferimento e le date di riferimento restano riservate alle prove (`riservate`); il recupero
  salta le date riservate (`indiceRecupero`). Se una prova è spostata dalla regola dei giorni minimi (non da
  una lezione saltata) le riservate si azzerano → cascata come prima. Senza eventi il piano è identico.
- `segnaLezioniNonSvolte` (azioni.js), `lezioniNelPeriodo` (selettori.js), finestra src/ui/viste/nonSvolte.js
  aperta da Settimana, Calendario (testata) e dalle righe del Calendario («Non svolta…»).
- Test: 181 unitari (planner.test.js: riassorbimento, ripiego a cascata, lezione senza prova, più classi),
  11 E2E (M3 aggiornato, «Assenza del docente»).

## 0.10.1 (2026-10-28) — Giochi della Gioventù
- Giornata `giochi: boolean` (salvaGiornata lo normalizza; nessuna migrazione, assente = false). Planner: lezione
  `giochi: true`; `avvisoNonCollocabile` propone l'ultima giornata non dei Giochi del quadrimestre.
- `allertaGiochi(stato, oggi)` (selettori.js) → pannello in Settimana. Test: 184 unitari, 11 E2E.

## 0.11.0 (2026-10-28) — agenda del docente
- Schema v4: raccolta `lezioniSvolte` [{classe, data}] (migrate_3_to_4). Eventi con `chi`: docente/classe/entrambi
  (vecchi eventi senza `chi` = «saltata»). Azioni: ESITI_LEZIONE, esitoLezione, impostaEsitoLezione,
  confermaLezioni. Selettori: lezioniDaConfermare, lezioniNelPeriodo({ conSaltate }).
- Vista src/ui/viste/agenda.js (#/gestionale/agenda), contatore rosso nel menu (app.js).
- Test: 190 unitari (agenda.test.js), 12 E2E («Agenda: segno la mia assenza…»).

## 0.12.0 (2026-11-03) — penalità per stazione, schede e disegni
- Richiesta di Matteo dopo la prova del cronometro. «Prova» nel senso di stazione del circuito sull'iPad e di
  prova dei Giochi sul Mac: coperti entrambi (ipotesi in DOMANDE.md).
- `stazioniPenalita` (giochi.js); cronometro: una stazione alla volta, totale sempre sull'intero circuito.
  Giochi (Mac): selettore prova (`?prova=`), calcolatore con filtro stazione.
- Schema v5: raccolta `attivita` (migrate_4_to_5, seed/attivita.json). `src/attivita/disegno.js` (dati → SVG, testi
  con escape), `attivita.js` (validazione), viste `viste/attivita.js`, `viste/editorDisegno.js`, `campo/attivita.js`.
- Documenti in un database IndexedDB a parte (`apriDocumenti`): non entrano in archivio né pacchetto.
- Disegni ricontrollati sui PDF federali; il test confronta il materiale Super Gym con l'elenco FGI. Dove la scheda non dà
  una misura la posizione è indicativa (scritto nelle note). La stazione 12 ha 4 bacchette (non 5): 5 è il totale con la 5.
- Test e2e Agenda: data fissata, falliva da quando il 02/11 è passato. Test: 210 unitari, 13 E2E.

## 0.13.0 (2026-11-30) — revisione UX, batch 1: «Oggi» e classe ricordata
- Matteo trova il gestionale macchinoso e si orienta male. Backup: dati salvati da Matteo dall'app; codice al commit
  d0d6b2e (branch claude/compassionate-galileo-umlh9b). Proposte UX numerate in FEEDBACK.md; fatte la 1 e la 2.
- Classe ricordata: `classeScelta` (viste/comuni.js) salva in localStorage `rm-classe` la classe dell'indirizzo e la
  usa quando ?classe= manca. Solo il codice classe, nessun dato personale.
- Vista Settimana spostata in viste/settimana.js (`vistaSettimana`, rotta `settimana`); i pannelli avvisi sono esportati.
  Nuova viste/oggi.js (rotta `oggi`, predefinita): riusa `rigaLezione` dell'Agenda (opzione `conRegistro`).
- Test: 215 unitari (navigazione.test.js), 15 E2E («Classe ricordata…», «Oggi: …»).

## Prossimo passo
Matteo prova «Oggi» e la classe ricordata. Poi le altre proposte UX in FEEDBACK.md (menu più corto, scheda alunno,
un'azione un posto, ricerca rapida, percorso cliccabile), nell'ordine che sceglierà.

## Riorganizzazione UX (dal 2026-11-30) — in corso
Piano completo e decisioni di Matteo in `PIANO_UX.md` (batch B0…B11). Lavoro in loop autonomo, una sola
pubblicazione alla fine (autorizzata).
- B0 fatto: data del recupero sull'iPad. Causa: Safari iPad riempie la data di oggi all'apertura del campo data e
  lancia `change` → salvataggio → ridisegno → calendario chiuso. Nuovo `sceltaData` (ui/dom.js): prossime 3
  lezioni della classe a un tocco + «Altro giorno…» con conferma esplicita; usato anche per le date
  dell'infortunio sull'iPad. Test e2e campo esteso.
- B1 fatto: Oggi con orario a fasce (src/dati/oggi.js `fasceDelGiorno`, pausa pranzo sempre presente,
  `impostazioni.pausaPranzo` opzionale, predefinita 12:30–14:30), classe in uso automatica (`lezioneInUso`) all'apertura
  (main.js `classeAllApertura`) e a ogni ritorno su Oggi; esito con due bottoni (`controlliEsito` in agenda.js,
  «Non svolta» apre il perché); «← Oggi» nella barra alta. Collegamento attività ↔ lezione rimandato a B7.
  Test: 223 unitari (oggi.test.js), 17 E2E.
- B2 fatto: presenze. Schema v6 (`presenze`: solo eccezioni A/R/U con orario, `updatedAt`; «presente» dopo
  un'eccezione resta come record con stato null per la sincronizzazione). src/dati/presenze.js: `applicaAppello`
  (AS automatico nel giorno della prova se l'alunno non ha voti né stato; tolto se l'assenza viene corretta),
  `salvaAppello`/`segnaAppello` (lezione svolta con `appello: true` in lezioniSvolte), `unisciPresenze` (vince la più
  recente). iPad: `campoAppello`, `appelli`; file voti v3 con presenze e appelli; pacchetto con presenze e appelli.
  Sul Mac un appello non smentisce una lezione segnata «non svolta» sul Mac. UI: ui/appello.js (condiviso),
  viste/presenze.js (finestra sul Mac, bottone nelle righe lezione), campo `#/campo/presenze/<classe>/<data>`
  (dal banner «Adesso» e dalla classe; con prova → «Salva e apri il registro»). Test: 239 unitari, 17 E2E.
- B3 fatto: Prove in itinere (#/gestionale/prove, viste/prove.js). Giornata: `tipoProva` (pratico/scritto/orale),
  `strumento`, `perClasse[codice] = {data?|annullata?}` (nessuna migrazione: assenti = vuoti). Planner: le prove con
  data scelta si collocano per prime (prima lezione della classe da quel giorno, mai su un'altra prova), annullate =
  saltate per quella classe. Azioni `rinviaProva`/`annullaProva`/`ripristinaProva` (per una classe o tutte), voti mai
  cancellati. `conflittoStessaData`: un solo voto per obiettivo per alunno nella stessa data (recuperi Mac e iPad).
  L'editor delle prove sta in prove.js (il Calendario lo importa). Pacchetto iPad senza le prove annullate.
  Test: 249 unitari, 18 E2E.
- B4 fatto: pagine della classe con `testataClasse` (comuni.js): «Classe 5AM», cambio classe, linguette Registro ·
  Riepilogo e giudizi · Argo · Alunni. `intestazione({sotto: true})` = h2. Nuova vista Argo (viste/argo.js): per prova
  (voto per obiettivo subito accanto al nome, data del voto = recupero se c'è, spunta `copiatiArgo` salvata nello
  stato senza migrazione), tutte le prove (ex Verifica voti; #/gestionale/verifica → Argo «Tutte le prove»), fine
  quadrimestre (`giudiziArgo` da riepilogo.js). Tabelle lunghe in `.tabella-scorri.alta` (intestazione e nomi
  sempre in vista), righe alterne e riga toccata evidenziata (`.righe-evidenziabili`, delega in app.js).
  Alunni con spiegazione dell'uso. Test: 249 unitari, 19 E2E.
- B5 fatto: scheda alunno (viste/schedaAlunno.js) aperta dal nome (`nomeAlunno`) in Registro, Riepilogo, Argo e dal
  bottone «Scheda» in Alunni: giudizi Q1/Q2 con spiegazione del calcolo, voti per prova e obiettivo (con «Correggi»
  verso il registro), presenze (totali e storico con orari), infortuni. Test: 250 unitari, 19 E2E.
- B6 fatto: Calendario unico (viste/calendario.js) con tre viste: Settimana (`settimanaAgenda` da agenda.js: giorni,
  esito, presenze, conferme), Lezioni della classe (con link alle prove), Chiusure e progetti. «Lezioni non svolte…»
  solo in alto nel Calendario. #/gestionale/agenda e /settimana portano al Calendario (vista settimana). Tolta la
  vecchia griglia della Settimana (Matteo non la usa; test sostituito da «Calendario unico»). Contatore delle lezioni
  da confermare sulla voce Calendario. Test: 250 unitari, 19 E2E.
- B7 fatto: Attività e giochi. Schema v7 (`attivitaSvolte` {id 'al|classe|data|att', rimossa}, `tag` sulle attività).
  attivita.js: TAG_INIZIALI, `tuttiITag`, `cercaAttivita` (testo senza accenti + tag), `collegaAttivita`,
  `unisciPerData` (vince il più recente), eliminazione = record «eliminata» (si propaga). iPad: `attivitaLocali`,
  `campoSalvaAttivita`/`campoEliminaAttivita`/`campoCollegaAttivita`; file voti v4 con attività e collegamenti;
  pacchetto con i collegamenti. UI condivisa Mac/iPad in viste/attivita.js (`archivio` adattatore): elenco con
  ricerca immediata e filtro tag, editor con tag a un tocco + tag nuovo, «Proposta nelle lezioni». Collegamento
  dalla riga lezione (Oggi/Calendario, «Attività svolte…») e sull'iPad dal banner «Adesso».
  Corretti: export iPad che rifiutava file con sole presenze/attività; `[hidden]` sovrascritto dal CSS.
  Test: 254 unitari, 20 E2E.
- B8 fatto: menu a due livelli (app.js `MENU`): Ogni giorno (Oggi · Classe ▸ Registro/Riepilogo e giudizi/Argo/Alunni ·
  Prove in itinere · Calendario), Risorse (Giochi · Attività e giochi · Rubriche), Archivio e impostazioni ▸ Archivio e
  backup/Impostazioni/Guida. Percorso cliccabile in alto («Classe 4BM › Riepilogo e giudizi»), «← Oggi», bottone
  «Cerca ⌘K» nel menu. ui/ricerca.js: classi, alunni (apre la scheda), prove, attività, azioni (anche ?nuova=1 in Prove
  e ?nonSvolte=1 nel Calendario). Pacchetto classe e file voti in «Senza Wi-Fi» (details.riserva) sul Mac e
  nell'Esporta dell'iPad; tolto «Nuovo pacchetto» dalla home iPad. «Import/Export» → «Archivio e backup».
  Test: 256 unitari (ricerca.test.js), 21 E2E (aiuto `apriRiserva`).
- B9 fatto: home iPad «Oggi in palestra» (campo/index.js `lezioneInCorso`): la lezione di adesso o la prossima in grande
  con i passi in ordine (Fai l'appello → Registra i voti → Attività svolte → Cronometro → Tutte le prove), «✓» sui passi
  fatti, recuperi in sospeso; poi tutte le classi. In alto «Attività e giochi» e «Sincronizza (n)» (evidenziato se c'è
  qualcosa da mandare al Mac). Flusso di registrazione voti invariato. Test: 257 unitari, 21 E2E.
- B10 fatto: design (src/ui/design.css caricato dopo stile.css; src/ui/aspetto.js). Caratteri inclusi da npm
  (@fontsource/geist-sans e barlow-condensed, solo latin, nessuna rete). Profilo Minimal grain: 3 macchie tenui +
  grana SVG, sfondo «Cielo» (predefinito) o «Parquet», tema automatico/chiaro/scuro in Impostazioni → Aspetto
  (preferenza del dispositivo, `data-theme`/`data-sfondo` su <html>, fuori dall'archivio). Vetro su menu, barre,
  finestre e avvisi con ripiego opaco. Raggi 4 px, schede piatte senza bordo né ombra, niente pillole/occhielli/
  briciole/maiuscolo nei sottotitoli; corpo 16 px, tabelle 14 px; movimento: cascata solo al cambio pagina,
  scala 0,97, finestre da 0,95, `prefers-reduced-motion`. Scelta: dove la skill e Venaria divergono (raggi 20 px
  di Venaria) vale la skill (2–4 px). Test contrasti: tests/unit/contrasto.test.js (16 casi). 275 unitari, 21 E2E.
- B11 fatto: Guida integrata e MANUALE riscritti sulla nuova organizzazione, CHANGELOG 0.14.0, FEEDBACK chiuse,
  scelte annotate in DOMANDE (D-UX1). Build, privacy-check, push su main e pubblicazione su GitHub Pages.

STATO: RIORGANIZZAZIONE UX COMPLETATA

## Prossimo passo
Matteo prova la 0.14.0 su Mac e iPad e scrive le osservazioni in FEEDBACK.md.

## Modifiche di dicembre (PIANO_DIC.md) — in corso
- D1 fatto: Piano delle prove (Prove in itinere → «Piano delle prove», predefinito): tabella classi × settimane;
  una cella = obiettivi della lezione (max 4); prova nuova con codice progressivo e descrizione dagli obiettivi,
  oppure stessa prova delle altre classi della settimana, oppure prova esistente non ancora in calendario per la
  classe (es. Q1-G03 al Boncompagni). src/dati/pianoProve.js. Obiettivi per classe `perClasse[c].sottoObiettivi`
  (`obiettiviProva` nel planner, usato ovunque). Planner in modalità `pianificazione: 'tabella'`: solo date fissate,
  una lezione non svolta fa scivolare la prova. Schema 8 (src/dati/migrazioneDicembre.js): palestra Boncompagni dal
  30/11, basket Boncompagni dal 01/12 (4 lezioni), Q1-G03 «Percorso motorio», date attuali fissate in tabella,
  Q1-G02 Boncompagni alla 3ª lezione di basket, Q1-G04 (3.1; 5AB/5BB/5CB 3.2) nella settimana del 30/11.
  Natale non più libera. `creaStatoIniziale` = partenza + migrazione; `statoDiPartenza` per i test della sequenza.
  Test: dicembre.test.js; 289 unitari, 22 E2E.
- D2 fatto: Giochi. giochi.js: N_RILEVAZIONI = 3, PROGRAMMA_GIOCHI_2026_27 (9 sessioni), `azzeraRisultatiAnno`,
  `tempoValido` (scarta i tempi dell'iPad registrati prima di `giochi.azzeratiIl`). Migrazione 7→8: programma +
  `azzeramentoDaConfermare` se ci sono risultati 2026/27 (si cancellano solo con la conferma in Giochi/Oggi, con
  backup). Pacchetto con programma e data di azzeramento; l'iPad toglie i tempi vecchi. Sessione in Oggi/Calendario,
  riga «★ Giochi» nel piano delle prove, bottone Giochi sull'iPad. Colore --giochi con contrasto verificato.
- D3: guida e changelog 0.15.0, pubblicazione. Prossimo: D4 (trascrizione dall'agenda).
- D4 fatto: trascrizione dall'agenda. Registrazione con `votoDiretto` (5–10) e `fonteVoto: 'agenda'`: vale al posto
  degli indicatori (`votoRegistrazione`), entra nel confronto import (CONTENUTO) e nella validazione dei file.
  `impostaVotoDiretto` / `campoVotoDiretto`. ui/trascrizione.js (griglia condivisa: un tocco per voto, si passa da
  soli alla riga successiva). iPad `#/campo/trascrivi/<classe>/<prova>` (dalla classe); Mac: Registro → «Trascrivi
  dall'agenda». Nel registro il voto mostra «agenda» e la spiegazione. Prossimo: D5 (materiale per plesso).
- D5 fatto: Materiale (Risorse → Materiale, viste/materiale.js; src/materiale/materiale.js). Schema 9: `materiale`
  [{plesso, nome, categoria, quantita, note}]. Copia dell'elenco tra plessi (quantità da contare). Attività con
  `attrezzi` [{nome, quantita}] (editor con nomi dal materiale), disponibilità per plesso nella scheda, filtro
  «Fattibili in…» nell'archivio. Prossimo: D6 (lezioni).
- D6 fatto: Lezioni (Risorse → Lezioni, viste/lezioni.js; src/lezioni/lezioni.js). Modelli da 4 momenti (3 attività
  + gioco a squadre finale) con tag e note; `proponiLezione` a regole fisse (tag, fattibile in tutti e due i plessi,
  usate meno di recente; il gioco finale si sceglie per primo, tag «giochi di squadra» o tipo gioco). «Usa in una
  settimana…» (tutte le classi o alcune) collega modello e attività alle lezioni (`modelliUsati`, registro).
  Bottone «Lezione…» nelle righe di Oggi/Calendario; sull'iPad la lezione del giorno nella home. Schema 9 con
  `lezioniModelli` e `modelliUsati`. Prossimo: D7 (materiale formativo + skill).
- D7 fatto: Materiale formativo (Risorse → Materiale formativo, viste/formativo.js; src/formativo/formativo.js):
  documenti nel database dei documenti del dispositivo (contenitore «__formativo__»), testo estratto dai PDF con
  pdfjs-dist caricato solo quando serve (nessuna rete; e2e con sorveglianza della rete), ricerca con brano, «Nuova
  attività da questo documento» (`documentoId`), «Importa schede…» in Attività e giochi (formato
  registro-motoria-attivita, backup prima). Skill .claude/skills/schede-attivita + scripts/valida-schede.mjs.
  Versione 0.16.0 pubblicata. PIANO_DIC completato.

STATO: MODIFICHE DI DICEMBRE COMPLETATE

## Seconda parte di dicembre (PIANO_DIC2.md) — in corso
- E1 fatto: appello con «Infortunato» (I → INF nel giorno della prova) e «A riposo» (P → nuovo stato RIP, da recuperare
  ma con voto inseribile: STATI_BLOCCANTI = AS, INF), nota facoltativa (max 200, senza diagnosi). Mac e iPad.
- E2 fatto: note della lezione (src/dati/note.js, viste/note.js): bottone «Note…» nelle righe lezione, pagina «Note
  delle lezioni» (Ogni giorno), link dalla testata della classe; iPad `#/campo/note/<classe>/<data>` dalla home;
  sincronizzate (file voti v5, pacchetto). Schema 10 (migrazioneDicembre2.js): noteLezioni, firmeRE, impegni (circolare
  n. 30 in impegniCircolare.js), impostazioni.plessoAppartenenza = Manzoni.
- E4 fatto: Impegni (Ogni giorno → Impegni; src/impegni/impegni.js, viste/impegni.js). Tipi: attività funzionale,
  uscita/gita (classi, con me o senza: `eventiDaUscite` rigenera le lezioni non svolte, quelle a mano restano),
  sostituzione, altro. Circolare n. 30 caricata (40 voci), plesso di appartenenza modificabile. Riepilogo della
  settimana (pagina Impegni, e in Oggi il lunedì; copia testo/stampa), impegni di oggi in Oggi. Esporta .ics con due
  avvisi (giorno prima 18:00, 1 ora prima).
- E3 fatto: Calendario → «Mese» (predefinito) da settembre 2026: weekend, festività e ponti evidenziati; lezioni con
  stato (src/dati/firme.js `statoLezione`: firmata, da firmare, non svolta con chi/gita, da confermare, futura);
  impegni del giorno; «Segna firmate tutte le svolte del mese». Bottone «Firmata sul RE» nelle righe lezione
  (`firmeRE`). Piano delle prove dalla settimana del 1/09.
- E5 fatto: Progettazione con Claude (viste/claude.js, docs/progetto-claude.md importato con ?raw): link al Progetto
  (impostazioni.linkProgettoClaude, solo https://claude.ai/…; eccezione in CLAUDE.md §2.3 e privacy-check
  ALLOWED_HOSTS_FILE), istruzioni da copiare, «Importa da Claude» (src/formativo/daClaude.js, formato
  registro-motoria-claude: schede, lezioni, impegni; tutto o niente) e arrivo automatico dalla cartella «da-claude»
  dentro la cartella archivio (arrivi.js, backup prima, file spostato in importati). La skill schede-attivita lo cita.
- E6: guida, changelog 0.17.0, pubblicazione.

STATO: SECONDA PARTE DI DICEMBRE COMPLETATA

## Dopo la prova di Matteo (2026-12-01)
- Lezioni passate svolte di default (`esitoEffettivo` in azioni.js; `lezioniDaConfermare` ora vuoto; tolti conferme,
  contatore e «da confermare» dal calendario). Impegni: tipo «assenza» con `al` (più giorni); uscite e assenze con
  orario tolgono solo le lezioni coperte per intero; classe accompagnata = «entrambi». Versione 0.18.0.
- Assenze e uscite passate di Matteo consegnate come file «da Claude» (non nel repo): 29/10, 17–20/11, 13/11, 23/11,
  27/11. Da chiarire: «giovedì 5 ottobre» (il 5/10/2026 è lunedì); 13/11 la lezione di 5BB è alle 14:30, dopo l'uscita.
- 0.18.1: firme delle uscite con me (firme.js: firmeUscite/impostaFirmaUscita/firmaUscite, chiave `U|impegno|classe|data`
  in firmeRE): voce «Uscita CLASSE hh:mm–hh:mm» nel calendario a mese e nella settimana; nei giorni di mia assenza
  nessuna firma. Chiariti: la conferenza è del 5/11 (giovedì: 4BB e 5AB, mattina); 13/11 orario giusto (cambio turno).
  File unico consegnato (non nel repo) con tutte le assenze e uscite di ottobre–novembre.
- 0.18.2: `firme: { fino }` nei file da Claude (daClaude.js) per segnare firmate svolte e uscite fino a un giorno;
  consegnato a Matteo il file «firme fino al 01/12» (non nel repo).
