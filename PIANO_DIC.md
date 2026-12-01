# PIANO_DIC — modifiche decise da Matteo il 2026-12-01

Pubblicazione autorizzata. Prima parte (D1–D3) pubblicata appena pronta, poi il resto.
Regole di CLAUDE.md §2 sempre valide: i dati di Matteo cambiano solo con migrazioni versionate o con azioni che lui conferma.

## D1 — Piano delle prove (tabella) e calendario di dicembre — migrazione schema 8
- **Tabella** «Piano delle prove» (pagina Prove in itinere): classi a sinistra, settimane in alto. In una cella si
  scelgono uno o più obiettivi (max 4): la prova si crea da sola con codice progressivo (Q1-Gnn / Q2-Gnn secondo la
  data) e descrizione generata dagli obiettivi (modificabile). Si può unire la cella a una prova già presente in quella
  settimana per altre classi (stessa prova, obiettivi anche diversi per classe). Anche le settimane passate.
- **La tabella comanda le date**: `impostazioni.pianificazione = 'tabella'`; ogni prova sta alla lezione della classe
  in quella settimana (`perClasse[c].data`); niente sequenza automatica. Lezione non svolta → la prova scivola alla
  lezione successiva della classe. Obiettivi per classe: `perClasse[c].sottoObiettivi` (es. 5ª Boncompagni 3.2).
- **Migrazione 7→8** (sui dati di Matteo, solo se i valori sono ancora quelli iniziali):
  - palestra Boncompagni agibile dal 30/11 (vincolo spazio fino al 29/11);
  - progetto basket Boncompagni dal 01/12, 4 lezioni (7–8/12 già chiusi);
  - Q1-G03 → «Percorso motorio» (entrambi i plessi); Boncompagni senza data (la inserisce Matteo in tabella);
  - date attuali di tutte le prove fissate in tabella (per classe);
  - Q1-G02 Boncompagni alla 3ª lezione di basket (4AB, 5CB 22/12 · 4BB, 5AB 17/12 · 5BB 18/12);
  - nuova prova (primo codice libero, Q1-G04) nella settimana del 30/11 per tutte le classi: 3.1; 5AB, 5BB, 5CB: 3.2;
    tipo pratico, strumento «Osservazione durante il gioco» (Boncompagni: 1ª lezione di basket).
- Ultima lezione prima di Natale non più «libera» (tutte le classi): lezione strutturata con più gioco a squadre finale.

## D2 — Giochi della Gioventù
- Cancellazione per sempre dei risultati 2026/27: avviso con conferma sul Mac (backup prima); `giochi.azzeratiIl`
  fa sì che i tempi più vecchi arrivati dall'iPad vengano scartati e che l'iPad li tolga alla sincronizzazione.
- Rilevazioni: 3 (opzione B). Programma uguale per tutte le classi, dal 18/01:
  R1 18/01 Super Gym · 25/01 Ostacoli + Staffetta infinita · 01/02 Lancia, colpisci e corri + Spikeball;
  R2 01/03 · 08/03 · 15/03; R3 03/05 · 10/05 · 17/05. Nessun voto nel registro. Visibile in tabella, Oggi e iPad.

## D3 — chiusura prima parte: guida, changelog, test, pubblicazione

## D4 — Trascrizione rapida dall'agenda (iPad, anche Mac): classe → prova → per ogni alunno un tocco 5–10 per obiettivo;
voto diretto «da agenda» (media dei 4 indicatori arrotondata da Matteo) che vale al posto degli indicatori.

## D5 — Materiale per plesso: nome, categoria, quantità, note. Le attività indicano il materiale che serve; avviso se manca.

## D6 — Lezioni: 4 momenti (3 attività + gioco a squadre finale), uguali nei due plessi (materiale di entrambi).
Archivio di modelli con tag; «Crea lezione» propone attività per tag, età, materiale, meno usate di recente.
Modelli collegati alla lezione svolta (registro).

## D7 — Materiale formativo (PDF/documenti sul dispositivo, ricerca nel testo) + skill di progetto
`.claude/skills/schede-attivita` con le regole per trasformare descrizioni e documenti in schede, tag e blueprint.
