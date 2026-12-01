# CHANGELOG

## 0.18.2 — firme da file (2026-12-01)
- I file «da Claude» possono contenere `"firme": { "fino": "aaaa-mm-gg" }`: segna firmate sul RE tutte le lezioni
  svolte e le ore delle uscite fino a quel giorno; le lezioni non svolte (assenze, conferenze, lezioni tolte dalle
  uscite) restano senza firma.

## 0.18.1 — firme delle uscite (2026-12-01)
- Nei giorni di **tua assenza** (malattia, conferenze) non si firma nulla sul RE.
- Nelle **uscite con te** si firmano le ore passate fuori sulla **classe accompagnata**: nel calendario (mese e
  settimana) compare la voce «Uscita 5AB 08:30–16:30» da segnare firmata; conta tra le firme del mese e «Segna
  firmate tutte» la include. Le lezioni delle altre classi di quel giorno restano non svolte, senza firma.

## 0.18.0 — lezioni svolte di default, assenze (2026-12-01)
- Le lezioni passate sono **svolte di default**: si segnano solo quelle non svolte, con il motivo. Niente più conferme.
- Impegni: nuovo tipo **«Mia assenza»**, anche su più giorni (es. malattia): le tue lezioni di quei giorni non si
  svolgono. Uscite e assenze con l'orario tolgono solo le lezioni coperte per intero (una lezione fatta in parte resta
  svolta); la classe che accompagni risulta «entrambi».

## 0.17.2 — icona aggiornata anche sul Mac (2026-12-01)
- I file dell'icona hanno un nome nuovo, così Chrome li riscarica; identità dell'app installata fissata (`id`).

## 0.17.1 — nuova icona (2026-12-01)
- Icona dell'app per Dock del Mac e schermata Home dell'iPad: il campo visto dall'alto, con la traiettoria e il cono,
  su blu notte. Versione «maskable» con margini per le icone ritagliate.

## 0.17.0 — appello, note, calendario a mese, impegni, Claude (2026-12-01)
- **Appello**: anche «Infortunato» (→ INF nel giorno della prova) e «A riposo» (→ RIP: recupera alla lezione
  successiva, ma il voto si può dare lo stesso), con nota facoltativa. Mac e iPad.
- **Note della lezione** per classe e giorno, anche sull'iPad; pagina «Note delle lezioni».
- **Calendario a mese** da settembre con weekend, festività e ponti; lezioni firmate, da firmare sul registro
  elettronico, non svolte (con il motivo) e da confermare; «Segna firmate». Piano delle prove dal 1/09.
- **Impegni**: attività funzionali (circolare n. 30 caricata), uscite e gite (con o senza di te, le lezioni si
  aggiornano da sole), sostituzioni; plesso di appartenenza modificabile; «La tua settimana» il lunedì; calendario
  .ics con avvisi il giorno prima alle 18:00 e un'ora prima.
- **Progettazione con Claude**: collegamento al tuo Progetto su claude.ai, istruzioni da copiare, file da Claude
  (schede, lezioni, impegni) importati da soli dalla cartella «da-claude» o con un clic.

## 0.16.0 — agenda, materiale, lezioni e formazione (2026-12-01)
- **Trascrivi dall'agenda** (iPad e Mac): un tocco sul voto di ogni obiettivo per ogni alunno; il voto diretto («agenda»)
  vale al posto dei 4 indicatori ed è sincronizzato come gli altri voti.
- **Materiale** per plesso (nome, categoria, quantità, note), con copia dell'elenco tra i plessi. Le attività indicano
  gli attrezzi che servono: disponibilità per plesso e filtro «Fattibili in…».
- **Lezioni** da 4 momenti (3 attività + gioco a squadre finale), uguali nei due plessi: proposta automatica a regole
  fisse, modelli con tag, uso in una settimana per tutte le classi, registro delle lezioni svolte; sull'iPad la lezione
  del giorno nella home.
- **Materiale formativo**: documenti sul dispositivo con ricerca anche nel testo dei PDF, schede ricavate collegate al
  documento, **Importa schede** per le schede con disegno preparate da Claude (skill di progetto «schede-attivita»).

## 0.15.0 — piano delle prove e calendario di dicembre (2026-12-01)
- **Piano delle prove**: tabella classi × settimane in Prove in itinere. In ogni cella gli obiettivi della lezione;
  la prova si crea da sola con il codice successivo e la descrizione dagli obiettivi e arriva nel registro (Mac e
  iPad). Si può unire alla prova delle altre classi o a una prova esistente (es. Q1-G03 svolta in tempi diversi).
  La tabella comanda le date; una lezione non svolta fa scivolare la prova.
