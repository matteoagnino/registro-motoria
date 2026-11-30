// Scheda alunno: si apre toccando il nome (registro, riepilogo, Argo, alunni). Tutto su un alunno in un posto:
// voti per prova e obiettivo, giudizi del quadrimestre con la spiegazione del calcolo, presenze, infortuni, recuperi.
import { h, modale } from '../dom.js';
import * as A from '../../dati/azioni.js';
import { giornateClasse, sottoObiettivo, riepilogoDi } from '../../dati/selettori.js';
import { votoRegistrazione, daRecuperare } from '../../calcolo/voti.js';
import { presenzeAlunno, STATI_PRESENZA } from '../../dati/presenze.js';
import { descriviInfortunio } from '../../dati/infortunio.js';
import { formatta } from '../../pianificazione/date.js';
import { classeNucleo, GIUDIZI, LIVELLI } from './comuni.js';

const OB = [['A', 'Obiettivo A'], ['B', 'Obiettivo B'], ['TEC', 'Tecnologia'], ['CIV', 'Educazione civica']];
const fmt = (n) => (n == null ? '—' : String(n).replace('.', ','));
const giudizioDi = (v) => (v == null ? '' : GIUDIZI[LIVELLI.indexOf(Math.round(v))] ?? '');

/** Nome cliccabile che apre la scheda dell'alunno. */
export function nomeAlunno(ctx, a, ...dopo) {
  return h('button.nome-alunno', {
    type: 'button', title: 'Apri la scheda dell\'alunno', 'aria-label': `Scheda di ${a.numero} ${a.cognomeNome}`,
    onclick: (e) => { e.stopPropagation(); apriSchedaAlunno(ctx, a.id); }
  }, a.cognomeNome, ...dopo);
}

export function apriSchedaAlunno(ctx, alunnoId) {
  const stato = ctx.store.get();
  const a = stato.alunni.find((x) => x.id === alunnoId);
  if (!a) return;
  const cl = stato.classi.find((c) => c.codice === a.classe);
  const chiudi = modale(`${a.numero} · ${a.cognomeNome}`, h('div.scheda-alunno-mac',
    h('p.sottotitolo-alunno', `Classe ${a.classe} · ${cl?.livello}ª ${cl?.plesso}`, a.stato !== 'Attivo' ? ` · ${a.stato}` : '', a.op ? ' · obiettivi personalizzati' : ''),
    sezioneGiudizi(stato, a),
    sezioneVoti(stato, a, cl, () => chiudi()),
    sezionePresenze(stato, a),
    sezioneInfortuni(stato, a)), { largo: true });
}

function sezioneGiudizi(stato, a) {
  if (a.stato !== 'Attivo') return null;
  return h('section', { 'aria-label': 'Giudizi del quadrimestre' },
    h('h3', 'Giudizi'),
    ['Q1', 'Q2'].map((q) => {
      const r = riepilogoDi(stato, a, q);
      return h('details.giudizi-q', { open: q === quadrimestreCorrente(stato) || undefined },
        h('summary', q === 'Q1' ? '1° quadrimestre' : '2° quadrimestre',
          h('span.tenue', ` · ${OB.map(([k]) => `${k} ${r.riporta?.[k] || '—'}`).join(' · ')}`)),
        h('dl.giudizi-spiegati', OB.map(([k, nome]) => {
          const o = r.obiettivi[k];
          return [h('dt', nome, h('b', ` ${o.definitivo || o.calcolato || '—'}`), o.definitivo ? h('small.tenue', ' (tuo)') : null),
            h('dd', o.spiegazione || 'Nessun voto.')];
        })),
        r.avvisi.length ? h('p.attenzione-testo', r.avvisi.join(' ')) : null);
    }));
}

function quadrimestreCorrente(stato) {
  const oggi = new Date().toISOString().slice(0, 10);
  return oggi <= (stato.anno.quadrimestri[0]?.fine ?? '') ? 'Q1' : 'Q2';
}

function sezioneVoti(stato, a, cl, chiudi) {
  const giornate = giornateClasse(stato, a.classe).filter((g) => g.codici.length && g.statoPiano !== 'annullata');
  const righe = giornate.map((g) => {
    const regs = g.codici.map((c) => A.trovaRegistrazione(stato, a.id, g.id, c));
    return { g, regs };
  }).filter(({ g, regs }) => g.data || regs.some(Boolean));
  return h('section', { 'aria-label': 'Voti delle prove' },
    h('h3', 'Voti delle prove'),
    righe.length ? h('table.tab-scheda',
      h('thead', h('tr', ['Prova', 'Data', 'Voti per obiettivo', ''].map((t) => h('th', t)))),
      h('tbody', righe.map(({ g, regs }) => {
        const rec = regs.find((r) => r?.recuperataIl)?.recuperataIl;
        const st = regs.find((r) => r?.stato)?.stato;
        return h('tr',
          h('td', h('b', g.id), h('div.tenue', g.descrizione)),
          h('td', rec ? `${formatta(rec)} (recupero)` : g.data ? formatta(g.data) : '—'),
          h('td', h('span.voti-obiettivi', regs.map((r, i) => {
            const so = sottoObiettivo(stato, cl.livello, g.codici[i]);
            const v = votoRegistrazione(r);
            return h(`span.obiettivo.${classeNucleo(so)}`, h('i.segno-nucleo', { 'aria-hidden': 'true' }), `${g.codici[i]} `,
              v != null ? h('b', { 'data-l': Math.round(v) }, `${fmt(v)} ${giudizioDi(v)}`)
                : r && daRecuperare(r) ? h('b.avviso-testo', `${r.stato} da recuperare`)
                  : h('span.tenue', r?.stato ?? '—'));
          })), st === 'INF' ? h('div.tenue', `Infortunio: ${descriviInfortunio(regs.find((r) => r?.infortunio)?.infortunio)}`) : null),
          h('td', h('a.bottone', { href: `#/gestionale/registro?classe=${a.classe}&g=${g.id}`, onclick: () => chiudi() }, 'Correggi')));
      }))) : h('p.tenue', 'Nessuna prova ancora.'));
}

function sezionePresenze(stato, a) {
  const voci = presenzeAlunno(stato, a.id);
  const n = { A: 0, R: 0, U: 0 };
  for (const p of voci) n[p.stato] += 1;
  return h('section', { 'aria-label': 'Presenze' },
    h('h3', 'Presenze'),
    h('p', `Assenze ${n.A} · ritardi ${n.R} · uscite anticipate ${n.U}`),
    voci.length ? h('ul.storico-presenze', voci.map((p) => h('li',
      h('span', formatta(p.data, true)), h(`b.presenza-${p.stato}`, STATI_PRESENZA[p.stato]),
      p.ora ? h('span', p.stato === 'R' ? `entrato alle ${p.ora}` : `uscito alle ${p.ora}`) : null))) : h('p.tenue', 'Sempre presente alle lezioni con appello.'));
}

function sezioneInfortuni(stato, a) {
  const inf = new Map();
  for (const r of stato.registrazioni.filter((x) => x.alunnoId === a.id && x.stato === 'INF')) inf.set(r.giornataId, r);
  if (!inf.size) return null;
  return h('section', { 'aria-label': 'Infortuni' },
    h('h3', 'Infortuni'),
    h('ul', [...inf.values()].map((r) => h('li', `${r.giornataId}: ${descriviInfortunio(r.infortunio)}${r.recuperataIl ? ` · recuperata il ${formatta(r.recuperataIl)}` : ''}`))));
}
