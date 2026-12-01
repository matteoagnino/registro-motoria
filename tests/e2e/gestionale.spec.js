import { test, expect } from '@playwright/test';
import ExcelJS from 'exceljs';
import { apri, aggiungiAlunni, livelli, sorvegliaRete, scaricaTesto, NOMI } from './aiuti.js';

test('M2: creo una classe di prova con 3 alunni finti', async ({ page }) => {
  const esterne = sorvegliaRete(page);
  await apri(page, '#/gestionale/classi');
  await page.getByRole('button', { name: 'Nuova classe…' }).click();
  await page.locator('input[name=codice]').fill('4ZZ');
  await page.getByRole('button', { name: 'Crea classe' }).click();
  await expect(page.getByRole('heading', { name: 'Classe 4ZZ' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Pagine della classe' }).getByRole('link', { name: 'Alunni' })).toHaveAttribute('aria-current', 'page');
  for (const n of NOMI) {
    await page.getByPlaceholder('Cognome Nome').fill(n);
    await page.getByRole('button', { name: 'Aggiungi', exact: true }).click();
  }
  const righe = page.locator('tbody tr');
  await expect(righe).toHaveCount(3);
  await expect(righe.nth(2).locator('td').first()).toHaveText('3');
  // Ritirato non cancella
  await page.getByLabel('Stato alunno 2').selectOption('Ritirato');
  await expect(righe).toHaveCount(3);
  await expect(page.getByLabel('Stato alunno 2')).toHaveValue('Ritirato');
  await expect(page.locator('.salvataggio')).toContainText('Salvato sul dispositivo');
  await page.reload();
  await expect(page.getByLabel('Stato alunno 2')).toHaveValue('Ritirato');
  expect(esterne).toEqual([]);
});

test('import anagrafiche dall\'Excel di Argo (file finto)', async ({ page }) => {
  const esterne = sorvegliaRete(page);
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('foglio1');
  ws.addRow(['Lista schede alunno']);
  ws.addRow(['Alunno', 'Recapiti alunno', 'Note']);
  ['ALUNNO PROVA 01', 'ALUNNO PROVA 02', 'ALUNNO PROVA 03'].forEach((n, i) => ws.addRow([`          ${i + 1}       ${n}${' '.repeat(40)}`, '-', '-']));
  const buffer = Buffer.from(await wb.xlsx.writeBuffer());
  await apri(page, '#/gestionale/classi?classe=4CM');
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Importa da Argo (Excel)…' }).click()]);
  await fc.setFiles({ name: 'Lista schede alunno.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer });
  await expect(page.getByRole('dialog')).toContainText('Nuovi alunni (3)');
  await page.getByRole('button', { name: 'Importa', exact: true }).click();
  await expect(page.locator('tbody tr')).toHaveCount(3);
  await expect(page.getByLabel('Nome alunno 2')).toHaveValue('Alunno Prova 02');
  expect(esterne).toEqual([]);
});

test('M2: la modifica di un descrittore si riflette nelle rubriche', async ({ page }) => {
  await apri(page, '#/gestionale/impostazioni?sez=sotto&liv=4&so=1.1&ind=0');
  const area = page.getByLabel('Descrittore Ottimo indicatore 1');
  await area.fill('Descrittore modificato di prova');
  await area.blur();
  await apri(page, '#/gestionale/rubriche?liv=4&so=1.1');
  await expect(page.getByText('Descrittore modificato di prova')).toBeVisible();
});

test('M4: i dati del modello Excel classe 4 danno gli stessi voti, medie e giudizi; export Excel valido', async ({ page }) => {
  const esterne = sorvegliaRete(page);
  await aggiungiAlunni(page, '4BM', ['Alunno Prova 01 (esempio)', 'Alunno Prova 02 (esempio)', 'Alunno Prova 03 (esempio)']);
  // 2 = OP, 3 = ES come nel modello
  await page.locator('tbody tr').nth(1).getByRole('checkbox').check();
  await page.getByLabel('Stato alunno 3').selectOption('ES');

  await apri(page, '#/gestionale/registro?classe=4BM&g=Q1-G01');
  await livelli(page, 1, '1.1', [8, 8, 7]);
  await livelli(page, 2, '1.1', [7, 7]);
  await expect(page.locator('tbody tr').first().locator('td.calc').first()).toHaveText('8');
  await expect(page.locator('tbody tr').first().locator('td.calc').nth(1)).toHaveText('Buono');

  await apri(page, '#/gestionale/registro?classe=4BM&g=Q1-G02');
  await livelli(page, 1, '3.1', [8, 9, 8, 8]);
  await livelli(page, 1, '3.2', [8, 8, 9, 8]);
  await livelli(page, 2, '3.1', [9, 9, 9, 8]);
  await livelli(page, 2, '3.2', [8, 8, 8, 8]);

  await apri(page, '#/gestionale/registro?classe=4BM&g=Q1-G03');
  await expect(page.getByText('lunedì 02/11/2026')).toBeVisible();
  await livelli(page, 1, '1.1', [8, 7, 8, 7]);
  await livelli(page, 1, '1.2', [7, 7, 8, 7]);
  await livelli(page, 1, 'TEC.1', [9, 9, 8, 9]);
  await page.getByLabel('Stato 2').selectOption('AS');
  // assente: nessun livello finché non c'è la data del recupero
  await expect(page.getByLabel('2 1.1 I1', { exact: true })).toBeDisabled();
  await expect(page.getByLabel('Recuperata il 2')).toBeVisible();
  // infortunio: durata a scaglioni o periodo personalizzato, nessun voto
  await page.getByLabel('Stato 2').selectOption('INF');
  await page.getByLabel('Durata infortunio 2').selectOption('periodo');
  await page.getByLabel('Infortunio dal 2').fill('2026-11-02');
  await expect(page.getByLabel('Infortunio dal 2')).toHaveValue('2026-11-02');
  await page.getByLabel('Durata infortunio 2').selectOption('oltre14');
  await expect(page.getByLabel('Infortunio dal 2')).toHaveCount(0);
  // infortunato: come l'assente, livelli bloccati finché non c'è la data del recupero
  await expect(page.getByLabel('2 1.1 I1', { exact: true })).toBeDisabled();
  await page.getByLabel('Recuperata il 2').fill('2026-11-16');
  await expect(page.getByLabel('2 1.1 I1', { exact: true })).toBeEnabled();
  await page.getByLabel('Recuperata il 2').fill('');
  await page.getByLabel('Stato 2').selectOption('AS');
  // cambio classe con un tocco, classi in ordine Boncompagni → Manzoni, 4ª → 5ª
  const classi = page.getByRole('group', { name: 'Classe' }).getByRole('button');
  await expect(classi).toHaveText(['4AB', '4BB', '5AB', '5BB', '5CB', '4AM', '4BM', '4CM', '5AM', '5BM', '5CM']);
  await classi.filter({ hasText: '4BB' }).click();
  await expect(page).toHaveURL(/classe=4BB/);
  await page.getByRole('button', { name: '4BM', exact: true }).click();
  const r1 = page.locator('tbody tr').first().locator('td.calc');
  await expect(r1).toHaveText(['8', 'Buono', '7', 'Discreto', '9', 'Distinto']);

  await apri(page, '#/gestionale/riepilogo?classe=4BM&q=Q1');
  const riga1 = page.locator('tbody tr').nth(0);
  const riga2 = page.locator('tbody tr').nth(1);
  const riga3 = page.locator('tbody tr').nth(2);
  await expect(riga1.locator('td.valore b')).toHaveText(['7,67', '8', '9', '—']);
  await expect(riga1.locator('td.finale .pill')).toHaveText(['Buono', 'Buono', 'Distinto', '—']);
  await expect(riga2.locator('td.valore b').first()).toHaveText('7');
  await expect(riga2.locator('td.finale .pill')).toHaveText(['Discreto', 'Distinto', '—', '—']);
  await expect(riga2.locator('td.avvisi')).toHaveAttribute('title', 'Pochi voti: valutazione alternativa (scritta/orale). Da recuperare: 1. Riferito agli obiettivi personalizzati.');
  await expect(riga3.locator('td.msg-riga')).toHaveText('Esonerato: concordare con referente e dirigente · da riportare: ES');

  // rubrica di processo 8 → A = 7,74
  await page.getByLabel('Rubrica di processo alunno 1').selectOption('8');
  await expect(riga1.locator('td.valore b').first()).toHaveText('7,74');
  await page.getByRole('button', { name: 'Calcolo A alunno 1' }).click();
  await expect(page.getByRole('dialog')).toContainText('0,8×7,67 + 0,2×8');
  await page.keyboard.press('Escape');

  // giudizio definitivo prevale (contrassegnato come tuo)
  await page.getByRole('button', { name: 'Giudizio A alunno 1' }).click();
  await page.getByRole('dialog').getByLabel('Giudizio definitivo').selectOption('Distinto');
  await page.getByRole('button', { name: 'Salva', exact: true }).click();
  await expect(riga1.locator('td.finale .pill').first()).toHaveText('Distinto✎');
  await expect(riga1.locator('td.finale').first()).toContainText('calc. Buono');

  await apri(page, '#/gestionale/verifica?classe=4BM');
  await expect(page.locator('tbody tr').first()).toContainText('1.1: 8 · 1.2: 7 · TEC.1: 9');
  await expect(page.locator('tbody tr').nth(1)).toContainText('AS da recuperare');

  // Export Excel
  await apri(page, '#/gestionale/scambio');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Excel della classe/ }).click()]);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await scaricaTesto(dl));
  expect(wb.worksheets.map((w) => w.name)).toEqual(['Riepilogo Q1', 'Riepilogo Q2', 'Registro', 'Verifica voti']);
  const ws = wb.getWorksheet('Riepilogo Q1');
  const intest = ws.getRow(3).values;
  const col = (nome) => intest.indexOf(nome);
  expect(ws.getRow(4).getCell(col('Ob. A media')).value).toBe(7.67);
  expect(ws.getRow(4).getCell(col('Ob. A valore')).value).toBe(7.74);
  expect(ws.getRow(4).getCell(col('DA RIPORTARE Ob. A')).value).toBe('Distinto');
  expect(ws.getRow(4).getCell(col('DA RIPORTARE Tecnologia')).value).toBe('Distinto');
  expect(esterne).toEqual([]);
});

