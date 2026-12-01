import { describe, test, expect } from 'vitest';
import { creaStatoIniziale } from '../../src/dati/seed.js';
import * as A from '../../src/dati/azioni.js';
import { migra } from '../../src/dati/schema.js';
import { campoVuoto, importaPacchetto, campoAppello, esportaVoti, nDaEsportare, appelloFattoCampo } from '../../src/dati/campo.js';
import { creaPacchetto, leggiFileVoti, importaAutomatico, leggiPacchetto } from '../../src/dati/scambio.js';
import {
  applicaAppello, salvaAppello, presenzeLezione, riassuntoPresenze, appelloFatto, unisciPresenze, presenzeAlunno
} from '../../src/dati/presenze.js';

let stato = creaStatoIniziale();
stato = A.aggiungiAlunno(stato, { classe: '4BM', cognomeNome: 'Alunno Prova 01' });
stato = A.aggiungiAlunno(stato, { classe: '4BM', cognomeNome: 'Alunno Prova 02' });
stato = A.aggiungiAlunno(stato, { classe: '4BM', cognomeNome: 'Alunno Prova 03' });
const [a1, a2, a3] = stato.alunni.filter((a) => a.classe === '4BM');
const LEZ = { classe: '4BM', data: '2026-11-02' };
const PROVA = { id: 'Q1-G03', sottoObiettivi: ['1.1', '1.2'] };
const regDi = (s, a) => s.registrazioni.filter((r) => r.alunnoId === a.id && r.giornataId === PROVA.id);

describe('presenze: appello', () => {
  test('tutti presenti: nessuna eccezione salvata, la lezione diventa svolta con appello', () => {
    const s = salvaAppello(stato, { ...LEZ, voci: [{ alunnoId: a1.id, stato: null }], giornata: PROVA });
    expect(s.presenze).toEqual([]);
    expect(A.esitoLezione(s, LEZ.classe, LEZ.data)).toBe('svolta');
    expect(appelloFatto(s, LEZ.classe, LEZ.data)).toBe(true);
    expect(riassuntoPresenze(presenzeLezione(s, LEZ.classe, LEZ.data))).toBe('tutti presenti');
  });

  test('assente nel giorno della prova → AS su tutti gli obiettivi; ritardo e uscita non toccano i voti', () => {
    const s = salvaAppello(stato, {
      ...LEZ, giornata: PROVA,
      voci: [{ alunnoId: a1.id, stato: 'A' }, { alunnoId: a2.id, stato: 'R', ora: '09:10' }, { alunnoId: a3.id, stato: 'U', ora: '11:45' }]
    });
    expect(regDi(s, a1).map((r) => r.stato)).toEqual(['AS', 'AS']);
    expect(regDi(s, a2)).toEqual([]);
    expect(regDi(s, a3)).toEqual([]);
    const ecc = presenzeLezione(s, LEZ.classe, LEZ.data);
    expect(ecc.get(a2.id)).toMatchObject({ stato: 'R', ora: '09:10' });
    expect(riassuntoPresenze(ecc)).toBe('1 assente · 1 ritardo · 1 uscita anticipata');
  });

  test('assente in una lezione senza prova: nessun voto toccato', () => {
    const s = salvaAppello(stato, { ...LEZ, giornata: null, voci: [{ alunnoId: a1.id, stato: 'A' }] });
    expect(s.registrazioni).toEqual([]);
  });

  test('chi ha già voti non diventa AS', () => {
    let s = A.impostaLivello(stato, { classe: '4BM', alunnoId: a1.id, giornataId: PROVA.id, sottoObiettivo: '1.1', indice: 0, valore: 8 });
    s = salvaAppello(s, { ...LEZ, giornata: PROVA, voci: [{ alunnoId: a1.id, stato: 'A' }] });
    expect(regDi(s, a1).every((r) => r.stato == null)).toBe(true);
  });

  test('assenza corretta in presenza: l\'AS messo dall\'appello si toglie, l\'eccezione resta come «presente» per la sincronizzazione', () => {
    let s = salvaAppello(stato, { ...LEZ, giornata: PROVA, voci: [{ alunnoId: a1.id, stato: 'A' }] });
    s = salvaAppello(s, { ...LEZ, giornata: PROVA, voci: [{ alunnoId: a1.id, stato: null }] }, new Date(Date.now() + 1000));
    expect(regDi(s, a1).every((r) => r.stato == null)).toBe(true);
    expect(presenzeLezione(s, LEZ.classe, LEZ.data).size).toBe(0);
    expect(s.presenze).toHaveLength(1);
    expect(s.presenze[0].stato).toBeNull();
  });

  test('orario: obbligatorio nel formato hh:mm, ignorato per gli assenti', () => {
    expect(() => applicaAppello(stato, { ...LEZ, voci: [{ alunnoId: a2.id, stato: 'R', ora: '9.10' }] })).toThrow('Orario non valido');
    const { s } = applicaAppello(stato, { ...LEZ, voci: [{ alunnoId: a1.id, stato: 'A', ora: '09:00' }] });
    expect(s.presenze[0].ora).toBeNull();
  });

  test('appello che smentisce una lezione segnata «non svolta»: diventa svolta', () => {
    let s = A.impostaEsitoLezione(stato, { ...LEZ, esito: 'classe' });
    s = salvaAppello(s, { ...LEZ, voci: [] });
    expect(A.esitoLezione(s, LEZ.classe, LEZ.data)).toBe('svolta');
  });

  test('storico dell\'alunno, dalla più recente', () => {
    let s = salvaAppello(stato, { ...LEZ, voci: [{ alunnoId: a2.id, stato: 'R', ora: '09:10' }] });
    s = salvaAppello(s, { classe: '4BM', data: '2026-11-09', voci: [{ alunnoId: a2.id, stato: 'A' }] });
    expect(presenzeAlunno(s, a2.id).map((p) => p.data)).toEqual(['2026-11-09', '2026-11-02']);
  });
});

