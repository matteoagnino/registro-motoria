# Manuale — Registro Motoria

## 1. Avviare l'app sul Mac (senza internet e senza spese)
Finché GitHub Pages non è attivo (vedi DOMANDE D1) l'app si usa in locale:
```bash
cd ~/Desktop/WORKSPACE/registro-motoria
npm run build && npm run preview
```
Apri **Chrome** su `http://localhost:4173` → **Gestionale**. Chrome: menu ⋮ → «Installa Registro Motoria»
per averla come app nel Dock. Quando sarà su GitHub Pages basterà aprire l'indirizzo della pagina.

## 2. Installarla sull'iPad
Apri https://matteoagnino.github.io/registro-motoria/ in **Safari** → Condividi → **Aggiungi a Home**.
Apri l'app una volta con la rete: da quel momento funziona **offline** anche in palestra.
Scegli **Campo**.

## 3. Come è organizzato
Menu: **Oggi** · **Classe** (Registro, Riepilogo e giudizi, Argo, Alunni) · **Prove in itinere** · **Calendario** ·
**Giochi** · **Attività e giochi** · **Rubriche** · **Archivio e impostazioni** (Archivio e backup, Impostazioni, Guida).
**Cerca** (⌘K) apre qualunque classe, alunno, prova o attività. **← Oggi** in alto riporta alla pagina di partenza.

## 4. Primo avvio sul Mac
1. **Classe → Alunni** → per ogni classe «Incolla elenco…» o «Importa da Argo»: numeri fissi tutto l'anno.
   Chi lascia → Stato «Ritirato» (non si cancella). OP → spunta e «Obiettivi…».
2. **Archivio e backup → Scegli cartella archivio**: consigliata la cartella del Drive d'istituto sincronizzata sul Mac.
3. **Impostazioni → Calendario**: chiusure, ponti, settimana «Venerdì 1» della 5B Boncompagni.
4. **Prove in itinere**: crea le prove con tipo (pratico, scritto, orale), strumento/prova e obiettivi (max 4 per
   livello). La data di ogni classe si calcola dalla sequenza; «Rinvia…» fissa un giorno scelto, «Annulla…» la toglie,
   per una classe o per tutte.

## 5. Ogni giorno
- **Oggi**: la classe in uso è scelta da sola (in lezione adesso o la prossima). Per ogni lezione: **Fai l'appello**,
  **Svolta / Non svolta** (poi il perché), **Attività svolte**, **Apri il registro**.
- **Presenze**: tutti presenti di partenza; tocca assenti, ritardi e uscite (con orario). L'appello segna la lezione
  come svolta; un assente nel giorno di una prova diventa AS.
- **iPad** («Oggi in palestra»): stessi passi in ordine, poi i voti con il flusso di sempre.
- **Sincronizza** (stessa Wi-Fi, due QR): voti, presenze e attività passano nei due sensi. Senza Wi-Fi:
  Archivio e backup → «Senza Wi-Fi» (pacchetto classe e file voti con AirDrop).

## 6. Argo e fine quadrimestre
**Classe → Argo → Per prova**: scegli la prova; data, tipo, strumento e obiettivi in alto, il voto di ogni obiettivo
subito accanto al nome. Tocca la riga per evidenziarla, spunta «Copiato». **Tutte le prove** è il quadro di confronto,
**Fine quadrimestre** la tabella dei giudizi da copiare. Un solo voto per obiettivo per alunno nella stessa data.
**Riepilogo e giudizi**: rubrica di processo, avvisi, giudizio definitivo (tuo, prevale). Tocca il nome di un alunno
per la sua scheda. **Archivio e backup → Excel** per il documento di valutazione.

## 7. Backup e ripristino
- Nel browser: uno al giorno + uno prima di ogni import, sincronizzazione o ripristino (ultimi 20) → «Ripristina».
- Su file: cartella archivio (automatico) o «Scarica archivio». Per spostarti su un altro Mac: «Carica archivio da file…».
- I file `.rmpack.json`, `.rmvoti.json`, archivi ed Excel contengono dati degli alunni: tienili solo nelle tue cartelle.

## 8. Giochi della Gioventù e Attività
**Attività e giochi**: archivio con scheda, disegno e tag (liberi; i tag usati diventano sceglibili), ricerca per
parola e per tag, su Mac e iPad.

**Giochi** → classe e rilevazione → tempi Super Gym (con calcolatore penalità «+»), ostacoli, prove di squadra per
gruppi, fair play. «Classifiche e proposta» mostra classifiche separate 4ª/5ª (punti 8…1) e la classe da iscrivere;
«Archivia nello storico» alimenta lo storico pluriennale.
