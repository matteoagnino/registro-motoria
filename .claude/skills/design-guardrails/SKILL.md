---
name: design-guardrails
description: Regole di design e di movimento di Matteo Agnino da applicare a ogni interfaccia, in ogni progetto. Usala SEMPRE quando progetti, scrivi, modifichi o rivedi UI, pagine, componenti, animazioni o transizioni (web, app, artifact, landing page, gestionali), anche se l'utente non la nomina. Contiene i 20 indicatori di "AI design slop" da evitare, le 20 regole di movimento con i valori concreti, il profilo di stile "Minimal grain" (gradienti con grana, tema chiaro/scuro) e le regole per il menu laterale.
---

# Design guardrails (Matteo Agnino)

Due elenchi forniti da Matteo il 2026-11-05 e il 2026-11-06. Valgono per ogni
progetto. Prima di consegnare un'interfaccia, ripassa entrambi gli elenchi e
dichiara le eccezioni con il motivo.

## A. Indicatori di "AI design slop": da non usare

1. Tag e pillole (badge arrotondati per gli stati): usa testo colorato con un segno.
2. Corsivi eccessivi.
3. Instrument Serif.
4. Crenatura negativa (`letter-spacing` negativo).
5. Interfacce sovraccariche di dettagli.
6. Abuso di divisori (linee tra ogni elemento): separa con spazio o contrasto di superficie.
7. Sfumature di colore e opacità: colori pieni, niente `opacity` o `color-mix` decorativi.
8. Contenitori con bordo: superfici piatte, niente bordo né ombra attorno alle schede.
9. Diagrammi dettagliati in sovrimpressione.
10. Testo prolisso e ridondante: togli le frasi che ripetono ciò che l'interfaccia già mostra.
11. Breadcrumb in stile codice (`home / area / pagina`).
12. Sezioni numerate.
13. Eyebrow (titoletti sopra i titoli).
14. Dithering.
15. Immagini ASCII.
16. Squircle (angoli molto arrotondati): 2-4 px.
17. Abuso di font monospaziati.
18. Sottotitoli in MAIUSCOLO.
19. Sfondi sfumati (gradienti).
20. Punti alla fine dei titoli.

Eccezioni accettabili, da dichiarare: bordo dei campi dei moduli (serve il
contrasto 3:1 WCAG), velo semitrasparente dietro fogli e modali.

## B. Regole di movimento

Curve da usare:
```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* entrate */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* spostamenti sullo schermo */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* fogli e cassetti */
```

1. **Ease-out per le entrate.** Mai ease-in nelle interfacce.
2. **Menu a tendina tra 150 e 250 ms.**
3. **Righe di elenco sfalsate di 30 ms**, con un tetto (circa 8 righe): non bloccare mai l'interazione.
4. **Scala a 0.97 alla pressione** (`:active { transform: scale(0.97) }`) su ogni elemento premibile.
5. **Allunga del 12% le manopole in movimento** (interruttori, cursori) mentre si spostano.
6. **Sfalsa i dettagli mentre si assestano**: prima il contenitore, poi i dettagli interni.
7. **Archi per gli oggetti che si spostano** tra due punti, non linee rette.
8. **Un impulso per confermare il successo** (scala 1 → 1.03 → 1 in circa 300 ms).
9. **Ease-in-out per gli spostamenti** di elementi già visibili.
10. **Popover che partono da scala 0.95** con opacità 0, mai da 0.
11. **Entrare dal punto di attivazione** (`transform-origin` sul pulsante che apre). Le modali restano centrate.
12. **Uscire verso il punto di attivazione.**
13. **Nessun rimbalzo nell'interfaccia di tutti i giorni**: molle solo per gesti e trascinamenti.
14. **Niente animazioni mentre si tiene premuto o si trascina**: l'elemento segue il dito, l'animazione parte al rilascio.
15. **Uscite più brevi del 20%** rispetto alle entrate.
16. **Sovrapporre vecchio e nuovo stato** (dissolvenza incrociata), mai uno spazio vuoto in mezzo.
17. **Maschere (`clip-path`) per rivelare contenuti e cambi di colore.**
18. **Dissolvenza incrociata delle icone con una leggera sfocatura** (circa 2 px).
19. **Effetto elastico oltre i limiti**: oltre il bordo l'elemento si muove sempre meno.
20. **Riusare lo stesso `layoutId`** (Motion) quando un elemento passa da una vista all'altra.

Sempre valide:
- Anima solo `transform` e `opacity`.
- Durate sotto i 300 ms per l'interfaccia; nessuna animazione per azioni da tastiera.
- `prefers-reduced-motion`: togli i movimenti, lascia dissolvenze brevi.
- Effetti al passaggio del mouse solo dentro `@media (hover: hover) and (pointer: fine)`.