describe('presenze: sincronizzazione e migrazione', () => {
  test('tra due dispositivi vince la registrazione più recente', () => {
    const vecchia = { id: 'p|4BM|2026-11-02|x', stato: 'A', updatedAt: '2026-11-02T08:00:00Z' };
    const recente = { ...vecchia, stato: 'R', ora: '09:00', updatedAt: '2026-11-02T09:00:00Z' };
    expect(unisciPresenze([vecchia], [recente])).toEqual({ presenze: [recente], nuove: 1 });
    expect(unisciPresenze([recente], [vecchia])).toEqual({ presenze: [recente], nuove: 0 });
  });

  test('migrazione 5 → 6: raccolta presenze vuota', () => {
    const { presenze: _p, ...senza } = stato;
    const s = migra({ ...senza, schemaVersion: 5 });
    expect(s.schemaVersion).toBeGreaterThanOrEqual(6);
    expect(s.presenze).toEqual([]);
  });
});

describe('presenze: iPad → Mac → iPad', () => {
  test('l\'appello fatto sull\'iPad arriva al Mac (presenze, AS, lezione svolta) e torna nel pacchetto', () => {
    let campo = importaPacchetto(campoVuoto('ipad-prova'), leggiPacchetto(JSON.stringify(creaPacchetto(stato, ['4BM']))));
    campo = campoAppello(campo, { ...LEZ, giornata: PROVA, voci: [{ alunnoId: a1.id, stato: 'A' }, { alunnoId: a2.id, stato: 'R', ora: '09:05' }] });
    expect(appelloFattoCampo(campo, LEZ.classe, LEZ.data)).toBe(true);
    expect(nDaEsportare(campo)).toBe(2 + 2 + 1); // 2 presenze, 2 AS, 1 appello
    const { file } = esportaVoti(campo);
    const mac = importaAutomatico(stato, leggiFileVoti(JSON.stringify(file))).stato;
    expect(presenzeLezione(mac, LEZ.classe, LEZ.data).get(a2.id)).toMatchObject({ stato: 'R', ora: '09:05' });
    expect(regDi(mac, a1).map((r) => r.stato)).toEqual(['AS', 'AS']);
    expect(appelloFatto(mac, LEZ.classe, LEZ.data)).toBe(true);
    // il pacchetto di ritorno riporta presenze e appello su un iPad nuovo
    const nuovo = importaPacchetto(campoVuoto('ipad-2'), leggiPacchetto(JSON.stringify(creaPacchetto(mac, ['4BM']))));
    expect(nuovo.presenze).toHaveLength(2);
    expect(appelloFattoCampo(nuovo, LEZ.classe, LEZ.data)).toBe(true);
  });

  test('una lezione segnata «non svolta» sul Mac resta tale anche se arriva un appello', () => {
    const mac = A.impostaEsitoLezione(stato, { ...LEZ, esito: 'docente' });
    let campo = importaPacchetto(campoVuoto('ipad-prova'), leggiPacchetto(JSON.stringify(creaPacchetto(stato, ['4BM']))));
    campo = campoAppello(campo, { ...LEZ, voci: [] });
    const dopo = importaAutomatico(mac, leggiFileVoti(JSON.stringify(esportaVoti(campo).file))).stato;
    expect(A.esitoLezione(dopo, LEZ.classe, LEZ.data)).toBe('docente');
  });

  test('file voti con presenza non valida: rifiutato con un messaggio chiaro', () => {
    const f = { formato: 'registro-motoria-voti', registrazioni: [], presenze: [{ id: 'x', classe: '4BM', data: '2026-11-02', alunnoId: 'a', stato: 'Z' }] };
    expect(() => leggiFileVoti(JSON.stringify(f))).toThrow('Stato di presenza non valido');
  });
});

