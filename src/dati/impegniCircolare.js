// Attività funzionali 2026/27 dalla circolare docenti n. 30 del 30/10/2026 (I.C. Pacinotti, primaria).
// Escluse su indicazione di Matteo: assemblea genitori classi prime (14/09), Open Day De Filippo (10/12), passaggio
// informazioni infanzia-primaria (15/06), GLO (li aggiunge lui se partecipa). Colloqui: 25/11 e 12/04 al Manzoni,
// 26/11 e 14/04 al Boncompagni. `luogo: 'appartenenza'` = plesso di appartenenza (Impostazioni). ore: lettera A/B.
const FONTE = 'Circ. doc. n. 30 del 30/10/2026';
let n = 0;
const imp = (data, inizio, fine, titolo, { luogo = '', note = '', ore = null, quando = '', facoltativo = false } = {}) => ({
  id: `c30-${String(++n).padStart(2, '0')}`, tipo: 'funzionale', titolo, data, inizio, fine, luogo, note, ore, quando,
  facoltativo, classi: [], conMe: true, fonte: FONTE
});

export const IMPEGNI_CIRCOLARE_30 = [
  imp('2026-09-01', '09:00', '11:00', 'Interclasse d\'istituto · Programmazione annuale 26/27', { luogo: 'Boncompagni', ore: 'A 2' }),
  imp('2026-09-02', '09:00', '11:00', 'Collegio di settore · funzionamento, assegnazione classi', { luogo: 'Boncompagni', ore: 'A 2' }),
  imp('2026-09-03', '09:00', '11:00', 'Collegio docenti unitario', { luogo: 'Liceo Berti', ore: 'A 2' }),
  imp('2026-09-04', '09:00', '11:00', 'Dipartimenti verticali · raccordo classi quinte-prime secondaria (Indicazioni nazionali)', { luogo: 'Pacinotti', ore: 'A 2' }),
  imp('2026-09-07', '09:00', '11:00', 'Interclasse d\'istituto · prove comuni d\'ingresso e griglie di valutazione', { luogo: 'Manzoni', ore: 'A 2' }),
  imp('2026-09-09', '09:00', '11:00', 'Dipartimenti verticali primaria/secondaria', { luogo: 'Pacinotti', ore: 'A 2' }),
  imp('2026-09-10', '09:00', '12:00', 'Plesso · avviamento attività e programmazione di team', { luogo: 'appartenenza', ore: 'B 3', note: 'Orario, accoglienza e organizzazione classe; odg assemblea di classe' }),
  imp('2026-09-15', '17:00', '18:00', 'Assemblea genitori classi 2ª, 3ª, 4ª, 5ª', { luogo: 'appartenenza', ore: 'B 1' }),
  imp('2026-10-07', '17:00', '19:00', 'Collegio docenti unitario', { ore: 'A 2' }),
  imp('2026-10-22', '17:00', '18:00', 'Assemblea di classe', { ore: 'B 1', note: 'Per tutti i genitori: compiti dei rappresentanti, linee della programmazione, piano annuale delle attività, calendario impegni scuola-famiglia' }),
  imp('2026-10-22', '18:00', '20:00', 'Seggio elettorale · elezione dei rappresentanti di classe'),
  imp('2026-10-29', '17:00', '19:00', 'Collegio docenti unitario', { ore: 'A 2' }),
  imp('2026-11-19', '17:00', '19:00', 'Interclasse con i rappresentanti dei genitori', { luogo: 'appartenenza', ore: 'B 2', note: '17-18 docenti, 18-19 docenti e genitori' }),
  imp('2026-11-23', '16:45', '18:30', 'Plesso · preparazione Open Day', { luogo: 'appartenenza', ore: 'B 2' }),
  imp('2026-11-25', '17:00', '19:00', 'Colloqui individuali con le famiglie', { luogo: 'Manzoni', ore: 'A 2' }),
  imp('2026-11-26', '17:00', '19:00', 'Colloqui individuali con le famiglie', { luogo: 'Boncompagni', ore: 'A 2' }),
  imp('2026-12-03', '17:00', '19:00', 'Dipartimenti verticali', { ore: 'A 2' }),
  imp('2026-12-11', '17:00', '19:00', 'Open Day Boncompagni', { luogo: 'Boncompagni', facoltativo: true, note: 'Su base volontaria, retribuito a forfait con il FIS' }),
  imp('2026-12-14', '17:00', '19:00', 'Open Day Manzoni', { luogo: 'Manzoni', facoltativo: true, note: 'Su base volontaria, retribuito a forfait con il FIS' }),
  imp('2027-02-01', '', '', 'Scrutini 1° quadrimestre', { quando: 'Orario da definire' }),
  imp('2027-02-02', '', '', 'Scrutini 1° quadrimestre', { quando: 'Orario da definire' }),
  imp('2027-02-03', '', '', 'Scrutini 1° quadrimestre', { quando: 'Orario da definire' }),
  imp('2027-02-04', '', '', 'Scrutini 1° quadrimestre', { quando: 'Orario da definire' }),
  imp('2027-02-17', '17:00', '18:00', 'Incontro con i genitori · valutazione 1° quadrimestre', { ore: 'A 1' }),
  imp('2027-02-25', '17:00', '19:00', 'Dipartimenti verticali', { ore: 'A 2' }),
  imp('2027-03-11', '16:45', '17:45', 'Collegio docenti di ordine', { ore: 'A 1' }),
  imp('2027-03-12', '18:00', '19:00', 'Collegio docenti unitario', { ore: 'A 1', note: 'La circolare dice «giovedì 12», ma il 12/03/2027 è venerdì: verifica la data' }),
  imp('2027-04-12', '17:00', '19:00', 'Colloqui individuali con le famiglie', { luogo: 'Manzoni', ore: 'A 2' }),
  imp('2027-04-14', '17:00', '19:00', 'Colloqui individuali con le famiglie', { luogo: 'Boncompagni', ore: 'A 2' }),
  imp('2027-04-22', '17:00', '19:00', 'Dipartimenti verticali', { ore: 'A 2' }),
  imp(null, '', '', 'Festa dell\'Accoglienza', { quando: 'Maggio, data da definire', note: 'NELLE +2' }),
  imp(null, '', '', 'Correzione INVALSI', { quando: 'Maggio, data da definire', note: 'NELLE +2' }),
  imp('2027-05-10', '17:00', '19:00', 'Interclasse con i rappresentanti dei genitori · adozione libri di testo', { luogo: 'appartenenza', ore: 'B 2', note: 'Genitori dalle 18 alle 19' }),
  imp('2027-05-19', '17:00', '19:00', 'Collegio docenti unitario', { ore: 'A 2' }),
  imp(null, '', '', 'Scrutini 2° quadrimestre', { quando: 'Giugno, calendario da definire' }),
  imp('2027-06-18', '17:00', '18:00', 'Incontro con i genitori · valutazione 2° quadrimestre', { ore: 'A 1' }),
  imp('2027-06-21', '09:00', '11:00', 'Passaggio informazioni primaria-secondaria', { ore: 'B 2' }),
  imp('2027-06-22', '09:00', '12:00', 'Verifica programmazione annuale 2026/27 · lavori per interclasse d\'istituto', { ore: 'A 3' }),
  imp('2027-06-29', '17:00', '19:00', 'Collegio docenti unitario', { ore: 'A 2' }),
  imp(null, '', '', 'Formazione «Docenti competenti» (DM 38/2026)', { quando: 'Da 20 a 30 ore, date da definire' })
];
