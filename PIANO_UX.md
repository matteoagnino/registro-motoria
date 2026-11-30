# PIANO_UX — riorganizzazione e nuovo design (decisa da Matteo il 2026-11-30)

Fonte: conversazione del 2026-11-30. Si consegna **tutto insieme** (una sola pubblicazione alla fine, già
autorizzata). Ogni batch: test verdi (`npm run lint && npm test && npm run e2e`), commit, riga in PROGRESS.md.
Backup del codice: tag locale `backup-pre-riorganizzazione-2026-11-30` = commit 45442ce (anche su main).
Le regole di CLAUDE.md §2 restano invalicabili (nessun dato personale, nessuna rete, migrazioni versionate,
backup prima di ogni import, nessuna cancellazione senza conferma).

## Uso reale (risposte di Matteo)
- Più frequenti: inserire/correggere voti, confermare lezioni, leggere riepiloghi, Giochi, giudizi per Argo
  (inserimento in Argo **a mano**). Settimana quasi mai (orario fisso salvo venerdì alterni).
- Ragiona **per classe**. iPad a scuola per voti; Mac a casa per programmazione e Argo.
- Usa molto Rubriche, Schede e disegni, Guida. Non capisce «Classi e alunni».
- iPad: la registrazione voti funziona (NON toccare il flusso); il resto è poco intuitivo e lento.
  Il pacchetto classe non serve: sincronizza direttamente Mac ↔ iPad.

## Batch (in ordine)