- **Dicembre**: palestra del Boncompagni agibile dal 30/11; basket al Boncompagni dal 01/12 (4 lezioni, senza 7–8/12)
  con la Q1-G02 alla 3ª lezione; Q1-G04 nella settimana del 30/11 (3.1, quinte del Boncompagni 3.2); Q1-G03 si chiama
  «Percorso motorio»; l'ultima lezione prima di Natale non è più libera.
- **Giochi della Gioventù**: 3 rilevazioni con 9 sessioni dal 18/01 uguali per tutte le classi (Super Gym in una
  lezione dedicata). Cancellazione dei risultati registrati finora con conferma (backup prima); l'iPad scarta i tempi
  vecchi alla sincronizzazione.

## 0.14.0 — riorganizzazione e nuovo aspetto (2026-12-01)
- **Menu più corto**: Oggi · Classe · Prove in itinere · Calendario · Giochi · Attività e giochi · Rubriche · Archivio e
  impostazioni. Le pagine della classe (Registro, Riepilogo e giudizi, Argo, Alunni) sono linguette della stessa classe.
  **Cerca (⌘K)**, percorso cliccabile in alto e «← Oggi» sempre presente.
- **Oggi**: orario a fasce con la pausa pranzo, classe in uso scelta da sola, esito con due bottoni (Svolta / Non
  svolta → perché), presenze e attività dalla riga della lezione.
- **Presenze** su iPad e Mac: assenti, ritardi e uscite con orario; l'appello segna la lezione svolta; assente nel
  giorno della prova = AS.
- **Prove in itinere**: tipo (pratico, scritto, orale), strumento/prova, rinvio a un giorno scelto e annullamento per
  una classe o per tutte. Un solo voto per obiettivo per alunno nella stessa data.
- **Argo**: per ogni prova il voto è subito accanto al nome, riga evidenziata, spunta «Copiato»; tutte le prove;
  giudizi di fine quadrimestre.
- **Scheda alunno** dal nome: voti, giudizi spiegati, presenze, infortuni.
- **Calendario unico**: settimana, lezioni della classe, chiusure e progetti.
- **Attività e giochi** su Mac e iPad: tag liberi che diventano un elenco, ricerca, collegamento alle lezioni.
- **iPad**: home «Oggi in palestra» con la lezione di adesso e i passi in ordine; il pacchetto classe resta solo
  come riserva senza Wi-Fi. Corretto: la data del recupero si sceglie davvero (prima si richiudeva il calendario).
- **Aspetto**: caratteri Barlow Condensed e Geist inclusi nell'app, sfondo Cielo o Parquet con grana, vetro su menu e
  barre, tema chiaro/scuro (Impostazioni → Aspetto).

## 0.13.0 — pagina «Oggi» e classe ricordata (2026-11-30)
- Nuova pagina di partenza «Oggi»: le lezioni del giorno (o le prossime, se oggi non ce ne sono) con i bottoni
  «Svolta / Assente io / Classe assente / Entrambi» e «Apri il registro di …» per andare dritti alla giornata giusta;
  le lezioni passate ancora da confermare («Conferma tutte come svolte» o «Rivedile nell'Agenda»); gli avvisi
  (Giochi, pochi voti a fine quadrimestre, recuperi in sospeso); le scorciatoie per la classe in uso.
- La classe scelta resta scelta in tutte le pagine (Registro, Riepilogo, Verifica, Calendario, Classi, Giochi) finché
  non ne scegli un'altra. Viene ricordata solo sul dispositivo (il codice della classe, nient'altro).
- «Settimana» resta nel menu come voce a sé (indirizzo nuovo: #/gestionale/settimana).

## 0.12.0 — penalità per stazione, schede e disegni (2026-11-03)
- Cronometro sull'iPad: scegli la stazione del circuito e vedi solo le sue penalità. Il totale resta quello dell'intero
  circuito e ogni stazione mostra i secondi già segnati; «Tutte» riporta l'elenco completo.
- Giochi sul Mac: selettore della prova, che lascia a schermo solo quella; calcolatore delle penalità filtrabile per stazione.
- Nuova voce «Schede e disegni»: scheda tecnica e disegno quotato in stile progetto delle 5 prove dei Giochi, rifatti sulle
  schede federali. Si stampano, si modificano e se ne aggiungono altri con «Nuova attività» (percorsi, circuiti, giochi, esercizi).
- Si possono allegare i PDF ufficiali: restano sul dispositivo. Schede e disegni arrivano sull'iPad con il pacchetto classe.

## 0.11.0 — agenda del docente (2026-10-28)
- Nuova voce di menu «Agenda»: la tua settimana, giorno per giorno, con tutte le lezioni. Per ognuna: «Svolta»,
  «Assente io», «Classe assente» o «Entrambi» (un secondo tocco toglie la scelta). Le assenze si segnano anche
  in anticipo; il motivo si può scrivere accanto (es. «Gita al museo»).
- Un'assenza rende la lezione non svolta e la programmazione si aggiorna da sola (stessa regola: una prova
  slitta al posto del suo recupero). Per le lezioni con prova si vede prima cosa succederebbe.
