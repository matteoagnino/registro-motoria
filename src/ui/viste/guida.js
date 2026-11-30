// Guida rapida integrata.
import { h } from '../dom.js';
import { intestazione } from './comuni.js';

const PASSI = [
  ['Primo avvio (Mac)', [
    'Classi e alunni: per ogni classe «Incolla elenco…» (un alunno per riga). I numeri restano fissi tutto l\'anno.',
    'Import/Export → «Scegli cartella archivio»: consigliata la cartella del Drive d\'istituto sincronizzata sul Mac. L\'archivio si salva lì da solo, con copie datate in backup/.',
    'Impostazioni → Calendario: controlla chiusure e settimana «Venerdì 1» della 5B Boncompagni.'
  ]],
  ['Ogni giorno', [
    'Oggi (si apre per prima): le lezioni del giorno con «Svolta / Assente io / Classe assente / Entrambi» e «Apri il registro», le lezioni passate da confermare e gli avvisi.',
    'La classe che scegli in una pagina resta scelta anche nelle altre (Registro, Riepilogo, Calendario, Giochi…), finché non ne scegli un\'altra.'
  ]],
  ['Ogni settimana', [
    'Settimana: vedi per ogni classe che tipo di lezione è (prova, recupero, progetto, cuscinetto, libera) e chi deve recuperare.',
    'Calendario: aggiungi le giornate di prova (max 4 sotto-obiettivi) e per gite o tue assenze usa l\'Agenda: una prova non svolta slitta al posto del suo recupero, il resto resta allineato.',
    'Agenda: ogni settimana conferma le lezioni svolte; per ogni lezione «Assente io», «Classe assente» o «Entrambi» (anche in anticipo); «Assenza di più giorni…» per periodi lunghi. La programmazione si aggiorna da sola.'
  ]],
  ['Schede e disegni', [
    'Schede e disegni: per ogni percorso, circuito, gioco o esercizio trovi scheda tecnica e disegno quotato. Le prove dei Giochi sono già pronte; «Nuova attività» aggiunge le tue.',
    '«Modifica il disegno»: scegli un elemento, tocca il campo per posarlo, trascinalo per spostarlo. Le posizioni si agganciano ogni 25 cm. «Stampa» produce la tavola da portare in palestra.',
    'Il PDF ufficiale si allega dalla scheda e resta su quel dispositivo: sull\'iPad va allegato a parte. Il resto arriva con il pacchetto classe.'
  ]],
  ['In palestra (iPad)', [
    'Sul Mac: Import/Export → «Pacchetto classe per iPad» → AirDrop all\'iPad.',
    'Sull\'iPad (app aggiunta a Home da Safari): Campo → Importa pacchetto. Scegli classe e giornata, poi tocca i livelli 10–5 per ogni indicatore (tocco lungo = descrittore).',
    'A fine giornata: «Esporta file voti» → Condividi → AirDrop al Mac. Nessun dato lascia l\'iPad senza una tua azione.',
    'Sul Mac: Import/Export → «Importa file voti». Reimportare lo stesso file non crea doppioni; le modifiche ti vengono mostrate da accettare.'
  ]],
  ['Fine quadrimestre', [
    'Riepilogo: compila la rubrica di processo; controlla avvisi (pochi voti, prove da recuperare, ES, OP); il giudizio definitivo è tuo e prevale.',
    'Verifica voti: confronta con Argo. Import/Export → Excel del riepilogo per il documento di valutazione.'
  ]],
  ['Sicurezza dei dati', [
    'I dati stanno solo nel browser di questo dispositivo e nei file che salvi tu. L\'app non usa internet.',
    'Backup: uno automatico al giorno nel browser, uno prima di ogni import, e le copie datate nella cartella archivio.',
    'Se cambi Mac o browser: apri l\'archivio JSON da Import/Export.'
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