### B0 — Difetto: data del recupero sull'iPad
Il selettore data del recupero (campo/index.js `recuperoProva`) si apre e si richiude subito: si può scegliere
solo «oggi». Trovare la causa (probabile ri-render che sostituisce l'input mentre il picker è aperto) e
correggere; in più offrire le prossime lezioni della classe come scelte a un tocco. Test e2e.

### B1 — Ritocchi a «Oggi»
- Orario del giorno a fasce: 8:30–10:30, 10:30–12:30, **12:30–14:30 Pausa pranzo** (sempre visibile),
  14:30–16:30 (fasce dall'orario in Impostazioni, la pausa pranzo come fascia fissa configurabile).
- Esito lezione con **due bottoni**: «Svolta» e «Non svolta». «Non svolta» apre la scelta Assente io /
  Classe assente / Entrambi + motivo. (L'Agenda/Calendario usa lo stesso componente.)
- Classe in uso automatica **all'apertura e ogni volta che si torna su Oggi**: lezione in corso, altrimenti la
  successiva (pausa pranzo → 14:30; dopo l'ultima → prima del prossimo giorno di scuola). Scelta manuale valida
  finché non si torna su Oggi.
- «← Oggi» sempre presente in alto in tutte le pagine del gestionale.
- Collegare una o più attività dell'archivio alla lezione (facoltativo) dalla riga della lezione.

### B2 — Presenze (iPad soprattutto, anche Mac)
- Nuova raccolta `presenze` (migrazione schema): per classe+data, solo le eccezioni: {alunnoId, stato:
  'A'|'R'|'U', ora?: 'HH:MM'} (assente, ritardo con orario d'ingresso, uscita anticipata con orario).
- Tutti presenti di partenza; si toccano solo gli assenti/ritardi/uscite.
- Salvare le presenze **conferma la lezione come svolta**.
- Assente in una lezione con prova → stato **AS** automatico su tutti gli obiettivi della prova (da recuperare);
  ritardi e uscite non cambiano i voti.
- iPad: schermata Presenze come primo passo della lezione; sincronizzazione Mac ↔ iPad delle presenze.
- Mac: presenze dalla riga della lezione in Oggi/Calendario e nella scheda alunno.

### B3 — Prove in itinere (nuova pagina, sostituisce la sequenza giornate del Calendario)
- Elenco di tutte le prove programmate: data per classe, tipo (**scritto / orale / pratico**), **strumento/prova**
  (cosa viene fatto/osservato), obiettivi valutati (sotto-obiettivi), stato (programmata, svolta, rinviata,
  annullata), quanti voti mancano.
- Crea prova (e calendarizzala), Modifica, **Rinvia** (per una classe o per tutte; **data scelta da Matteo**),
  **Annulla** (per una classe o per tutte; conferma; se ci sono voti, secondo sì e nessuna cancellazione dei voti
  senza conferma). Avviso se si tratta di una prova dei Giochi (devono restare uguali per tutte le classi).
- Regola: **un solo voto per obiettivo per alunno nella stessa data** (validazione con messaggio chiaro).
- Nuovi campi su giornata: `tipoProva`, `strumento`; eccezioni per classe (`perClasse[codice] = {data?,
  annullata?}`) con migrazione; il planner rispetta date imposte e annullamenti per classe. Test sul planner.

### B4 — Classe: Registro · Riepilogo e giudizi · Argo · Alunni (linguette)
- Una sola voce «Classe» con selettore classe in alto e linguette. «Classi e alunni» diventa la linguetta
  Alunni (elenco, aggiunta, import da Argo, OP, ritirati) con testi che ne spiegano l'uso.
- **Argo**: scegli la prova → tabella con nome e **subito accanto** data, tipo, strumento, obiettivi valutati,
  voto per obiettivo; righe alternate, riga toccata evidenziata per tutta la larghezza, spunta «copiato in Argo»
  (salvata). Nessuna colonna lontana dal nome. Anche voto/giudizio di fine quadrimestre per i giudizi.
- Intestazioni delle tabelle che restano in vista (sticky) anche scorrendo la pagina.

### B5 — Scheda alunno
Tocco sul nome nel registro (e in Riepilogo/Argo/Alunni) → foglio con: voti per prova e obiettivo, medie per
nucleo e voto/giudizio con spiegazione del calcolo, presenze (assenze, ritardi, uscite con orari), infortuni,
recuperi in sospeso, obiettivi personalizzati. Link a correggere il singolo voto.

### B6 — Calendario unico
Settimana + Agenda + Calendario in una pagina: vista settimana (orario con pausa pranzo, esiti, presenze),
elenco lezioni della classe, chiusure e palestre non agibili, «Lezioni non svolte» in un solo posto.

### B7 — Attività e giochi (archivio)
- Estende «Schede e disegni»: ogni attività ha tag **liberi** che, una volta inseriti, si scelgono da un
  elenco (unione dei tag usati + elenco iniziale: schemi motori di base, coordinazione, equilibrio, giochi di
  regole, giochi di squadra, riscaldamento, Giochi della Gioventù).
- Ricerca per testo e tag; creazione e modifica **anche dall'iPad**; sincronizzazione nei due sensi.
- Collegamento attività ↔ lezione (classe+data); nella scheda attività: «proposta il … con …».

### B8 — Menu, navigazione, nomi
Menu: Oggi · Classe · Prove in itinere · Calendario · Giochi · Attività e giochi · Rubriche · Archivio e
impostazioni (Archivio e backup, Impostazioni, Guida). Ricerca rapida ⌘K (classi, alunni, prove, attività,
azioni). Percorso cliccabile in alto (non in stile codice) + «← Oggi». Vecchi indirizzi reindirizzati.
Pacchetto classe tolto dal flusso normale (resta come riserva in Archivio).

### B9 — iPad ridisegnato
Home campo: classe in uso automatica (come Oggi), Presenze → Registrazione voti (flusso invariato) →
Cronometro → Schede Giochi → Archivio attività → Sincronizza. Bottoni grandi, pochi tocchi.

### B10 — Design (design-guardrails + impostazione di Venaria)
- Skill: `.claude/skills/design-guardrails` (di Matteo) + `apple-design`, `emil-design-eng`, `gestures`.
- Profilo «Minimal grain»: sfondo con 2–3 macchie radiali tenui + grana SVG; vetro smerigliato su menu, barre,
  fogli e avvisi (ripiego opaco con `prefers-reduced-transparency` e senza backdrop-filter); schede solide.
- Gradiente proposto: **«Cielo»** (blu notte → azzurro → acqua, predefinito) e **«Parquet»** (miele → sabbia →
  avorio), scelta in Impostazioni → Aspetto. Lontani dai colori dei nuclei, che restano ai dati.
- Caratteri inclusi nel progetto (npm @fontsource, nessuna rete): Barlow Condensed per titoli, Geist per il
  resto, cifre tabellari. Tema chiaro/scuro (preferenza di sistema + scelta salvata).
- Niente pillole/badge (stati = testo colorato con un segno), niente occhielli, niente briciole in stile codice,
  niente bordi/divisori decorativi; codici dei sotto-obiettivi come testo colore nucleo con quadratino.
- Movimento: curve e durate della skill (B), scala 0.97 alla pressione, `prefers-reduced-motion`.
- Contrasti 4.5:1 verificati da un test; target ≥ 44 px su iPad.

### B11 — Chiusura
Guida e MANUALE aggiornati, CHANGELOG, PROGRESS (`STATO: RIORGANIZZAZIONE UX COMPLETATA`), FEEDBACK chiuse,
build, privacy-check, push su main, deploy GitHub Pages, messaggio finale a Matteo con cosa provare.