describe('un solo voto per obiettivo nella stessa data', () => {
  const giornate = [{ id: 'G1', data: '2026-11-02', sottoObiettivi: ['1.1', '1.2'] }, { id: 'G2', data: '2026-11-16', sottoObiettivi: ['1.1', '2.1'] }];
  test('recupero di G1 nel giorno della prova G2 con un obiettivo in comune: vietato', () => {
    expect(A.conflittoStessaData({ giornate, registrazioni: [], giornataId: 'G1', sottoObiettivi: ['1.1', '1.2'], data: '2026-11-16' }))
      .toContain('un solo voto per obiettivo nella stessa data');
  });
  test('stesso giorno ma nessun obiettivo in comune, o assente anche in G2: consentito', () => {
    expect(A.conflittoStessaData({ giornate, registrazioni: [], giornataId: 'G1', sottoObiettivi: ['1.2'], data: '2026-11-16' })).toBeNull();
    const regs = [{ giornataId: 'G2', sottoObiettivo: '1.1', stato: 'AS' }];
    expect(A.conflittoStessaData({ giornate, registrazioni: regs, giornataId: 'G1', sottoObiettivi: ['1.1'], data: '2026-11-16' })).toBeNull();
  });
  test('due recuperi con un obiettivo in comune nello stesso giorno: vietato', () => {
    const regs = [{ giornataId: 'G2', sottoObiettivo: '1.1', stato: 'AS', recuperataIl: '2026-11-30' }];
    expect(A.conflittoStessaData({ giornate, registrazioni: regs, giornataId: 'G1', sottoObiettivi: ['1.1'], data: '2026-11-30' })).not.toBeNull();
  });
});

describe('presenti ma infortunati o a riposo', () => {
  test('nel giorno della prova: infortunato → INF, a riposo → RIP (da recuperare); nota facoltativa', async () => {
    const { daRecuperare, votoRegistrazione } = await import('../../src/calcolo/voti.js');
    const s = salvaAppello(stato, {
      ...LEZ, giornata: PROVA,
      voci: [{ alunnoId: a1.id, stato: 'I', nota: 'caviglia' }, { alunnoId: a2.id, stato: 'P' }]
    });
    expect(regDi(s, a1).map((r) => r.stato)).toEqual(['INF', 'INF']);
    expect(regDi(s, a2).map((r) => r.stato)).toEqual(['RIP', 'RIP']);
    expect(regDi(s, a2).every(daRecuperare)).toBe(true);
    expect(presenzeLezione(s, LEZ.classe, LEZ.data).get(a1.id)).toMatchObject({ stato: 'I', nota: 'caviglia' });
    expect(riassuntoPresenze(presenzeLezione(s, LEZ.classe, LEZ.data))).toBe('1 infortunato · 1 a riposo');
    // a riposo: il voto si può dare lo stesso e allora non è più da recuperare
    const r = A.impostaLivello(s, { classe: '4BM', alunnoId: a2.id, giornataId: PROVA.id, sottoObiettivo: '1.1', indice: 0, valore: 7 });
    const reg = r.registrazioni.find((x) => x.alunnoId === a2.id && x.sottoObiettivo === '1.1');
    expect(votoRegistrazione(reg)).toBe(7);
    expect(daRecuperare(reg)).toBe(false);
  });

  test('da a riposo a presente: il RIP messo dall\'appello si toglie; nota troppo lunga rifiutata', () => {
    let s = salvaAppello(stato, { ...LEZ, giornata: PROVA, voci: [{ alunnoId: a2.id, stato: 'P' }] });
    s = salvaAppello(s, { ...LEZ, giornata: PROVA, voci: [{ alunnoId: a2.id, stato: null }] });
    expect(regDi(s, a2).every((r) => r.stato == null)).toBe(true);
    expect(() => applicaAppello(stato, { ...LEZ, voci: [{ alunnoId: a1.id, stato: 'I', nota: 'x'.repeat(201) }] })).toThrow('Nota troppo lunga');
  });
});
