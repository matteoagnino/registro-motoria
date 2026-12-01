import { describe, test, expect } from 'vitest';
import { creaStatoIniziale, statoDiPartenza } from '../../src/dati/seed.js';
import { migra_7_to_8 } from '../../src/dati/migrazioneDicembre.js';
import { pianificaTutte, obiettiviProva } from '../../src/pianificazione/planner.js';
import { assegnaCella, provaInCella, settimaneAnno, lezioneDellaSettimana } from '../../src/dati/pianoProve.js';
import * as A from '../../src/dati/azioni.js';
import * as G from '../../src/giochi/giochi.js';
import { campoVuoto, importaPacchetto, campoTempo } from '../../src/dati/campo.js';
import { creaPacchetto, leggiPacchetto, analizzaImport, leggiFileVoti } from '../../src/dati/scambio.js';

const stato = creaStatoIniziale();
const piano = pianificaTutte(stato);
const g = (id) => stato.giornate.find((x) => x.id === id);
const cl = (c) => stato.classi.find((x) => x.codice === c);

describe('migrazione 7 → 8 (decisioni del 2026-12-01)', () => {
  test('palestra del Boncompagni agibile dal 30/11 e progetto basket dal 01/12', () => {
    expect(stato.anno.vincoli.find((v) => v.plesso === 'Boncompagni').al).toBe('2026-11-29');
    expect(stato.progetti.find((p) => p.plesso === 'Boncompagni')).toMatchObject({ dal: '2026-12-01', nLezioni: 4 });
    // 4 lezioni di basket, senza l'8/12 (Immacolata)
    const basket4AB = piano['4AB'].lezioni.filter((l) => l.progettoId === 'basket-Boncompagni' || l.data === '2026-12-01').map((l) => l.data);
    expect(basket4AB).not.toContain('2026-12-08');
  });

  test('Q1-G04 nella settimana del 30/11: 3.1 per tutti, 3.2 per le quinte del Boncompagni', () => {
    const p = g('Q1-G04');
    expect(p).toBeTruthy();
    expect(piano['4AB'].giornate['Q1-G04'].data).toBe('2026-12-01');
    expect(piano['4BB'].giornate['Q1-G04'].data).toBe('2026-12-03');
    expect(piano['5BB'].giornate['Q1-G04'].data).toBe('2026-12-04');
    expect(obiettiviProva(p, cl('4AB'))).toEqual(['3.1']);
    for (const c of ['5AB', '5BB', '5CB']) expect(obiettiviProva(p, cl(c))).toEqual(['3.2']);
    for (const c of ['4AM', '5AM', '5BM']) {
      expect(obiettiviProva(p, cl(c))).toEqual(['3.1']);
      expect(piano[c].giornate['Q1-G04'].data >= '2026-11-30' && piano[c].giornate['Q1-G04'].data <= '2026-12-04').toBe(true);
    }
  });

  test('Q1-G02 al Boncompagni alla 3ª lezione di basket; uguale al Manzoni', () => {
    expect(piano['4AB'].giornate['Q1-G02'].data).toBe('2026-12-22');
    expect(piano['5CB'].giornate['Q1-G02'].data).toBe('2026-12-22');
    expect(piano['4BB'].giornate['Q1-G02'].data).toBe('2026-12-17');
    expect(piano['5AB'].giornate['Q1-G02'].data).toBe('2026-12-17');
    expect(piano['5BB'].giornate['Q1-G02'].data).toBe('2026-12-18');
    expect(piano['4BM'].giornate['Q1-G02'].data).toBe('2026-10-19');
  });

  test('Q1-G03 è «Percorso motorio»; al Boncompagni la data la inserisce Matteo', () => {
    expect(g('Q1-G03').descrizione).toBe('Percorso motorio');
    expect(piano['4BM'].giornate['Q1-G03'].data).toBe('2026-11-02');
    expect(piano['4AB'].giornate['Q1-G03']).toMatchObject({ data: null, stato: 'da pianificare' });
  });

  test('la lezione prima di Natale non è più libera; la tabella comanda le date', () => {
    expect(stato.impostazioni.pianificazione).toBe('tabella');
    for (const c of Object.keys(piano)) {
      const libere = piano[c].lezioni.filter((l) => l.tipo === 'libera');
      expect(libere.every((l) => l.data > '2027-01-01')).toBe(true);
    }
  });

  test('rieseguita non cambia nulla (nessuna prova doppia)', () => {
    const due = migra_7_to_8({ ...stato, schemaVersion: 7 });
    expect(due.giornate).toEqual(stato.giornate);
    expect(due.anno).toEqual(stato.anno);
  });

  test('dai dati di partenza: le date delle prove già svolte non cambiano', () => {
    const prima = pianificaTutte(statoDiPartenza());
    for (const c of ['4AM', '4BM', '5AM']) for (const id of ['Q1-G01', 'Q1-G02', 'Q1-G03']) {
      expect(piano[c].giornate[id].data).toBe(prima[c].giornate[id].data);
    }
  });
});