test('M3: una lezione saltata fa slittare la sequenza della sola classe', async ({ page }) => {
  await apri(page, '#/gestionale/calendario?vista=classe&classe=4BM');
  const riga = page.locator('tr', { hasText: 'lunedì 02/11/2026' });
  await riga.getByRole('button', { name: 'Non svolta…' }).click();
  const finestra = page.getByRole('dialog', { name: 'Lezioni non svolte' });
  // solo la classe scelta è spuntata; le altre del giorno si possono aggiungere
  await expect(finestra.getByLabel('4BM 2026-11-02')).toBeChecked();
  await expect(finestra.getByLabel('4CM 2026-11-02')).not.toBeChecked();
  await expect(finestra.locator('li', { hasText: '4BM' })).toContainText('slitta alla lezione successiva');
  await finestra.getByRole('button', { name: 'Segna come non svolte' }).click();
  await expect(page.locator('tr', { hasText: 'Q1-G03' }).first()).toContainText('09/11/2026');
  await expect(page.locator('tr', { hasText: 'lunedì 02/11/2026' })).toContainText('Uscita didattica');
  await apri(page, '#/gestionale/calendario?vista=classe&classe=4CM');
  await expect(page.locator('tr', { hasText: 'Q1-G03' }).first()).toContainText('02/11/2026');
});

