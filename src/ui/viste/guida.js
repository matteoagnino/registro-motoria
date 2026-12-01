// Guida rapida integrata.
import { h } from '../dom.js';
import { intestazione } from './comuni.js';

const PASSI = [
  ['Dove trovo cosa', [
    'Oggi: si apre per prima. Orario del giorno (con la pausa pranzo), la classe in uso scelta da sola (quella in lezione adesso o la prossima), le lezioni passate da confermare e gli avvisi.',
    'Classe: Registro, Riepilogo e giudizi, Argo, Alunni. La classe resta la stessa passando da una linguetta all\'altra; si cambia in alto.',
    'Prove in itinere → Piano delle prove: classi a sinistra, settimane in alto. Tocca una cella e scegli gli obiettivi della lezione: la prova nasce da sola (codice e descrizione) e compare nel registro su Mac e iPad. Puoi unirla alla prova delle altre classi o a una prova esistente; anche nelle settimane passate.',
    'La tabella comanda le date: una lezione non svolta fa scivolare la prova alla lezione successiva. In «Elenco delle prove» modifichi descrizione, tipo e strumento, rinvii o annulli.',
    'Calendario: la settimana (esito e presenze di ogni lezione), le lezioni di una classe, chiusure e progetti. «Lezioni non svolte…» per più giorni insieme.',
    'Cerca (⌘K): scrivi una classe, un alunno, una prova, un\'attività o cosa vuoi fare. «← Oggi» in alto riporta sempre alla pagina di partenza.'
  ]],
  ['Calendario e impegni', [
    'Calendario → Mese (da settembre): weekend, festività e ponti evidenziati. Lezioni: ✓ firmata, ! svolta ma da firmare sul registro elettronico, ✕ non svolta (io, classe, entrambi, gita), ? da confermare. «Segna firmate tutte le svolte del mese» quando hai firmato.',
    'Impegni: attività funzionali (la circolare n. 30 è già caricata), uscite e gite (con te: le tue lezioni di quel giorno non si svolgono; senza di te: solo quella della classe), sostituzioni. Il lunedì in Oggi trovi «La tua settimana».',
    '«Esporta nel calendario (.ics)»: apri il file con Calendario o Google Calendar e avrai gli avvisi il giorno prima alle 18:00 e un\'ora prima. Dopo una modifica, esportalo di nuovo.'
  ]],
  ['Ogni lezione', [
    'Presenze: «Fai l\'appello» (iPad o Mac). Tutti presenti di partenza: tocca solo assenti, ritardi e uscite (con l\'orario), infortunati e a riposo (nota facoltativa, senza diagnosi). Salvare l\'appello segna la lezione come svolta. Nel giorno di una prova: assente → AS, infortunato → INF, a riposo → RIP (recupera alla lezione successiva, ma il voto puoi darlo lo stesso).',
    'Note della lezione: «Note…» nella riga della lezione (anche sull\'iPad). Le ritrovi in «Note delle lezioni» e dalla pagina della classe.',
    'Esito: «Svolta» oppure «Non svolta» e poi il perché (Assente io, Classe assente, Entrambi). Una prova non svolta slitta da sola.',
    'Attività svolte: collega alla lezione i giochi e gli esercizi proposti. Li ritrovi nella scheda dell\'attività.'
  ]],
  ['In palestra (iPad)', [
    'La home mostra la lezione di adesso con i passi in ordine: appello, voti, attività, cronometro.',
    'Voti: tocca i livelli 10–5 di ogni indicatore (tocco lungo = descrittore). Recupero di un assente: «Recupera oggi», una delle prossime lezioni o «Altro giorno…».',
    'Sincronizza: Mac e iPad sulla stessa Wi-Fi, si inquadrano due QR e passano voti, presenze e attività nei due sensi. Senza Wi-Fi: file con AirDrop (Archivio e backup → «Senza Wi-Fi»).'
  ]],
  ['Argo e fine quadrimestre', [
    'Argo → Per prova: scegli la prova; per ogni alunno il voto di ogni obiettivo sta subito accanto al nome, con la data del voto. La riga toccata si evidenzia; spunta «Copiato» man mano.',
    'Un solo voto per obiettivo per alunno nella stessa data: l\'app lo controlla quando fissi un recupero.',
    'Riepilogo e giudizi: compila la rubrica di processo, controlla gli avvisi; il giudizio definitivo è tuo e prevale. Argo → Fine quadrimestre: tabella da copiare.',
    'Tocca il nome di un alunno per la sua scheda: voti, giudizi spiegati, presenze, infortuni.'
  ]],
  ['Giochi della Gioventù', [
    'Dal 18/01 tre giri di prove (gennaio-febbraio, marzo, maggio), uguali per tutte le classi: Super Gym in una lezione dedicata, poi Ostacoli + Staffetta infinita, poi Lancia, colpisci e corri + Spikeball. Le sessioni compaiono nel piano delle prove, in Oggi e sull\'iPad.',
    'I tempi non sono voti. I risultati registrati prima di dicembre si cancellano con la conferma nella pagina Giochi (prima viene fatto un backup).'
  ]],
  ['Dall\'agenda al registro', [
    'Trascrivi dall\'agenda (iPad: dalla classe; Mac: Registro → «Trascrivi dall\'agenda»): per ogni alunno un tocco sul voto di ogni obiettivo, cioè la media dei 4 indicatori che hai segnato in agenda. Finita una riga si passa da soli alla successiva. Nel registro il voto è segnato «agenda».'
  ]],
  ['Lezioni, materiale e formazione', [
    'Lezioni: quattro momenti (tre attività + il gioco a squadre finale), uguali nei due plessi. «Proponi i momenti vuoti» sceglie per tag, materiale dei due plessi e attività usate meno di recente. «Usa in una settimana…» la collega alle lezioni delle classi; nella riga della lezione, «Lezione…».',
    'Materiale: gli attrezzi di ciascun plesso con le quantità. Nelle attività indichi cosa serve: vedi subito dove si possono fare e filtri «Fattibili in…».',
    'Materiale formativo: carica PDF, immagini e testi (restano sul dispositivo) e cerca anche nel testo dei PDF. Da un documento crei una scheda, oppure lo mandi a Claude che prepara schede e disegni da importare con «Importa schede…».'
  ]],
  ['Progettazione con Claude', [
    'Apre il tuo Progetto su claude.ai (il gestionale non manda dati). Copia lì le istruzioni dalla pagina e carica il materiale formativo. I file che Claude salva in «da-claude» dentro la cartella archivio arrivano da soli; altrimenti «Importa da Claude».'
  ]],
  ['Attività e giochi', [
    'Archivio di percorsi, circuiti, giochi ed esercizi, su Mac e iPad: scheda tecnica, disegno quotato e tag. Cerca per parola o tocca i tag per filtrare.',
    'I tag sono liberi: uno nuovo, una volta usato, compare nell\'elenco da cui scegliere.',
    'I PDF allegati restano sul dispositivo dove li alleghi.'
  ]],
  ['Sicurezza dei dati', [
    'I dati stanno solo nel browser di questo dispositivo e nei file che salvi tu. L\'app non usa internet; la sincronizzazione passa solo sulla rete locale.',
    'Backup: uno automatico al giorno, uno prima di ogni import e sincronizzazione, e le copie datate nella cartella archivio (Archivio e backup).',
    'Aspetto (tema chiaro o scuro, sfondo Cielo o Parquet): Archivio e impostazioni → Impostazioni → Aspetto.'
  ]]
];

export function vistaGuida() {
  return h('div',
    intestazione('Guida rapida'),
    PASSI.map(([titolo, voci]) => h('div.scheda', h('h2', titolo), h('ol', voci.map((v) => h('li', v))))),
    h('div.scheda', h('h2', 'Come si calcola'),
      h('ul',
        h('li', 'Voto di una prova = media degli indicatori compilati, arrotondata all\'intero (da ,50 per eccesso).'),
        h('li', 'Peso 1 prima della metà del quadrimestre, 1,5 dalla metà in poi.'),
        h('li', 'Ob. A/B = media ponderata dei voti dei sotto-obiettivi collegati; con rubrica di processo: 80% prove + 20% processo.'),
        h('li', 'Soglie: ≥ 9,5 Ottimo · ≥ 8,5 Distinto · ≥ 7,5 Buono · ≥ 6,5 Discreto · ≥ 5,5 Sufficiente.'),
        h('li', 'Regola di recupero: lo stesso sotto-obiettivo non si valuta due volte nella giornata né a meno di 9 giorni.'))));
}