- «Sono assente tutto il giorno» per segnare in un colpo le lezioni di un giorno; «Assenza di più giorni…»
  per periodi più lunghi.
- «Conferma le lezioni svolte fino a oggi» per tutta la settimana; il numero rosso nel menu indica le lezioni
  passate ancora da confermare (con «Conferma tutte come svolte» per le settimane passate).

## 0.10.1 — giornate dei Giochi della Gioventù (2026-10-28)
- Calendario → Modifica giornata: spunta «Giochi della Gioventù». La giornata ha l'etichetta «Giochi».
- Non si sacrifica mai: se i cuscinetti finiscono, l'avviso propone di sacrificare una giornata che non è dei
  Giochi.
- Lezioni non svolte: le prove dei Giochi sono evidenziate («da recuperare per forza»).
- Settimana: avviso se una classe è rimasta indietro su una giornata dei Giochi che altre classi hanno già svolto.

## 0.10.0 — lezioni non svolte (2026-10-28)
- Settimana e Calendario: «Lezioni non svolte…». Scegli il giorno (o dal… al…) e il motivo: «Sono assente
  io» spunta tutte le classi che hanno lezione, «Gita o attività di alcune classi» le scegli tu. Per ogni
  lezione si vede subito cosa succede.
- Nuova regola di slittamento: una lezione senza prova si salta e la programmazione prosegue; una prova
  slitta alla lezione successiva della classe, al posto del recupero (che passa alla prima lezione libera),
  e le prove seguenti restano dove erano: la classe resta allineata alle altre. Se la regola dei giorni
  minimi tra prove non lo permette, la sequenza scala in avanti come prima.
- Calendario di una classe: il bottone di ogni riga si chiama «Non svolta…» e apre la stessa finestra;
  «Ripristina» annulla.