test('Assenza del docente: in un colpo tutte le classi del giorno', async ({ page }) => {
  await apri(page, '#/gestionale/calendario?vista=settimana&settimana=2026-11-02');
  await page.getByRole('button', { name: 'Lezioni non svolte…' }).click();
  const finestra = page.getByRole('dialog', { name: 'Lezioni non svolte' });
  await finestra.getByLabel('Dal giorno').fill('2026-11-02');
  await finestra.getByLabel('Dal giorno').dispatchEvent('change');
  const caselle = finestra.getByRole('checkbox');
  const n = await caselle.count();
  expect(n).toBeGreaterThan(1);
  for (let i = 0; i < n; i++) await expect(caselle.nth(i)).toBeChecked();
  await finestra.getByRole('button', { name: 'Segna come non svolte' }).click();
  await expect(page.getByText(`${n} lezioni segnate come non svolte`)).toBeVisible();
  await apri(page, '#/gestionale/calendario?vista=classe&classe=4BM');
  await expect(page.locator('tr', { hasText: 'lunedì 02/11/2026' })).toContainText('Assenza docente');
});

test('M7: griglia di stampa e accessibilità di base', async ({ page }) => {
  await aggiungiAlunni(page, '5AM');
  await apri(page, '#/gestionale/registro?classe=5AM&g=Q1-G01&stampa=1');
  await expect(page.locator('table')).toContainText('Alunno Prova 02');
  await page.getByLabel('Mostra i nomi').uncheck();
  await expect(page.locator('table')).not.toContainText('Alunno Prova 02');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('nav.menu')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  // controlli senza etichetta accessibile
  const senzaEtichetta = await page.evaluate(() => [...document.querySelectorAll('select, input, button, textarea')]
    .filter((el) => !(el.getAttribute('aria-label') || el.labels?.length || el.textContent.trim() || el.title)).length);
  expect(senzaEtichetta).toBe(0);
});

