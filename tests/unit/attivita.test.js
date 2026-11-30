import { describe, test, expect } from 'vitest';
import { campoVuoto, importaPacchetto, esportaVoti, campoSalvaAttivita, campoCollegaAttivita, attivitaCampo } from '../../src/dati/campo.js';
import { creaStatoIniziale } from '../../src/dati/seed.js';
import { migra } from '../../src/dati/schema.js';
import { creaPacchetto, leggiPacchetto, leggiFileVoti, importaAutomatico } from '../../src/dati/scambio.js';
import { stazioniPenalita } from '../../src/giochi/giochi.js';
import { svgDisegno, misura, geometria, nuovoElemento, TIPI_ELEMENTO } from '../../src/attivita/disegno.js';
import { salvaAttivita, eliminaAttivita, nuovaAttivita, validaDisegno, attivitaVisibili, tuttiITag, cercaAttivita, collegaAttivita, attivitaDellaLezione, lezioniDellAttivita, TAG_INIZIALI } from '../../src/attivita/attivita.js';

const conta = (att, tipo, filtro = () => true) => att.disegno.elementi.filter((e) => e.tipo === tipo && filtro(e)).length;
const dist = (e) => Math.hypot(e.x2 - e.x, e.y2 - e.y);

describe('penalità per stazione', () => {
  test('raggruppa nell\'ordine del circuito e tiene l\'indice dell\'elenco completo', () => {
    const pen = creaStatoIniziale().giochi.penalitaSupergym;
    const stazioni = stazioniPenalita(pen);
    expect(stazioni).toHaveLength(13);
    expect(stazioni[0].nome).toBe('1 Catena umana');
    expect(stazioni[2].voci.map((v) => v.indice)).toEqual([3, 4, 5]);
    expect(stazioni.flatMap((s) => s.voci)).toHaveLength(pen.length);
  });
});

describe('disegni delle prove dei Giochi', () => {
  const stato = creaStatoIniziale();
  const att = (id) => stato.attivita.find((a) => a.id === id);

  test('tutte le prove hanno disegno valido e la scheda con la fonte', () => {
    for (const p of stato.giochi.prove) {
      const a = att(p.id);
      expect(a, p.id).toBeTruthy();
      expect(() => validaDisegno(a.disegno)).not.toThrow();
      expect(a.scheda.fonte).toBeTruthy();
    }
  });

  test('Super Gym: il materiale disegnato coincide con l\'elenco FGI', () => {
    const a = att('supergym');
    expect(conta(a, 'stazione')).toBe(13);
    expect(conta(a, 'cerchio')).toBe(12);
    expect(conta(a, 'bacchetta')).toBe(5);
    expect(conta(a, 'cinesino')).toBe(4);
    expect(conta(a, 'pallina')).toBe(4);
    expect(conta(a, 'ostacolo')).toBe(4);
    expect(conta(a, 'ostacolo', (e) => e.alto)).toBe(2);
    expect(conta(a, 'cono')).toBe(5);
    expect(conta(a, 'cono', (e) => e.grande)).toBe(1);
    expect(conta(a, 'tappeto')).toBe(1);
    expect(conta(a, 'box')).toBe(1);
  });

  test('Super Gym: le distanze prescritte dalla scheda', () => {
    const el = att('supergym').disegno.elementi;
    const cerchi = el.filter((e) => e.tipo === 'cerchio');
    const coni = el.filter((e) => e.tipo === 'cono');
    const piccoli = coni.filter((c) => !c.grande).map((c) => c.x);
    expect(piccoli.slice(1).map((x, i) => Number((x - piccoli[i]).toFixed(2)))).toEqual([1, 1, 1]);
    const grande = coni.find((c) => c.grande);
    const finale = cerchi.find((c) => c.x === grande.x - 2 && c.y === grande.y);
    expect(finale).toBeTruthy(); // cono a 2 m dal centro del cerchio di lancio
    expect(finale.x - finale.d / 2 - piccoli.at(-1)).toBeCloseTo(1); // ultimo conetto a 1 m dal bordo
    const ostacoli = el.filter((e) => e.tipo === 'ostacolo').map((o) => o.x);
    expect(ostacoli.slice(1).map((x, i) => ostacoli[i] - x)).toEqual([1.5, 1.5, 1.5]);
    const trasversali = el.filter((e) => e.tipo === 'bacchetta' && e.rot === 90).map((b) => b.x);
    expect(trasversali.slice(1).map((x, i) => trasversali[i] - x).map((v) => Number(v.toFixed(2)))).toEqual([0.6, 0.6, 0.6]);
  });

  test('Ostacoli: 5 m, 7 m, 3 m, coni a 2 m, ritorno a 5 m', () => {
    const q = att('ostacoli').disegno.elementi.filter((e) => e.tipo === 'quota').map(dist);
    expect(q).toEqual([5, 7, 3, 5, 2]);
    expect(conta(att('ostacoli'), 'ostacolo')).toBe(3);
    expect(conta(att('ostacoli'), 'cono')).toBe(2);
  });

  test('Staffetta: 8 coni, i 4 interni a 2 m dal vertice', () => {
    const coni = att('staffetta').disegno.elementi.filter((e) => e.tipo === 'cono');
    expect(coni).toHaveLength(8);
    expect(Math.hypot(coni[4].x - coni[0].x, coni[4].y - coni[0].y)).toBeCloseTo(2, 1);
  });
});