## 0.9.1 — recupero anche per gli infortunati (2026-10-28)
- Registro (Mac e iPad): per l'alunno infortunato (INF), come per l'assente, si segna il giorno in cui ha
  recuperato la prova («Recuperata il» sul Mac; «Recupera oggi» o un altro giorno sull'iPad). Fino ad allora
  i livelli sono bloccati e la prova è «da recuperare»; poi si registrano i livelli e il voto pesa alla data
  del recupero.

## 0.9.0 — infortunio, data di recupero, classi in ordine (2026-10-27)
- Registro (Mac e iPad): nuovo stato «INF» (Infortunio) tra chi è senza voto, con la durata: < 7 giorni
  (1 settimana), > 7, > 14, > 21, > 28 giorni oppure un periodo personalizzato (dal… al…). Nessun voto per
  quella prova; l'alunno conta come registrato e non finisce tra i «da recuperare». Compare in Verifica voti
  e nell'export Excel.
- Assenti: sull'iPad oltre a «Recupera oggi» si può scegliere il giorno del recupero; sul Mac la colonna si
  chiama «Recupero / durata» e il campo è etichettato «Recuperata il».
- Classi sempre in ordine: prima Boncompagni poi Manzoni, prima le quarte poi le quinte.
- Cambio classe con un tocco: sul Mac un bottone per classe (raggruppati per plesso) al posto dell'elenco a
  tendina; sull'iPad una striscia di classi in alto che porta alla stessa giornata dell'altra classe.

## 0.8.2 — settimana a griglia oraria (2026-10-21)
- Mac, Settimana: le lezioni sono disposte come in un orario scolastico, una riga per fascia oraria
  (orario a sinistra) e una colonna per giorno: le lezioni con lo stesso orario stanno sulla stessa riga.
  Giorni di chiusura tratteggiati, colonna di oggi evidenziata.

## 0.8.1 — elenco della classe fermo (2026-10-21)
- iPad: l'elenco della classe a lato non scorre più da solo quando cambia l'alunno attivo (i nomi restano
  fermi e leggibili); l'alunno attivo è solo evidenziato. L'elenco si scorre solo con il dito.

## 0.8.0 — sincronizzazione diretta Mac ↔ iPad (2026-10-20)
- Mac: Import/Export → «Sincronizza con l'iPad». iPad: «Sincronizza» nella schermata delle classi.
- Si inquadrano due QR (l'iPad legge quello del Mac, il Mac legge quello dell'iPad con la sua fotocamera):
  in un colpo solo i voti e i tempi dell'iPad arrivano sul Mac e le classi aggiornate tornano all'iPad.
- Collegamento diretto sulla stessa Wi-Fi, cifrato, senza Internet né server. Stesse regole dei file voti:
  backup prima di importare, i voti già presenti e cambiati restano da confermare («Rivedi le modifiche»).
- Se la rete non lo permette (spesso a scuola): hotspot del telefono, oppure i file voti come prima.
- Campo «Inserisci il codice a mano» se una fotocamera non è disponibile.
- iPad, registrazione voti: elenco della classe a lato (numero, nome, pallino di stato) per trovare subito
  un alunno preciso durante il gioco, quando le squadre non sono in ordine. Toccando un nome si va alla sua
  scheda e si passa in «scelta libera»: finito quell'alunno si resta lì invece di passare al successivo
  (toccando un cerchio della barra in fondo torna il passaggio automatico). Con l'iPad in verticale
  l'elenco si apre dal tasto «Elenco».
- Correzione: gli alunni ancora da registrare prendevano per errore lo stile dei riquadri vuoti (cerchi in
  fondo troppo grandi, nomi degli indicatori centrati nella scheda).

## 0.7.3 — correzione avviso cartella archivio (2026-10-19)
- Mac: l'avviso «Voti dall'iPad in pausa» si ripeteva a ogni controllo (ogni minuto e a ogni cambio di schermata)
  fino a riempire la pagina, e compariva senza il suo stile. Ora resta uno solo, in basso.

## 0.7.2 — alunno attivo in palestra (2026-10-19)
- iPad, registrazione voti: nella barra in fondo il cerchio dell'alunno a cui stai mettendo il voto è più grande,
  con un anello blu e il nome sotto; la barra scorre da sola per tenerlo in vista.
- L'alunno attivo segue lo scorrimento della pagina e passa all'alunno che tocchi.
- Finito un alunno (tutti i voti, oppure AS/NV/ES), la pagina passa da sola al prossimo ancora da registrare.

## 0.7.1 — nuova icona (2026-10-19)
- Icona «Slancio»: tre tratti in successione (arancio, verde, blu) su fondo chiaro, l'idea del movimento senza
  un singolo sport. SVG, PNG 192/512 (anche «maskable» per Android/Chrome) e icona 180 px per la schermata Home dell'iPad.

## 0.7.0 — regole Giochi decise, giudizi per Argo, iscrizione, avviso fine quadrimestre (2026-10-19)
- Giochi: punti 8…1 come nelle schede tecniche (scelta della scala tolta); spareggio su rispetto delle regole,
  comportamento e fair play.
- Riepilogo → «Giudizi per Argo»: giudizi da riportare in ordine di registro, con cosa controllare, e «Copia tabella».
- Giochi → Classifiche: Excel per l'iscrizione della classe proposta (colonne da completare con Argo).
- Settimana: nelle ultime due settimane del quadrimestre, alunni con pochi voti in A o B e lezioni rimaste.
- iPad: memoria protetta richiesta al browser e mostrata in «Esporta voti».

## 0.6.0 — cronometro dei Giochi sull'iPad (2026-10-19)
- Campo → classe → «Giochi: cronometro»: Super Gym School e Superiamo gli ostacoli, 1ª e 2ª rilevazione.
- VIA/STOP grandi, schermo sempre acceso durante la prova, conta-penalità con la tabella FGI 2025/26,
  «Salva e avanti» al prossimo alunno senza tempo, «Annulla».
- I tempi viaggiano nel file voti insieme ai voti: sul Mac entrano da soli nei Giochi (gli adattamenti restano),
  un tempo diverso da quello già presente va confermato.

## 0.5.0 — Argo, Giochi 2025/26, voti automatici e aiuti in palestra (2026-10-19)
- Import anagrafiche dall'Excel «Lista schede alunno» di Argo: anteprima, numeri di Argo per le classi vuote,
  nuovi in coda, ritirati segnati, nessun alunno cancellato, backup prima dell'import.
- Giochi secondo le schede 2025/26: riduzione del tempo ed esclusione dalla media per singola prova, circuito
  adattato, correttivo di classifica della classe (+0,5/+1), scala dei punti 8→1 o N→1.
- Voti dall'iPad al Mac in automatico: l'iPad salva il file nella cartella «voti-ipad», il Mac lo importa da solo
  (le modifiche a voti già presenti restano da confermare).
- iPad: banner «lezione di adesso» con recuperi in sospeso, anello di avanzamento e badge recuperi sulle classi,
  «Annulla» dopo ogni tocco, promemoria se ci sono voti non esportati da più di 24 ore.
- Mac: recuperi in sospeso e avanzamento delle prove nella Settimana, andamento dei voti nel Riepilogo.
- Schema dati v3 (correttivi Giochi per prova) con migrazione automatica.

## 0.4.0 — correzioni di calendario e recuperi (2026-10-19)
- 5B Boncompagni: «Venerdì 1» (10:30–12:30) dalla settimana del 19/10, ricostruito a ritroso; le settimane di
  vacanza intera non contano nell'alternanza.
- Prima settimana (14–18/09, orario ridotto) senza lezioni.
- Osservazione del progetto basket a Manzoni anticipata alla settimana del 19/10; la lezione di progetto
  successiva serve a recuperare gli assenti. Le giornate di progetto seguono la settimana indicata.
- Palestra Boncompagni inagibile fino a nuova comunicazione, con data modificabile dal Calendario.
- Prove recuperate: niente livelli a un assente senza data di recupero; «Recupera oggi» sull'iPad; peso e data
  dal giorno del recupero.
- Schema dati v2: migrazione automatica dei registri già salvati (solo dove i valori sono quelli iniziali).

## 0.3.0 — stile Apple (2026-10-12)
- Rivisto con la skill `apple-design` (emilkowalski/skills) e le Human Interface Guidelines di Apple.
- Font di sistema San Francisco (niente più font incorporati: app più leggera), titoli grandi con tracking negativo.
- Aspetto chiaro/scuro automatico dal sistema, su Mac e iPad.
- Barra laterale traslucida a gruppi (Didattica, Valutazione, Altro), nascondibile; barra strumenti traslucida.
- Livelli come capsule tinte con testo accessibile: tutte le combinazioni ≥ 4,5:1 (prima 2,4:1 sul livello 8).
- Risposta immediata alla pressione, finestre che si «materializzano», rispetto di riduci movimento / riduci trasparenza / aumenta contrasto.

## 0.2.0 — nuovo stile grafico (2026-10-07)
- Tema "pista tecnica" approvato da Matteo: gestionale scuro con griglia e accento arancio, font Archivo + IBM Plex Mono
  incorporati (offline), icone SVG, barra laterale comprimibile a icone (automatica su Registro/Riepilogo/Verifica).
- Registro compatto: livelli come blocchi colorati 10→5, fasce dei nuclei, legenda, contatori registrati/da recuperare.
- Riepilogo: medie colorate, giudizio unico «da riportare» cliccabile (definitivo marcato ✎ con il calcolato sotto),
  avvisi a icone, spiegazione del calcolo al clic sul valore.
- Modalità campo chiara ad alto contrasto: bottoni livello colorati, barra di avanzamento, navigazione alunni a colori.
- Stampa sempre chiara.
- Aggiornamenti: avviso «Nuova versione disponibile · Aggiorna ora» invece di restare bloccati sulla versione in cache.

## 0.1.0 — versione grezza (2026-10-06)
- M0: Vite + vitest + Playwright + ESLint; `.gitignore` anti-dati; `npm run privacy-check` + hook pre-commit.
- M1: motore di calcolo puro (voto prova, giudizi, pesi, medie ponderate, valore finale, soglie, stati, avvisi,
  regola 9 giorni) con il caso "Rossi" dei modelli Excel; IndexedDB, archivio JSON (File System Access + fallback),
  backup datati, schema versionato con migrazioni.
- M2: Classi e alunni (numeri fissi, Ritirato, ES, OP); Impostazioni di tutto il contenuto didattico.
- M3: pianificazione automatica 2026/27 (chiusure, venerdì alternati, basket, prova→recupero, cuscinetti,
  lezioni libere, lezioni saltate con slittamento); viste settimanale e per classe.
- M4: Registro con descrittori, Riepilogo con spiegazione del calcolo, Verifica voti stile Argo, export Excel.
- M5: modalità campo per iPad offline, pacchetto classe e file voti, import idempotente con conferma delle modifiche.
- M6: Giochi della Gioventù: tempi con penalità e correttivi, statistiche, classifiche 4ª/5ª, storico, proposta.
- M7: griglia di stampa A4 (nomi on/off), guida integrata, controlli di accessibilità di base, test zero rete.
- M8: e2e completi (7), backup/ripristino, `MANUALE.md`.
- Pubblicazione su GitHub Pages (2026-10-07): https://matteoagnino.github.io/registro-motoria/
