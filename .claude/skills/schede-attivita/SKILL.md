---
name: schede-attivita
description: Trasforma in schede di Registro Motoria (scheda tecnica, tag, attrezzi e disegno blueprint quotato) le attività che Matteo descrive o i documenti formativi che carica (regolamenti, schede federali, guide didattiche, PDF, foto di pagine). Usala SEMPRE quando Matteo manda una descrizione di un gioco, esercizio, percorso o circuito, o un documento da cui ricavare giochi e regole, e chiede schede, disegni, blueprint o un file da importare in «Attività e giochi».
---

# Schede delle attività per Registro Motoria

Produci un file JSON che Matteo importa in **Attività e giochi → «Importa schede…»** o in **Progettazione con
Claude → «Importa da Claude»** (il gestionale fa un backup prima). Va bene il formato `registro-motoria-attivita`
qui sotto oppure il formato completo `registro-motoria-claude` (schede, lezioni, impegni) descritto in
`docs/progetto-claude.md`. Se puoi scrivere sul suo Google Drive, salvalo in «Il mio Drive › registro motoria ›
backup › da-claude»: il gestionale sul Mac lo importa da solo. Non toccare mai i suoi dati in altro modo.

## 0. Privacy e diritti
- Nei documenti possono comparire nomi di alunni o dati personali: **non trascriverli mai** (né nelle schede né in
  chat). Se un documento contiene valutazioni o nomi di alunni, fermati e avvisa Matteo.
- Il file delle schede **non va nel repository** (il repo è pubblico e i materiali possono avere diritti): scrivilo
  nella cartella di lavoro temporanea (scratchpad) o in `outputs/` e consegnalo a Matteo. Riassumi con parole tue:
  niente copie lunghe di testi protetti; nel campo `fonte` cita il documento (titolo, ente, anno, pagina).

## 1. Prima di scrivere
1. Leggi il materiale per intero. Per un documento con più giochi: un'attività per gioco/esercizio/percorso.
2. Se una regola essenziale manca o è ambigua (spazio, numero di giocatori, punteggio), scegli l'ipotesi più
   semplice adatta alla primaria (4ª–5ª) e scrivila nelle `note` («Ipotesi: …»). Non inventare misure ufficiali.
3. Lezione di riferimento: 120' con 3 attività + gioco a squadre finale; classi di 20–25 alunni; palestre dei plessi
   Manzoni e Boncompagni (chiedi le misure se servono e non le sai; altrimenti campo 18 × 9 m).

## 2. Formato del file
```json
{
  "formato": "registro-motoria-attivita",
  "versione": 1,
  "attivita": [ { …attività… } ]
}
```
Ogni attività:
| campo | regole |
|---|---|
| `id` | slug minuscolo senza accenti + suffisso breve, es. `palla-prigioniera-k3f`; stabile se rigeneri la stessa scheda (così si aggiorna invece di duplicarsi) |
| `nome` | nome breve e chiaro, senza punto finale |
| `tipo` | uno tra `circuito`, `percorso`, `gioco`, `esercizio` |
| `gruppo` | facoltativo (es. «Giochi della Gioventù», «Riscaldamento») |
| `tag` | 2–5 tag in minuscolo; usa prima quelli esistenti: `schemi motori di base`, `coordinazione`, `equilibrio`, `giochi di regole`, `giochi di squadra`, `riscaldamento`, `Giochi della Gioventù`; se ne serve uno nuovo, breve e riusabile (es. `lanci e prese`, `orientamento spaziale`). Il gioco finale di squadra ha sempre `giochi di squadra` |
| `attrezzi` | `[{ "nome": "Coni", "quantita": 8 }]` con nomi semplici al plurale (Coni, Cinesini, Cerchi, Palloni da minivolley, Palline da tennis, Ostacoli bassi, Funicelle, Bacchette, Tappeti, Casacche, Box/cubone): così il gestionale li confronta con il Materiale dei due plessi |
| `proveGiochi` | `null` (salvo le prove ufficiali dei Giochi) |
| `scheda` | testi brevi, frasi complete, italiano semplice: `spazio`, `materiale`, `allestimento`, `svolgimento`, `punteggio`, `adattamenti`, `note`, `fonte` (ometti quelli vuoti). `svolgimento` con passi numerati «1 …\n2 …». `adattamenti`: inclusione (motoria, visiva, uditiva) senza diagnosi |
| `disegno` | vedi §3 |

## 3. Il disegno blueprint
`{ "larghezza": 18, "altezza": 9, "elementi": [ … ] }` — misure **in metri**, origine **in alto a sinistra**, x verso
destra, y verso il basso. Lato del campo tra 1 e 60 m. Ogni elemento ha `tipo` e coordinate:
- **punti** (`x`, `y` al centro): `cono`, `cinesino`, `cerchio` (`d` diametro, 0,7), `ostacolo` e `bacchetta`
  (`l` lunghezza, `rot` gradi: 90 = di traverso alla corsa orizzontale), `tappeto` (`l`, `a`), `box` (`l`, `a`),
  `palla`, `pallina`, `funicella`, `persona` (alunno; `etichetta` facoltativa, es. «Via», «A»), `stazione` (`n`
  numero), `testo` (`testo`).
- **segmenti** (`x`, `y` → `x2`, `y2`): `linea` (`tratteggio: true` per corsie e limiti), `rete`, `freccia`
  (direzione di corsa; `curva` in metri per gli archi, segno = lato), `quota` (misura da mostrare; la scritta è la
  distanza calcolata).

Regole: stazioni numerate nell'ordine di svolgimento; frecce che collegano le stazioni; almeno una `quota` per le
misure che contano (distanze tra ostacoli, lato del campo di gioco); `persona` con `etichetta` «Via» alla partenza;
niente sovrapposizioni (lascia ≥ 0,4 m tra elementi); se la fonte non dà la misura, posizione **indicativa** e lo
scrivi in `note`. Per i giochi a squadre: linee del campo, metà campo, zone, una `persona` per squadra con etichetta.

## 4. Controllo prima di consegnare
Da `registro-motoria/`: `node scripts/valida-schede.mjs <file.json>` → deve stampare «✔». Poi consegna il file a
Matteo con un riepilogo: per ogni scheda nome, tipo, tag, attrezzi e le ipotesi fatte.

## 5. Lezioni
Se Matteo chiede lezioni complete: proponi 4 momenti (3 attività + gioco a squadre finale) che si possano fare in
entrambi i plessi, con le schede che mancano nel file; la lezione la compone lui in **Risorse → Lezioni** (o con
«Proponi i momenti vuoti»).