describe('rendering del disegno', () => {
  test('i testi arrivati da file passano dall\'escape', () => {
    const svg = svgDisegno({ larghezza: 5, altezza: 5, elementi: [{ tipo: 'testo', x: 1, y: 1, testo: '<img src=x onerror=alert(1)>' }] }, { titolo: '<script>' });
    expect(svg).not.toContain('<img');
    expect(svg).not.toContain('<script');
    expect(svg).toContain('&lt;img');
  });

  test('la misura si calcola dalle coordinate', () => {
    const svg = svgDisegno({ larghezza: 10, altezza: 5, elementi: [{ tipo: 'quota', x: 1, y: 1, x2: 2.5, y2: 1 }] });
    expect(misura(1.5)).toBe('1,50 m');
    expect(svg).toContain('1,50 m');
  });

  test('un elemento sconosciuto non rompe la tavola', () => {
    expect(svgDisegno({ larghezza: 5, altezza: 5, elementi: [{ tipo: 'boh', x: 1, y: 1 }] })).not.toContain('data-tipo="boh"');
  });

  test('la tavola stretta resta centrata', () => {
    const g = geometria({ larghezza: 9, altezza: 4.5 });
    expect(g.ox).toBe((g.W - g.campoL) / 2);
  });

  test('ogni elemento del catalogo si disegna', () => {
    for (const tipo of Object.keys(TIPI_ELEMENTO)) {
      expect(svgDisegno({ larghezza: 5, altezza: 5, elementi: [nuovoElemento(tipo, 1, 1)] })).toContain(`data-tipo="${tipo}"`);
    }
  });
});

describe('archivio delle attività', () => {
  test('aggiunge, modifica ed elimina senza toccare lo stato di partenza', () => {
    const s0 = creaStatoIniziale();
    const n = s0.attivita.length;
    const nuova = nuovaAttivita({ nome: 'Percorso Prova' }, 'x1');
    const s1 = salvaAttivita(s0, nuova);
    expect(s0.attivita).toHaveLength(n);
    expect(s1.attivita).toHaveLength(n + 1);
    const s2 = salvaAttivita(s1, { ...nuova, nome: 'Percorso Prova 2' });
    expect(s2.attivita.find((a) => a.id === 'x1').nome).toBe('Percorso Prova 2');
    expect(s2.attivita).toHaveLength(n + 1);
    const s3 = eliminaAttivita(s2, 'x1');
    expect(attivitaVisibili(s3.attivita)).toHaveLength(n);
    expect(s3.attivita.find((a) => a.id === 'x1')).toMatchObject({ eliminata: true }); // resta per la sincronizzazione
  });

  test('rifiuta nome vuoto, campo non valido ed elementi sconosciuti', () => {
    const s = creaStatoIniziale();
    expect(() => salvaAttivita(s, nuovaAttivita({ nome: '  ' }))).toThrow(/nome/);
    expect(() => salvaAttivita(s, { ...nuovaAttivita({ nome: 'A' }), disegno: { larghezza: 0, altezza: 4, elementi: [] } })).toThrow(/campo/);
    expect(() => salvaAttivita(s, { ...nuovaAttivita({ nome: 'A' }), disegno: { larghezza: 4, altezza: 4, elementi: [{ tipo: 'boh', x: 1, y: 1 }] } })).toThrow(/sconosciuto/);
  });

  test('la migrazione da schema 4 aggiunge le prove e non sovrascrive un archivio già pieno', () => {
    const s = creaStatoIniziale();
    const { attivita, ...vecchio } = s;
    expect(migra({ ...vecchio, schemaVersion: 4 }).attivita).toHaveLength(attivita.length);
    const mie = [nuovaAttivita({ nome: 'Mia' }, 'm')];
    expect(migra({ ...vecchio, attivita: mie, schemaVersion: 4 }).attivita).toEqual(mie);
  });

  test('il pacchetto per l\'iPad porta schede e disegni', () => {
    const s = creaStatoIniziale();
    const p = creaPacchetto(s, ['4BM']);
    expect(p.attivita.map((a) => a.id)).toContain('supergym');
  });
});