describe('piano delle prove (tabella)', () => {
  test('una lezione non svolta fa scivolare la prova alla lezione successiva della classe', () => {
    const s = A.impostaEsitoLezione(stato, { classe: '4AB', data: '2026-12-22', esito: 'docente' });
    expect(pianificaTutte(s)['4AB'].giornate['Q1-G02'].data).toBe('2027-01-12');
  });

  test('settimane dell\'anno, con quelle chiuse segnate', () => {
    const sett = settimaneAnno(stato);
    expect(sett[0].lunedi).toBe('2026-08-31'); // dalla settimana del 1° settembre
    expect(sett.find((x) => x.lunedi === '2026-12-28').chiusa).toBe(true);
    expect(lezioneDellaSettimana(stato, '4AB', '2026-12-28')).toBeNull();
  });

  test('obiettivi in una cella vuota: nasce una prova con codice progressivo e descrizione dagli obiettivi', () => {
    const s = assegnaCella(stato, { classe: '4AM', lunedi: '2027-01-11', sottoObiettivi: ['2.1', '1.2'] });
    const x = provaInCella(s, '4AM', '2027-01-11');
    expect(x.giornata.id).toBe('Q1-G05');
    expect(x.giornata.descrizione).toMatch(/^Valutazione 2\.1 .+ · 1\.2 /);
    expect(x.codici).toEqual(['2.1', '1.2']);
    // un'altra classe si unisce alla stessa prova con un obiettivo diverso
    const s2 = assegnaCella(s, { classe: '5AM', lunedi: '2027-01-11', sottoObiettivi: ['3.3'], giornataId: 'Q1-G05' });
    expect(provaInCella(s2, '5AM', '2027-01-11')).toMatchObject({ giornata: { id: 'Q1-G05' }, codici: ['3.3'] });
    // nel 2° quadrimestre il codice è Q2-…
    const s3 = assegnaCella(s2, { classe: '4AM', lunedi: '2027-02-15', sottoObiettivi: ['1.1'] });
    expect(provaInCella(s3, '4AM', '2027-02-15').giornata.id).toMatch(/^Q2-G0\d$/);
  });

  test('cambiare o togliere gli obiettivi della cella; vietato se ci sono già voti', () => {
    let s = assegnaCella(stato, { classe: '4AM', lunedi: '2027-01-11', sottoObiettivi: ['2.1'] });
    s = assegnaCella(s, { classe: '4AM', lunedi: '2027-01-11', sottoObiettivi: ['2.1', '4.1'] });
    expect(provaInCella(s, '4AM', '2027-01-11').codici).toEqual(['2.1', '4.1']);
    const conVoto = A.impostaLivello(s, { classe: '4AM', alunnoId: 'x', giornataId: 'Q1-G05', sottoObiettivo: '2.1', indice: 0, valore: 8 });
    expect(() => assegnaCella(conVoto, { classe: '4AM', lunedi: '2027-01-11', sottoObiettivi: [] })).toThrow('ha già voti');
    expect(provaInCella(assegnaCella(s, { classe: '4AM', lunedi: '2027-01-11', sottoObiettivi: [] }), '4AM', '2027-01-11')).toBeNull();
  });

  test('controlli: classe senza lezione, troppi obiettivi, obiettivo inesistente', () => {
    expect(() => assegnaCella(stato, { classe: '4AM', lunedi: '2026-12-28', sottoObiettivi: ['1.1'] })).toThrow('non ha lezione');
    expect(() => assegnaCella(stato, { classe: '4AM', lunedi: '2027-01-11', sottoObiettivi: ['1.1', '1.2', '2.1', '4.1', '3.1'] })).toThrow('Al massimo 4');
    expect(() => assegnaCella(stato, { classe: '4AM', lunedi: '2027-01-11', sottoObiettivi: ['9.9'] })).toThrow('non esiste');
  });
});