## C. Profilo di stile "Minimal grain" (aggiunto il 2026-11-11)

Profilo opzionale: si usa quando il progetto lo dichiara (nel gestionale ASD Venaria
Reale è la direzione attiva). Quando è attivo, A.7 (solo per sfondo, grana e vetro),
A.14 e A.19 non valgono.

- **Sfondo:** gradiente costruito dai colori del marchio (2-3 macchie radiali
  sfocate, tenui) più una grana sopra. Grana = rumore SVG, niente immagini:
  ```css
  .grain::after {
    content: ""; position: fixed; inset: 0; pointer-events: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    opacity: var(--grain-opacity); /* 0.06-0.10 in chiaro, 0.04-0.06 in scuro */
    mix-blend-mode: overlay;
  }
  ```
  Colori, intensità e opacità della grana vanno nei token, per tema.
- **Superfici in vetro smerigliato** sopra il grain:
  `background: var(--vetro); backdrop-filter: blur(20px) saturate(140%)`.
  Il fondo del vetro deve garantire contrasto 4.5:1 del testo sul punto peggiore
  del gradiente. Fallback opaco con `@supports not (backdrop-filter: blur(1px))`
  e con `prefers-reduced-transparency`. Nessun bordo (A.8): la separazione è data
  da sfocatura e luminosità; al massimo un riflesso interno di 1 px.
- **Tema chiaro e scuro:** segue `prefers-color-scheme`, scelta manuale salvata;
  cambio tema con maschera `clip-path` (B.17), nessun lampo al caricamento.
- **Tipografia:** un solo grottesco minimal (es. Geist) con pesi diversi, cifre
  tabellari (`font-variant-numeric: tabular-nums`), font inclusi nel progetto.

## D. Menu laterale

- Ordine: logo e nome, ricerca, gruppi con titolo (mai MAIUSCOLO), impostazioni
  e aiuto, area avviso, profilo con uscita in fondo.
- Secondo livello espandibile sotto la voce madre, con sottili linee di gerarchia;
  **mai un terzo livello**.
- Comprimibile: 240 px aperto, 88 px a icone con tooltip del nome.
- Voci alte 40 px, 4 px tra voci, 24 px tra gruppi, margini 16 px.
- Voce attiva evidenziata, stato al passaggio del mouse, contatori allineati a destra.
- Area in basso per un solo avviso utile (call to action); su mobile il menu
  diventa barra in basso più foglio "Altro".
- Movimento: secondo livello 150-250 ms ease-out (B.2), uscita -20% (B.15),
  compressione ease-in-out (B.9), icone in dissolvenza incrociata (B.18).

## E. Regole di mestiere (da impeccable, 2026-11-11)

Tipografia
1. Corpo minimo 16 px; 14 px solo per testo secondario, mai nei campi dei moduli (iOS ingrandisce sotto 16 px).
2. Righe di testo da 65-75 caratteri (minimo 45); righe più larghe, interlinea maggiore.
3. Titoli con `text-wrap: balance`, paragrafi con `text-wrap: pretty`.

Layout e spazi
4. Più spazio sopra un titolo che sotto; i gruppi si separano con spazio più ampio, non con contenitori.
5. Spaziature solo dalla scala a base 4 (4, 8, 12, 16, 24, 40), mai valori arbitrari.
6. Target tattili di almeno 24 px, idealmente 44 px; densità delle tabelle in base alla frequenza d'uso.

Colore
7. Contrasto 4.5:1 per il testo, 3:1 per testo grande, icone, controlli e anello di focus, in ogni stato e tema.
8. Testo secondario su superfici colorate tinto dal colore di fondo, mai grigio generico.
9. Stati mai comunicati solo col colore: aggiungi testo, icona o forma.

Stati e moduli
10. Ogni controllo ha: normale, passaggio del mouse, focus, premuto, disabilitato, caricamento, errore, successo; focus sempre visibile.
11. Gli stati vuoti distinguono primo uso, nessun risultato, filtro, permesso ed errore, e propongono la prossima azione.
12. Errore accanto al campo, dati inseriti conservati, messaggio letto dagli screen reader (`aria-live`).

Testi
13. Azioni con verbo e oggetto ("Salva scheda", non "OK"); nelle conferme il nome dell'azione sta nel messaggio e nel pulsante.
14. Eliminazioni: nomina oggetto e conseguenza; preferisci "Annulla" dopo l'azione alla conferma prima, quando il recupero è sicuro.
15. Date, numeri e valute con `Intl` e lingua esplicita (`it-IT`), mai formati scritti a mano.

## Come applicarle

- Prima di scrivere CSS o componenti, scegli quali regole servono a quella schermata.
- Una regola che non ha un caso d'uso (es. non ci sono interruttori) non si forza: si applica quando il componente arriva.
- In revisione, elenca le violazioni trovate con file e riga.