describe('archivio: tag, ricerca e lezioni', () => {
  const base = creaStatoIniziale();
  const conTag = salvaAttivita(base, { ...nuovaAttivita({ nome: 'Staffetta dei colori', tipo: 'gioco' }, 'g1'), tag: [' giochi di squadra ', 'Velocità', 'velocità'], scheda: { svolgimento: 'Corsa a squadre con cerchi' } });

  test('tag liberi: puliti, senza doppioni; quelli usati entrano nell\'elenco da cui scegliere', () => {
    const g1 = conTag.attivita.find((a) => a.id === 'g1');
    expect(g1.tag).toEqual(['giochi di squadra', 'Velocità']);
    const elenco = tuttiITag(conTag.attivita);
    expect(elenco).toContain('Velocità');
    for (const t of TAG_INIZIALI) expect(elenco).toContain(t);
  });

  test('ricerca per testo (anche nella scheda, senza accenti) e per tag', () => {
    expect(cercaAttivita(conTag.attivita, { testo: 'velocita' }).map((a) => a.id)).toContain('g1');
    expect(cercaAttivita(conTag.attivita, { testo: 'cerchi corsa' }).map((a) => a.id)).toEqual(['g1']);
    expect(cercaAttivita(conTag.attivita, { tag: ['giochi di squadra', 'velocità'] }).map((a) => a.id)).toEqual(['g1']);
    expect(cercaAttivita(conTag.attivita, { tag: ['equilibrio', 'velocità'] })).toEqual([]);
  });

  test('attività collegate alla lezione; togliendole restano come «rimossa» per la sincronizzazione', () => {
    let { s } = collegaAttivita(conTag, { classe: '4BM', data: '2026-11-02', attivitaIds: ['g1', 'supergym'] });
    expect(attivitaDellaLezione(s, '4BM', '2026-11-02').sort()).toEqual(['g1', 'supergym']);
    expect(lezioniDellAttivita(s, 'g1')).toEqual([expect.objectContaining({ classe: '4BM', data: '2026-11-02' })]);
    ({ s } = collegaAttivita(s, { classe: '4BM', data: '2026-11-02', attivitaIds: ['g1'] }));
    expect(attivitaDellaLezione(s, '4BM', '2026-11-02')).toEqual(['g1']);
    expect(s.attivitaSvolte.find((x) => x.attivitaId === 'supergym').rimossa).toBe(true);
  });
});

describe('archivio: iPad ↔ Mac', () => {
  test('attività creata sull\'iPad e collegata alla lezione arriva al Mac; un\'eliminazione sul Mac arriva all\'iPad', () => {
    const mac0 = creaStatoIniziale();
    let campo = importaPacchetto(campoVuoto('ipad'), leggiPacchetto(JSON.stringify(creaPacchetto(mac0, ['4BM']))));
    const nuova = { ...nuovaAttivita({ nome: 'Gioco della palla prigioniera', tipo: 'gioco' }, 'ip1'), tag: ['giochi di regole'] };
    campo = campoSalvaAttivita(campo, nuova);
    campo = campoCollegaAttivita(campo, { classe: '4BM', data: '2026-11-02', attivitaIds: ['ip1'] });
    expect(attivitaCampo(campo).some((a) => a.id === 'ip1')).toBe(true);
    const mac = importaAutomatico(mac0, leggiFileVoti(JSON.stringify(esportaVoti(campo).file))).stato;
    expect(mac.attivita.find((a) => a.id === 'ip1')).toMatchObject({ nome: 'Gioco della palla prigioniera', tag: ['giochi di regole'] });
    expect(attivitaDellaLezione(mac, '4BM', '2026-11-02')).toEqual(['ip1']);
    // eliminata sul Mac: sparisce anche sull'iPad al pacchetto successivo
    const mac2 = eliminaAttivita(mac, 'ip1');
    const campo2 = importaPacchetto(esportaVoti(campo).campo, leggiPacchetto(JSON.stringify(creaPacchetto(mac2, ['4BM']))));
    expect(attivitaCampo(campo2).some((a) => a.id === 'ip1')).toBe(false);
  });
});
