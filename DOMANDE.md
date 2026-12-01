# DOMANDE — dubbi di dominio e ipotesi adottate

Formato: domanda · ipotesi prudente adottata · dove si cambia. Rispondi pure qui sotto ogni voce.

- ~~**D1 · GitHub non collegato.**~~ **Risolta il 2026-10-07**: login fatto, repository creato, Pages attivo su https://matteoagnino.github.io/registro-motoria/. `gh auth status` dice che il Mac non è autenticato su GitHub, quindi non
  posso creare il repository `matteoagnino/registro-motoria` né pubblicare su GitHub Pages.
  *Ipotesi*: tutto il lavoro resta in git locale; `npm run deploy` è pronto. *Azione per Matteo*:
  `gh auth login`, poi `gh repo create matteoagnino/registro-motoria --public --source . --push` e `npm run deploy`.
- ~~**D2 · 5B Boncompagni, venerdì alternati.**~~ **Risolta il 2026-10-19**: la settimana del 19/10/2026 è
  «Venerdì 1» (10:30–12:30); l'alternanza è ricostruita da lì in avanti e a ritroso. La prima settimana
  (14–18/09, orario ridotto fino alle 12:30) non ha lezioni: solo supporto alle classi.
  *Ipotesi residua (D2-bis)*: le settimane di vacanza intera (lun–ven chiusi, es. 28/12–01/01) **non contano**
  nell'alternanza, che riprende da dove si era fermata (venerdì 08/01/2027 = «Venerdì 1»). Se a gennaio la
  fascia non torna, dimmelo: si cambia la settimana di riferimento in Impostazioni.
- ~~**D3 · Settimana di Q1-G03 a Boncompagni.**~~ **Risolta il 2026-10-19**: finito il basket a Manzoni i due
  plessi seguono lo stesso programma (stessa settimana di Manzoni). La palestra di Boncompagni resta inagibile
  «fino a nuova comunicazione»: le lezioni restano segnate «in aula». Quando riapre, metti la data in
  Calendario → Progetti e palestre non agibili → «Fino al».
- **D4 · Progetto basket a Boncompagni**: date non ancora comunicate → **stand-by**. Q1-G02 resta «da
  pianificare» per le classi Boncompagni finché non inserisci le date in Calendario → Progetti.
- ~~**D5 · Prova recuperata.**~~ **Risolta il 2026-10-19**: il voto si registra il giorno in cui l'alunno
  sostiene davvero la prova. Un alunno AS non può avere livelli finché non c'è la data del recupero
  (Mac: colonna «Recup.»; iPad: bottone «Recupera oggi»); peso e data della prova seguono il giorno del recupero.
- ~~**D6 · Classifica Giochi.**~~ **Risolta il 2026-10-19**: punti per posizione come nelle schede tecniche
  (8, 7, … 1; dall'8ª in giù 1 punto); a parità di punti spareggio sul rispetto delle regole, il comportamento e il
  fair play della classe (tuo giudizio 1–10). Media dei tempi sui presenti; 4ª e 5ª separate.
- ~~**D7 · Correttivo disabilità Giochi.**~~ **Risolta il 2026-10-19** con le schede 2025/26: per ogni alunno
  e prova a tempo si può indicare una riduzione del tempo (FIDAL, es. −30%/−50%), escludere il risultato dalla media
  (casi più complessi) o segnare il circuito adattato (FGI); per ogni prova la classe può ricevere un correttivo di
  classifica (+0,5/+1). Valori e motivi li decidi tu, senza scrivere diagnosi.

## 2026-10-27 · Infortunio e recupero
L'alunno infortunato (stato INF) recupera poi la prova come un assente? Ipotesi prudente adottata: no,
INF significa «senza voto» per quella prova (come NV) e non compare tra i «da recuperare». Se rientra in
tempo per recuperare, basta cambiare il suo stato in AS e indicare la data del recupero.
**Risposta di Matteo (2026-10-28):** anche l'infortunato recupera la prova come l'assente (fatto nella 0.9.1).

## 2026-11-03 · «Scegliere la prova» nella pagina dei Giochi
Con 30 penalità sul cronometro, ho inteso «prova» come stazione del circuito: sull'iPad si sceglie la stazione e si vedono
solo le sue penalità. Sul Mac la pagina Giochi ha anche il selettore della prova (Super Gym, Ostacoli…). Se intendevi altro, dimmelo.

## D-UX1 (2026-12-01) — scelte fatte durante la riorganizzazione
- Caratteri: Barlow Condensed e Geist come in Venaria, inclusi nell'app da npm (@fontsource, licenza OFL, nessuna rete
  a runtime). Non erano nell'elenco delle dipendenze di CLAUDE.md §3: aggiunti perché gratuiti e locali.
- Raggi degli angoli: la skill design-guardrails dice 2–4 px, Venaria usa 20 px per le schede. Ho seguito la skill (4 px).
- Sfondo: «Cielo» predefinito, «Parquet» in alternativa (Impostazioni → Aspetto). Se preferisci altri colori, dimmelo.
- Rinvio di una prova «per tutte»: ogni classe la fa alla sua prima lezione dal giorno scelto.
- Annullare una prova non cancella i voti già registrati: restano e tornano validi se la ripristini.

## D-DIC (2026-12-01) — scelte fatte nelle modifiche di dicembre
- Lettura del testo dei PDF: libreria pdfjs-dist (gratuita, locale, caricata solo nella pagina Materiale formativo).
  Non era nell'elenco delle dipendenze di CLAUDE.md §3: aggiunta perché senza rete.
- Le prove dei Giochi non danno voti nel registro (opzione B): sono sessioni nel programma, uguali per tutte le classi.
- Tempi dei Giochi: dopo la conferma sul Mac, l'iPad toglie da solo i tempi vecchi alla sincronizzazione (non serve una
  seconda conferma sull'iPad).
- Se la lezione di una sessione dei Giochi salta per una classe, la sessione non si sposta da sola: recuperala tu.