test('Calendario unico: settimana, lezioni della classe, chiusure; i vecchi indirizzi portano qui', async ({ page }) => {
  await apri(page, '#/gestionale/agenda?settimana=2026-10-19');
  await expect(page.getByRole('heading', { name: 'Calendario' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Settimana', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('section.giorno-agenda')).toHaveCount(5);
  await expect(page.getByRole('group', { name: 'Esito 5AM 2026-10-19' })).toBeVisible();
  await page.getByRole('button', { name: 'Lezioni della classe' }).click();
  await page.getByRole('button', { name: '4BM', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Lezioni di 4BM' })).toBeVisible();
  await page.getByRole('button', { name: 'Chiusure e progetti' }).click();
  await expect(page.getByRole('heading', { name: 'Chiusure della scuola' })).toBeVisible();
  await apri(page, '#/gestionale/settimana');
  await expect(page.getByRole('button', { name: 'Settimana', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('Agenda: segno la mia assenza su una lezione e la programmazione si aggiorna', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-10-28T10:00:00')); // la lezione del 02/11 deve restare futura
  await apri(page, '#/gestionale/calendario?vista=settimana&settimana=2026-11-02');
  const esiti = page.getByRole('group', { name: 'Esito 4BM 2026-11-02' });
  await expect(esiti.getByRole('button', { name: 'Svolta', exact: true })).toBeDisabled(); // lezione futura
  await esiti.getByRole('button', { name: 'Non svolta' }).click();
  const perche = page.getByRole('group', { name: 'Perché non svolta 4BM 2026-11-02' });
  await perche.getByRole('button', { name: 'Assente io' }).click();
  await expect(perche.getByRole('button', { name: 'Assente io' })).toHaveAttribute('aria-pressed', 'true');
  await expect(esiti.getByRole('button', { name: 'Non svolta' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Motivo 4BM 2026-11-02')).toHaveValue('Assenza docente');
  await apri(page, '#/gestionale/calendario?vista=classe&classe=4BM');
  await expect(page.locator('tr', { hasText: 'lunedì 02/11/2026' })).toContainText('Assenza docente');
  await expect(page.locator('tr', { hasText: 'Q1-G03' }).first()).toContainText('09/11/2026');
  // un secondo tocco sullo stesso esito lo toglie
  await apri(page, '#/gestionale/calendario?vista=settimana&settimana=2026-11-02');
  await page.getByRole('group', { name: 'Perché non svolta 4BM 2026-11-02' }).getByRole('button', { name: 'Assente io' }).click();
  await apri(page, '#/gestionale/calendario?vista=classe&classe=4BM');
  await expect(page.locator('tr', { hasText: 'Q1-G03' }).first()).toContainText('02/11/2026');
});

test('Attività e giochi: consulto la scheda, creo un\'attività con i tag, disegno, allego un documento, cerco e collego a una lezione', async ({ page }) => {
  const esterne = sorvegliaRete(page);
  await apri(page, '#/gestionale/attivita');
  await expect(page.locator('.tessera-attivita')).toHaveCount(5);
  await page.locator('.tessera-attivita', { hasText: 'Super Gym School' }).click();
  await expect(page.getByRole('heading', { name: 'Super Gym School' })).toBeVisible();
  await expect(page.locator('svg.blueprint')).toBeVisible();
  await expect(page.locator('svg.blueprint [data-tipo="stazione"]')).toHaveCount(13);
  await expect(page.locator('.scheda-tecnica')).toContainText('Rottura della presa');

  // Dalla pagina dei Giochi: scelgo la prova e vedo solo quella
  await apri(page, '#/gestionale/giochi?classe=4BM');
  await page.getByLabel('Prova', { exact: true }).selectOption('ostacoli');
  await expect(page.getByRole('heading', { name: 'Prove di squadra' })).toHaveCount(0);
  await expect(page.getByRole('columnheader', { name: 'Super Gym tempo (s)' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Scheda e disegno' }).click();
  await expect(page.getByRole('heading', { name: 'Superiamo gli ostacoli' })).toBeVisible();

  // Nuova attività con un cono posato sul campo e spostato
  await apri(page, '#/gestionale/attivita');
  await page.getByRole('button', { name: 'Nuova attività' }).click();
  const dialogo = page.getByRole('dialog');
  await dialogo.getByLabel('Nome').fill('Percorso Prova');
  await dialogo.getByLabel('Tipo').selectOption('percorso');
  await dialogo.getByRole('group', { name: 'Tag' }).getByRole('button', { name: 'equilibrio' }).click();
  await dialogo.getByLabel('Nuovo tag').fill('Velocità');
  await dialogo.getByRole('button', { name: 'Aggiungi tag' }).click();
  await expect(dialogo.getByRole('group', { name: 'Tag' }).getByRole('button', { name: '✓ Velocità' })).toHaveAttribute('aria-pressed', 'true');
  await dialogo.getByRole('button', { name: 'Salva la scheda' }).click();
  await expect(page.getByRole('heading', { name: 'Percorso Prova' })).toBeVisible();
  await expect(page.locator('.tag-attivita')).toContainText('# Velocità');
  await page.getByRole('button', { name: 'Modifica il disegno' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cono' }).click();
  const tela = page.locator('.editor-tela svg');
  const box = await tela.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 3);
  await expect(page.locator('.editor-tela [data-tipo="cono"]')).toHaveCount(1);
  await expect(page.locator('.editor-proprieta')).toContainText('X (m)');
  await expect(page.locator('.editor-proprieta')).not.toContainText('[object');
  await page.getByRole('dialog').getByRole('button', { name: 'Direzione' }).click();
  await page.mouse.move(box.x + box.width / 3, box.y + 90);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 90, { steps: 4 });
  await page.mouse.up();
  await expect(page.locator('.editor-tela [data-tipo="freccia"]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Salva il disegno' }).click();
  await expect(page.locator('.tavola svg [data-tipo="cono"]')).toHaveCount(1);

  // Documento allegato: resta dopo il ricaricamento
  await page.getByLabel('Allega PDF o immagine').setInputFiles({ name: 'scheda-prova.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 prova') });
  await expect(page.getByRole('link', { name: 'scheda-prova.pdf' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('link', { name: 'scheda-prova.pdf' })).toBeVisible();
  await expect(page.locator('.tavola svg [data-tipo="cono"]')).toHaveCount(1);

  // Ricerca per testo e filtro per tag; il nuovo tag è ora tra quelli da scegliere
  await apri(page, '#/gestionale/attivita');
  await page.getByLabel('Cerca attività').fill('percorso prova');
  await expect(page.locator('.tessera-attivita:visible')).toHaveCount(1);
  await page.getByLabel('Cerca attività').fill('');
  await page.getByRole('navigation', { name: 'Filtra per tag' }).getByRole('link', { name: '# Velocità' }).click();
  await expect(page.locator('.tessera-attivita')).toHaveCount(1);
  await expect(page.locator('.tessera-attivita')).toContainText('Percorso Prova');

  // Collegata a una lezione da Oggi: compare nella scheda dell'attività
  await page.clock.setFixedTime(new Date('2026-11-02T09:15:00'));
  await apri(page, '#/gestionale/oggi');
  await page.getByRole('button', { name: 'Attività 5AM 2026-11-02' }).click();
  const scelta = page.getByRole('dialog', { name: /Attività proposte · 5AM/ });
  await scelta.getByLabel('Percorso Prova').check();
  await scelta.getByRole('button', { name: 'Salva le attività della lezione' }).click();
  await expect(page.getByRole('button', { name: 'Attività 5AM 2026-11-02' })).toHaveText('Attività: 1');
  await apri(page, '#/gestionale/attivita');
  await page.locator('.tessera-attivita', { hasText: 'Percorso Prova' }).click();
  await expect(page.locator('.proposta-in')).toContainText('02/11 5AM');
  expect(esterne).toEqual([]);
});

test('Classe ricordata: scelta nel Registro, resta scelta in Riepilogo e Calendario', async ({ page }) => {
  await apri(page, '#/gestionale/registro?classe=5AM');
  await apri(page, '#/gestionale/riepilogo');
  await expect(page.getByRole('button', { name: '5AM', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await apri(page, '#/gestionale/calendario?vista=classe');
  await expect(page.getByRole('heading', { name: 'Lezioni di 5AM' })).toBeVisible();
});

test('Oggi: orario con pausa pranzo, classe in uso automatica, esito con due bottoni', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-02T09:15:00')); // lunedì, 5AM in lezione 08:30–10:30
  await apri(page, '#/gestionale');
  await expect(page.getByRole('heading', { name: /^Oggi, lunedì 02\/11\/2026/ })).toBeVisible();
  // classe in uso: quella in lezione adesso
  const classe = page.getByRole('region', { name: 'Classe in uso' });
  await expect(classe.getByRole('heading', { name: 'Classe 5AM' })).toBeVisible();
  await expect(classe).toContainText('in lezione adesso, fino alle 10:30');
  // orario a fasce con la pausa pranzo
  const orario = page.getByRole('region', { name: 'Orario di oggi' });
  await expect(orario.locator('.fascia-oggi')).toHaveCount(4);
  await expect(orario.locator('[data-fascia="12:30–14:30"]')).toContainText('Pausa pranzo');
  await expect(orario.locator('.fascia-oggi.adesso')).toContainText('5AM');
  // due bottoni: Non svolta apre il perché
  const esiti = page.getByRole('group', { name: 'Esito 4BM 2026-11-02' });
  await expect(esiti.getByRole('button')).toHaveCount(2);
  await esiti.getByRole('button', { name: 'Non svolta' }).click();
  const perche = page.getByRole('group', { name: 'Perché non svolta 4BM 2026-11-02' });
  await perche.getByRole('button', { name: 'Entrambi' }).click();
  await expect(esiti.getByRole('button', { name: 'Non svolta' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Motivo 4BM 2026-11-02')).toHaveValue('Assenti docente e classe');
  await esiti.getByRole('button', { name: 'Non svolta' }).click(); // un secondo tocco toglie
  await expect(perche).toHaveCount(0);
  // le lezioni passate sono svolte di default: niente da confermare
  await expect(page.getByRole('region', { name: 'Lezioni passate da confermare' })).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Esito 5AM 2026-11-02' }).getByRole('button', { name: 'Svolta', exact: true })).toHaveAttribute('aria-pressed', 'true');
  // dalla classe in uso al registro e ritorno a Oggi
  await classe.getByRole('link', { name: 'Riepilogo e giudizi' }).click();
  await expect(page.getByRole('button', { name: '5AM', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Torna a Oggi' }).click();
  await expect(page.getByRole('heading', { name: /^Oggi,/ })).toBeVisible();
});

test('Oggi: in pausa pranzo la classe è quella delle 14:30; un\'altra classe scelta vale fino al ritorno su Oggi', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-02T13:10:00'));
  await apri(page, '#/gestionale/oggi');
  const classe = page.getByRole('region', { name: 'Classe in uso' });
  await expect(classe.getByRole('heading', { name: 'Classe 4CM' })).toBeVisible();
  await expect(classe).toContainText('prossima lezione alle 14:30');
  await classe.getByText('Un\'altra classe').click();
  await classe.getByRole('button', { name: '5BB', exact: true }).click();
  await expect(classe.getByRole('heading', { name: 'Classe 5BB' })).toBeVisible();
  await apri(page, '#/gestionale/registro');
  await expect(page.getByRole('button', { name: '5BB', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await apri(page, '#/gestionale/oggi');
  await expect(classe.getByRole('heading', { name: 'Classe 4CM' })).toBeVisible();
});

test('Prove in itinere: creo una prova, la rinvio per una classe e la annullo per un\'altra', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-10-28T10:00:00'));
  await apri(page, '#/gestionale/prove?q=Q1&modo=elenco');
  await expect(page.getByRole('heading', { name: 'Prove in itinere' })).toBeVisible();
  // tipo e strumento su una prova esistente
  const g03 = page.locator('details[data-prova="Q1-G03"]');
  await g03.locator('summary').click();
  await g03.getByRole('button', { name: 'Modifica prova' }).click();
  const editor = page.getByRole('dialog', { name: 'Prova Q1-G03' });
  await editor.locator('select[name=tipoProva]').selectOption('orale');
  await editor.locator('input[name=strumento]').fill('Domande sulle regole');
  await editor.getByRole('button', { name: 'Salva la prova' }).click();
  await expect(g03.locator('summary')).toContainText('Orale');
  await expect(g03).toContainText('Domande sulle regole');
  // rinvio per 4BM a un giorno scelto
  const riga4BM = g03.locator('tr', { hasText: '4BM' });
  await expect(riga4BM).toContainText('lunedì 02/11/2026');
  await riga4BM.getByRole('button', { name: 'Rinvia…' }).click();
  const rinvio = page.getByRole('dialog', { name: 'Rinvia Q1-G03 · 4BM' });
  await rinvio.getByLabel('Giorno del rinvio').fill('2026-11-16');
  await rinvio.getByRole('button', { name: 'Rinvia la prova' }).click();
  await expect(riga4BM).toContainText('lunedì 16/11/2026');
  await expect(riga4BM).toContainText('rinviata');
  // annullamento per 5AM, con conferma
  const riga5AM = g03.locator('tr', { hasText: '5AM' });
  await riga5AM.getByRole('button', { name: 'Annulla…' }).click();
  await page.getByRole('dialog', { name: 'Annullare Q1-G03 per 5AM?' }).getByRole('button', { name: 'Annulla la prova' }).click();
  await expect(riga5AM).toContainText('annullata');
  await expect(g03.locator('summary')).toContainText('annullata per 1');
  await riga5AM.getByRole('button', { name: 'Ripristina' }).click();
  await expect(riga5AM).not.toContainText('annullata');
  // nuova prova
  await page.getByRole('button', { name: 'Nuova prova' }).click();
  const nuova = page.getByRole('dialog', { name: 'Nuova prova' });
  await nuova.locator('input[name=descrizione]').fill('Prova di prova');
  await nuova.getByLabel('Sotto-obiettivo 1 classe 4ª').selectOption({ index: 1 });
  await nuova.getByRole('button', { name: 'Crea la prova' }).click();
  await expect(page.locator('details.prova', { hasText: 'Prova di prova' })).toBeVisible();
});

test('Argo: scelgo la prova, il voto è subito accanto al nome, segno i copiati e la riga toccata si evidenzia', async ({ page }) => {
  await aggiungiAlunni(page, '4BM');
  await apri(page, '#/gestionale/registro?classe=4BM&g=Q1-G01');
  await livelli(page, 1, '1.1', [8, 8, 8, 8]);
  await page.getByRole('navigation', { name: 'Pagine della classe' }).getByRole('link', { name: 'Argo' }).click();
  await expect(page.getByRole('heading', { name: 'Classe 4BM' })).toBeVisible();
  await page.getByLabel('Prova', { exact: true }).selectOption('Q1-G01');
  await expect(page.locator('.dati-prova-argo')).toContainText('Pratico');
  const riga1 = page.locator('tr[data-alunno="1"]');
  await expect(riga1.locator('td.nome')).toHaveText('Alunno Prova 01');
  await expect(riga1.locator('td.voto-argo').first()).toContainText('8 Buono');
  // il voto sta nella stessa riga del nome, a poca distanza
  const nome = await riga1.locator('td.nome').boundingBox();
  const voto = await riga1.locator('td.voto-argo').first().boundingBox();
  expect(Math.abs(nome.y - voto.y)).toBeLessThan(2);
  expect(voto.x - (nome.x + nome.width)).toBeLessThan(200);
  await riga1.locator('td.data-voto').click();
  await expect(riga1).toHaveClass(/riga-scelta/);
  // il nome apre la scheda dell'alunno
  await riga1.getByRole('button', { name: 'Scheda di 1 Alunno Prova 01' }).click();
  const scheda = page.getByRole('dialog', { name: '1 · Alunno Prova 01' });
  await expect(scheda.getByRole('region', { name: 'Voti delle prove' })).toContainText('Q1-G01');
  await expect(scheda.getByRole('region', { name: 'Voti delle prove' })).toContainText('1.1 8 Buono');
  await expect(scheda.getByRole('region', { name: 'Presenze' })).toContainText('Assenze 0');
  await expect(scheda.getByRole('region', { name: 'Giudizi del quadrimestre' })).toBeVisible();
  await scheda.getByRole('button', { name: 'Chiudi' }).first().click();
  await page.getByLabel('Copiato in Argo 1').check();
  await expect(page.locator('.copiati')).toHaveText('Copiati in Argo: 1 su 3');
  await page.reload();
  await expect(page.getByLabel('Copiato in Argo 1')).toBeChecked();
  // altre modalità
  await page.getByRole('button', { name: 'Tutte le prove' }).click();
  await expect(page.locator('tbody tr').first()).toContainText('1.1: 8');
  await page.getByRole('button', { name: 'Fine quadrimestre' }).click();
  await expect(page.getByRole('button', { name: 'Copia tabella' })).toBeVisible();
});

test('Menu a due livelli, percorso in alto e ricerca rapida ⌘K', async ({ page }) => {
  await aggiungiAlunni(page, '4BM');
  await apri(page, '#/gestionale/riepilogo?classe=4BM');
  await page.getByRole('button', { name: 'Mostra la barra laterale' }).click().catch(() => {});
  const menu = page.getByRole('navigation', { name: 'Sezioni del gestionale' });
  await expect(menu.getByRole('link', { name: 'Classe' })).toHaveAttribute('aria-expanded', 'true');
  await expect(menu.locator('.sottomenu').getByRole('link', { name: 'Riepilogo e giudizi' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('navigation', { name: 'Sei qui' })).toHaveText('Classe 4BM › Riepilogo e giudizi');
  await expect(menu.getByRole('link', { name: 'Archivio e impostazioni' })).toHaveAttribute('aria-expanded', 'false');
  // ⌘K: cerco un alunno e apro la sua scheda; poi una classe
  await page.keyboard.press('ControlOrMeta+k');
  await page.getByLabel('Cerca nel registro').fill('prova 02');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: '2 · Alunno Prova 02' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('ControlOrMeta+k');
  await page.getByLabel('Cerca nel registro').fill('classe 5bb');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/registro\?classe=5BB/);
  await expect(page.getByRole('heading', { name: 'Classe 5BB' })).toBeVisible();
  // vecchi indirizzi
  await apri(page, '#/gestionale/verifica?classe=4BM');
  await expect(page.getByRole('button', { name: 'Tutte le prove' })).toHaveAttribute('aria-pressed', 'true');
});

test('Piano delle prove: la tabella mostra Q1-G04 e una cella nuova crea la prova che arriva nel registro', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-01T10:00:00'));
  await apri(page, '#/gestionale/prove');
  await expect(page.getByRole('button', { name: 'Piano delle prove' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: '5AB settimana del 30/11: Q1-G04 3.2' })).toBeVisible();
  await expect(page.getByRole('button', { name: '4AM settimana del 30/11: Q1-G04 3.1' })).toBeVisible();
  await expect(page.getByRole('button', { name: '4AB settimana del 21/12: Q1-G02 3.1, 3.2' })).toBeVisible();
  await page.getByRole('button', { name: '4AM settimana del 11/01: nessuna prova' }).click();
  const finestra = page.getByRole('dialog', { name: '4AM · settimana dal 11/01' });
  await finestra.getByLabel(/^2\.1 /).check();
  await finestra.getByLabel(/^4\.1 /).check();
  await finestra.getByRole('button', { name: 'Salva la cella' }).click();
  await expect(page.getByRole('button', { name: '4AM settimana del 11/01: Q1-G05 2.1, 4.1' })).toBeVisible();
  // un'altra classe si unisce alla stessa prova
  await page.getByRole('button', { name: '4BM settimana del 11/01: nessuna prova' }).click();
  const f2 = page.getByRole('dialog', { name: '4BM · settimana dal 11/01' });
  await f2.getByLabel(/Stessa prova delle altre classi: Q1-G05/).check();
  await f2.getByLabel(/^2\.1 /).check();
  await f2.getByRole('button', { name: 'Salva la cella' }).click();
  await expect(page.getByRole('button', { name: '4BM settimana del 11/01: Q1-G05 2.1' })).toBeVisible();
  // Q1-G03 (Percorso motorio) svolta al Boncompagni in settimane diverse: la collego a una settimana passata di 4AB
  await page.getByRole('button', { name: '4AB settimana del 23/11: nessuna prova' }).click();
  const f3 = page.getByRole('dialog', { name: '4AB · settimana dal 23/11' });
  await f3.getByLabel(/non ancora in calendario per 4AB: Q1-G03 · Percorso motorio/).check();
  await expect(f3.getByLabel(/^1\.1 /)).toBeChecked();
  await f3.getByRole('button', { name: 'Salva la cella' }).click();
  await expect(page.getByRole('button', { name: /^4AB settimana del 23\/11: Q1-G03/ })).toBeVisible();
  // la prova è nel registro
  await apri(page, '#/gestionale/registro?classe=4AM&g=Q1-G05');
  await expect(page.getByRole('heading', { name: /Q1-G05 · Valutazione 2\.1/ })).toBeVisible();
});

test('Giochi dal 18/01: sessione in Oggi, riga nel piano delle prove, 3 rilevazioni', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-18T09:00:00'));
  await apri(page, '#/gestionale/oggi');
  await expect(page.locator('.sessione-giochi').first()).toHaveText('★ Giochi: Super Gym School · 1ª rilevazione');
  await apri(page, '#/gestionale/prove');
  await expect(page.locator('tr.riga-giochi')).toContainText('1ª ril.Super Gym School');
  await apri(page, '#/gestionale/giochi?classe=4AM');
  await expect(page.getByLabel('Rilevazione').locator('option')).toHaveCount(3);
});

test('Materiale per plesso e attività fattibili con il materiale', async ({ page }) => {
  await apri(page, '#/gestionale/materiale?plesso=Manzoni');
  await page.getByLabel('Nome dell\'attrezzo').fill('Coni');
  await page.getByLabel('Categoria', { exact: true }).selectOption('Coni e delimitatori');
  await page.getByLabel('Quantità', { exact: true }).fill('20');
  await page.getByRole('button', { name: 'Aggiungi attrezzo' }).click();
  await expect(page.getByLabel('Quantità Coni')).toHaveValue('20');
  await page.getByRole('button', { name: 'Boncompagni' }).click();
  await page.getByRole('button', { name: 'Copia l\'elenco dal Manzoni' }).click();
  await expect(page.getByLabel('Quantità Coni')).toHaveValue('0');
  // un'attività che chiede 10 coni: fattibile solo al Manzoni
  await apri(page, '#/gestionale/attivita');
  await page.getByRole('button', { name: 'Nuova attività' }).click();
  const d = page.getByRole('dialog');
  await d.getByLabel('Nome').fill('Slalom tra i coni');
  await d.getByRole('button', { name: 'Aggiungi un attrezzo' }).click();
  await d.getByLabel('Attrezzo che serve').fill('Coni');
  await d.getByLabel('Quanti ne servono').fill('10');
  await d.getByRole('button', { name: 'Salva la scheda' }).click();
  await expect(page.locator('.disponibilita')).toContainText('Manzoni: ✓ c\'è tutto');
  await expect(page.locator('.disponibilita')).toContainText('Boncompagni: mancano 10 Coni');
  await apri(page, '#/gestionale/attivita?dove=entrambi');
  await expect(page.locator('.tessera-attivita', { hasText: 'Slalom tra i coni' })).toHaveCount(0);
  await apri(page, '#/gestionale/attivita?dove=Manzoni');
  await expect(page.locator('.tessera-attivita', { hasText: 'Slalom tra i coni' })).toHaveCount(1);
});

test('Lezioni a 4 momenti: proposta automatica, uso nella settimana per tutte le classi, registro', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-02T10:00:00'));
  await apri(page, '#/gestionale/lezioni');
  await page.getByRole('button', { name: 'Nuova lezione' }).click();
  const d = page.getByRole('dialog', { name: 'Nuova lezione' });
  await d.getByLabel('Nome della lezione').fill('Lezione di prova');
  await d.getByRole('button', { name: 'Proponi i momenti vuoti' }).click();
  await expect(d.getByLabel('Gioco a squadre finale')).not.toHaveValue('');
  await d.getByRole('button', { name: 'Salva la lezione' }).click();
  await expect(page.getByRole('heading', { name: 'Lezione di prova' })).toBeVisible();
  await expect(page.locator('section.momento')).toHaveCount(4);
  await page.getByRole('button', { name: 'Usa in una settimana…' }).click();
  await page.getByRole('button', { name: 'Usa nelle lezioni scelte' }).click();
  await expect(page.locator('.scheda', { hasText: 'Svolta nelle lezioni' })).toContainText('4AB');
  await apri(page, '#/gestionale/calendario?vista=settimana');
  await expect(page.getByRole('button', { name: /^Lezione 4BB 2026-12-03$/ })).toHaveText('Lezione: Lezione di prova');
});

/** PDF minimo con una riga di testo (offset dello xref calcolati). */
function pdfConTesto(testo) {
  const ogg = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 144] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    null,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];
  const flusso = `BT /F1 12 Tf 10 100 Td (${testo}) Tj ET`;
  ogg[3] = `<< /Length ${flusso.length} >>\nstream\n${flusso}\nendstream`;
  let out = '%PDF-1.4\n';
  const offs = [];
  ogg.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${ogg.length + 1}\n0000000000 65535 f \n${offs.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${ogg.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(out, 'latin1');
}

test('Materiale formativo: carico un PDF, cerco nel testo, ricavo una scheda; importo schede da file', async ({ page }) => {
  const esterne = sorvegliaRete(page);
  await apri(page, '#/gestionale/formativo');
  await page.getByLabel('Carica un documento').setInputFiles({ name: 'regolamento-palla.pdf', mimeType: 'application/pdf', buffer: pdfConTesto('Palla prigioniera: si gioca in due squadre') });
  await expect(page.getByRole('heading', { name: 'regolamento-palla' })).toBeVisible();
  await expect(page.locator('.scheda').first()).toContainText('cercabile');
  await page.getByRole('link', { name: 'Tutti i documenti' }).click();
  await page.getByLabel('Cerca nel materiale formativo').fill('prigioniera squadre');
  await page.getByLabel('Cerca nel materiale formativo').press('Enter');
  await expect(page.locator('.brano')).toContainText('Palla prigioniera');
  await page.getByRole('link', { name: 'regolamento-palla' }).click();
  await page.getByRole('button', { name: 'Nuova attività da questo documento' }).click();
  const d = page.getByRole('dialog');
  await d.getByLabel('Nome').fill('Palla prigioniera');
  await d.getByRole('button', { name: 'Salva la scheda' }).click();
  await apri(page, '#/gestionale/formativo');
  await page.getByRole('link', { name: 'regolamento-palla' }).click();
  await expect(page.getByRole('link', { name: 'Palla prigioniera' })).toBeVisible();
  // import di schede preparate fuori (formato registro-motoria-attivita)
  await apri(page, '#/gestionale/attivita');
  const file = { formato: 'registro-motoria-attivita', versione: 1, attivita: [{ id: 'imp-1', nome: 'Staffetta con cerchi', tipo: 'gioco', gruppo: '', tag: ['giochi di squadra'], attrezzi: [{ nome: 'Cerchi', quantita: 6 }], proveGiochi: null, scheda: { svolgimento: 'Due squadre in fila.' }, disegno: { larghezza: 12, altezza: 6, elementi: [{ tipo: 'cerchio', x: 3, y: 3 }] } }] };
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Importa schede…' }).click()]);
  await fc.setFiles({ name: 'schede.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await page.getByRole('dialog').getByRole('button', { name: 'Importa', exact: true }).click();
  await expect(page.locator('.tessera-attivita', { hasText: 'Staffetta con cerchi' })).toBeVisible();
  expect(esterne).toEqual([]);
});

test('Note della lezione: scritte da Oggi, ritrovate nella pagina Note e dalla classe', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-30T09:15:00'));
  await apri(page, '#/gestionale/oggi');
  await page.getByRole('button', { name: 'Note 5AM 2026-11-30' }).click();
  await page.getByLabel('Note della lezione').fill('Riprendere il passaggio a due mani');
  await page.getByRole('button', { name: 'Salva la nota' }).click();
  await expect(page.getByRole('button', { name: 'Note 5AM 2026-11-30' })).toHaveText('✓ Note');
  await apri(page, '#/gestionale/registro?classe=5AM');
  await page.getByRole('link', { name: 'Note delle lezioni' }).first().click();
  await expect(page.locator('.lista-note')).toContainText('Riprendere il passaggio a due mani');
  await page.getByLabel('Cerca nelle note').fill('pallavolo');
  await page.getByLabel('Cerca nelle note').press('Enter');
  await expect(page.locator('.lista-note')).toHaveCount(0);
});

test('Impegni: circolare caricata, gita con me che toglie le lezioni del giorno, riepilogo del lunedì, calendario .ics', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-14T08:00:00')); // lunedì
  await apri(page, '#/gestionale/oggi');
  await expect(page.getByRole('region', { name: 'La tua settimana' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Impegni di oggi' })).toContainText('Open Day Manzoni');
  await apri(page, '#/gestionale/impegni');
  await expect(page.locator('li.impegno', { hasText: 'Colloqui individuali' }).first()).toContainText('Manzoni');
  await page.getByRole('button', { name: 'Nuovo impegno' }).click();
  const d = page.getByRole('dialog', { name: 'Nuovo impegno' });
  await d.locator('select[name=tipo]').selectOption('uscita');
  await d.locator('input[name=titolo]').fill('Museo del cinema');
  await d.locator('input[name=data]').fill('2026-12-17');
  await d.getByLabel('4BB').check();
  await d.getByRole('button', { name: 'Salva l\'impegno' }).click();
  await apri(page, '#/gestionale/calendario?vista=settimana&settimana=2026-12-14');
  await expect(page.getByRole('group', { name: 'Esito 5AB 2026-12-17' }).getByRole('button', { name: 'Non svolta' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Motivo 5AB 2026-12-17')).toHaveValue(/accompagno 4BB/);
  // le ore dell'uscita si firmano sul RE della classe accompagnata (dal giorno dell'uscita)
  await expect(page.getByRole('button', { name: 'Uscita 4BB 2026-12-17 in programma' })).toBeDisabled();
  await page.clock.setFixedTime(new Date('2026-12-18T08:00:00'));
  await apri(page, '#/gestionale/calendario?mese=2026-12');
  await page.getByRole('button', { name: 'Uscita 4BB 2026-12-17 da firmare' }).click();
  await expect(page.getByRole('button', { name: 'Uscita 4BB 2026-12-17 firmata' })).toHaveAttribute('aria-pressed', 'true');
  await apri(page, '#/gestionale/impegni');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Esporta nel calendario (.ics)' }).click()]);
  expect(dl.suggestedFilename()).toMatch(/\.ics$/);
});

test('Calendario a mese: settembre dal 1/09, festività e weekend, svolte da firmare e firma', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-04T10:00:00'));
  await apri(page, '#/gestionale/calendario?mese=2026-09');
  await expect(page.getByRole('heading', { name: 'settembre 2026' })).toBeVisible();
  await expect(page.locator('.giorno-mese[data-data="2026-09-01"]')).toBeVisible();
  await expect(page.locator('.giorno-mese[data-data="2026-09-05"]')).toHaveClass(/weekend/);
  await page.getByRole('button', { name: 'Mese successivo' }).click();
  await page.getByRole('button', { name: 'Mese successivo' }).click();
  await expect(page.getByRole('heading', { name: 'novembre 2026' })).toBeVisible();
  // le lezioni passate sono svolte di default: da firmare finché non le segno
  await expect(page.locator('.giorno-mese[data-data="2026-11-02"] .lezione-mese').first()).toContainText('!');
  await page.getByRole('button', { name: /^4BM 2026-11-02/ }).click();
  const f = page.getByRole('dialog', { name: /4BM/ });
  await f.getByRole('button', { name: 'Firmata sul registro elettronico 4BM 2026-11-02' }).click();
  await expect(f.getByRole('button', { name: 'Firmata sul registro elettronico 4BM 2026-11-02' })).toHaveAttribute('aria-pressed', 'true');
  await f.getByRole('button', { name: 'Chiudi' }).first().click();
  await expect(page.getByRole('button', { name: /^4BM 2026-11-02 firmata/ })).toBeVisible();
  await page.getByRole('button', { name: 'Segna firmate tutte le svolte del mese' }).click();
  await expect(page.locator('.conta-firme')).toContainText('Nessuna lezione da firmare');
});

test('Progettazione con Claude: istruzioni, collegamento al Progetto, import di un file', async ({ page }) => {
  const esterne = sorvegliaRete(page);
  await apri(page, '#/gestionale/claude');
  await expect(page.getByRole('textbox', { name: 'Istruzioni del Progetto' })).toHaveValue(/registro-motoria-claude/);
  await page.getByLabel('Indirizzo del Progetto su claude.ai').fill('https://esempio.it/x');
  await page.getByRole('button', { name: 'Salva l\'indirizzo' }).click();
  await expect(page.getByRole('link', { name: 'Apri il Progetto su claude.ai' })).toHaveCount(0);
  await page.getByLabel('Indirizzo del Progetto su claude.ai').fill('https://claude.ai/project/prova');
  await page.getByRole('button', { name: 'Salva l\'indirizzo' }).click();
  await expect(page.getByRole('link', { name: 'Apri il Progetto su claude.ai' })).toHaveAttribute('href', 'https://claude.ai/project/prova');
  const file = { formato: 'registro-motoria-claude', versione: 1, impegni: [{ id: 'i-1', tipo: 'altro', titolo: 'Corso di aggiornamento', data: '2027-01-20' }] };
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Importa da Claude…' }).click()]);
  await fc.setFiles({ name: 'da-claude.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await page.getByRole('dialog').getByRole('button', { name: 'Importa', exact: true }).click();
  await apri(page, '#/gestionale/impegni');
  await expect(page.locator('li.impegno', { hasText: 'Corso di aggiornamento' })).toBeVisible();
  expect(esterne).toEqual([]);
});