describe('Giochi: ricominciare le rilevazioni', () => {
  const conRisultati = (s) => G.aggiornaRisultato(s, { anno: '2026/27', classe: '4AM', rilevazione: 1 }, (r) => G.impostaIndividuale(r, 'a1', { supergym: { tempo: 90, penalita: 0 } }));

  test('la migrazione chiede conferma solo se ci sono risultati 2026/27; il programma ha 9 sessioni in 3 rilevazioni', () => {
    expect(stato.giochi.azzeramentoDaConfermare).toBe(false);
    const vecchio = conRisultati(statoDiPartenza());
    const m = migra_7_to_8(vecchio);
    expect(m.giochi.azzeramentoDaConfermare).toBe(true);
    expect(m.giochi.risultati).toHaveLength(1); // nulla si cancella senza conferma
    expect(stato.giochi.programma).toHaveLength(9);
    expect(stato.giochi.programma[0]).toEqual({ lunedi: '2027-01-18', rilevazione: 1, prove: ['supergym'] });
    expect(new Set(stato.giochi.programma.map((x) => x.rilevazione))).toEqual(new Set([1, 2, 3]));
  });

  test('dopo la conferma: risultati dell\'anno cancellati, i tempi vecchi dell\'iPad non tornano', () => {
    const adesso = new Date('2026-12-01T12:00:00Z');
    const m = G.azzeraRisultatiAnno(conRisultati(stato), '2026/27', adesso);
    expect(m.giochi.risultati).toEqual([]);
    expect(m.giochi.azzeratiIl).toBe(adesso.toISOString());
    const vecchio = { id: 'x', anno: '2026/27', classe: '4AM', rilevazione: 1, alunnoId: 'a1', prova: 'supergym', tempo: 80, penalita: 0, updatedAt: '2026-11-20T10:00:00Z' };
    const nuovo = { ...vecchio, id: 'y', updatedAt: '2027-01-18T10:00:00Z' };
    const conAlunno = { ...m, alunni: [{ id: 'a1', classe: '4AM', numero: 1, cognomeNome: 'Alunno Prova 01', stato: 'Attivo' }] };
    const an = analizzaImport(conAlunno, { registrazioni: [], tempi: [vecchio, nuovo] });
    expect(an.tempi.nuovi.map((t) => t.id)).toEqual(['y']);
    // sull'iPad: il pacchetto porta la data dell'azzeramento, i tempi registrati prima spariscono
    let campo = campoTempo(campoVuoto('ipad'), { anno: '2026/27', classe: '4AM', rilevazione: 1, alunnoId: 'a1', prova: 'supergym', tempo: 80 }, new Date('2026-11-20T10:00:00Z'));
    campo = importaPacchetto(campo, leggiPacchetto(JSON.stringify(creaPacchetto(conAlunno, ['4AM']))));
    expect(campo.tempi).toEqual([]);
  });

  test('3ª rilevazione accettata nei file dall\'iPad', () => {
    const f = { formato: 'registro-motoria-voti', registrazioni: [], tempi: [{ alunnoId: 'a', anno: '2026/27', classe: '4AM', prova: 'supergym', rilevazione: 3, tempo: 70 }] };
    expect(() => leggiFileVoti(JSON.stringify(f))).not.toThrow();
  });
});

describe('voto diretto dall\'agenda', () => {
  const base = { classe: '4AM', alunnoId: 'a1', giornataId: 'Q1-G04', sottoObiettivo: '3.1' };
  test('vale al posto degli indicatori, si toglie con null, va validato', async () => {
    const { votoRegistrazione } = await import('../../src/calcolo/voti.js');
    let s = A.impostaVotoDiretto(stato, { ...base, valore: 8 });
    const r = () => s.registrazioni.find((x) => x.alunnoId === 'a1');
    expect(votoRegistrazione(r())).toBe(8);
    expect(r().fonteVoto).toBe('agenda');
    s = A.impostaLivello(s, { ...base, indice: 0, valore: 6 });
    expect(votoRegistrazione(r())).toBe(8);
    s = A.impostaVotoDiretto(s, { ...base, valore: null });
    expect(votoRegistrazione(r())).toBe(6);
    expect(() => A.impostaVotoDiretto(stato, { ...base, valore: 11 })).toThrow('Livello non valido');
  });

  test('dall\'iPad al Mac: voto diretto nuovo importato, cambiato da confermare', async () => {
    const { campoVotoDiretto, esportaVoti } = await import('../../src/dati/campo.js');
    const { importaAutomatico } = await import('../../src/dati/scambio.js');
    const conAlunno = { ...stato, alunni: [{ id: 'a1', classe: '4AM', numero: 1, cognomeNome: 'Alunno Prova 01', stato: 'Attivo' }] };
    let campo = importaPacchetto(campoVuoto('ipad'), leggiPacchetto(JSON.stringify(creaPacchetto(conAlunno, ['4AM']))));
    campo = campoVotoDiretto(campo, { ...base, valore: 9 });
    const mac = importaAutomatico(conAlunno, leggiFileVoti(JSON.stringify(esportaVoti(campo).file)));
    expect(mac.nuove).toBe(1);
    expect(mac.stato.registrazioni[0].votoDiretto).toBe(9);
    const campo2 = campoVotoDiretto(campo, { ...base, valore: 7 });
    expect(importaAutomatico(mac.stato, leggiFileVoti(JSON.stringify(esportaVoti(campo2).file))).modifiche).toBe(1);
  });
});
