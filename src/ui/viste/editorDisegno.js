// Editor del disegno: si lavora su una copia, che va nello store solo con «Salva».
import { h, modale, campo as campoForm } from '../dom.js';
import { svgDisegno, geometria, nuovoElemento, TIPI_ELEMENTO } from '../../attivita/disegno.js';

const PASSO_M = 0.25;
const aggancia = (v) => Math.round(v / PASSO_M) * PASSO_M;
const CAMPI_NUMERO = { x: 'X (m)', y: 'Y (m)', x2: 'X fine (m)', y2: 'Y fine (m)', l: 'Lunghezza (m)', a: 'Larghezza (m)', d: 'Diametro (m)', rot: 'Rotazione (°)', n: 'Numero', curva: 'Curva (m)' };

function metriDa(svg, d, e) {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const { S, ox, oy } = geometria(d);
  return { x: (p.x - ox) / S, y: (p.y - oy) / S };
}

/** Sposta l'elemento di (dx, dy) in metri, punta del segmento compresa, senza mutare l'originale. */
function spostato(el, x, y) {
  const [dx, dy] = [x - el.x, y - el.y];
  return { ...el, x, y, ...(el.x2 != null ? { x2: el.x2 + dx, y2: el.y2 + dy } : {}) };
}

export function apriEditorDisegno(att, salva) {
  let d = structuredClone(att.disegno);
  let sel = null;
  let strumento = null;
  let trascina = null;
  const storia = [];

  const tela = h('div.editor-tela', { 'aria-label': 'Area del disegno' });
  const proprieta = h('div.editor-proprieta');
  const strumenti = h('div.editor-strumenti', { role: 'toolbar', 'aria-label': 'Elementi' });

  const ricorda = () => { storia.push(d); };
  const modificaSel = (patch) => {
    ricorda();
    d = { ...d, elementi: d.elementi.map((el, i) => (i === sel ? { ...el, ...patch } : el)) };
    disegna();
  };
  const togliSel = () => {
    ricorda();
    d = { ...d, elementi: d.elementi.filter((_, i) => i !== sel) };
    sel = null;
    disegna();
    aggiornaProprieta();
  };
  const duplicaSel = () => {
    ricorda();
    const el = d.elementi[sel];
    d = { ...d, elementi: [...d.elementi, spostato(el, el.x + 0.5, el.y + 0.5)] };
    sel = d.elementi.length - 1;
    disegna();
    aggiornaProprieta();
  };

  function disegna() {
    tela.innerHTML = svgDisegno(d, { titolo: att.nome, selezionato: sel });
    tela.classList.toggle('sposta', !strumento);
  }

  function aggiornaStrumenti() {
    const bottone = (id, nome) => h(`button${strumento === id ? '.primario' : ''}`, {
      type: 'button', 'aria-pressed': String(strumento === id), onclick: () => { strumento = id; aggiornaStrumenti(); disegna(); }
    }, nome);
    strumenti.replaceChildren(bottone(null, 'Seleziona e sposta'), ...Object.entries(TIPI_ELEMENTO).map(([id, t]) => bottone(id, t.nome)));
  }

  function aggiornaProprieta() {
    const el = d.elementi[sel];
    if (!el) {
      proprieta.replaceChildren(h('p.tenue', strumento ? 'Tocca il campo per posare l\'elemento. Per linee, direzioni e misure trascina dall\'inizio alla fine.' : 'Tocca un elemento per modificarlo o trascinalo per spostarlo.'));
      return;
    }
    const numeri = Object.keys(CAMPI_NUMERO).filter((k) => k in el || (TIPI_ELEMENTO[el.tipo].base && k in TIPI_ELEMENTO[el.tipo].base) || (k === 'curva' && el.tipo === 'freccia'));
    proprieta.replaceChildren(
      h('h3', TIPI_ELEMENTO[el.tipo].nome),
      ...numeri.map((k) => campoForm(CAMPI_NUMERO[k], h('input', {
        type: 'number', step: k === 'rot' ? 15 : k === 'n' ? 1 : PASSO_M, value: el[k] ?? 0,
        onchange: (e) => { const v = Number(e.target.value); if (Number.isFinite(v)) modificaSel({ [k]: v }); }
      }))),
      el.tipo === 'testo'
        ? campoForm('Testo', h('input', { value: el.testo ?? '', onchange: (e) => modificaSel({ testo: e.target.value }) }))
        : el.tipo === 'quota'
          ? campoForm('Testo al posto della misura', h('input', { value: el.testo ?? '', onchange: (e) => modificaSel({ testo: e.target.value }) }))
          : campoForm('Etichetta', h('input', { value: el.etichetta ?? '', onchange: (e) => modificaSel({ etichetta: e.target.value }) })),
      h('div.riga',
        h('button', { type: 'button', onclick: duplicaSel }, 'Duplica'),
        h('button.pericolo', { type: 'button', onclick: togliSel }, 'Togli')));
  }

  tela.addEventListener('pointerdown', (e) => {
    const svg = tela.querySelector('svg');
    if (!svg) return;
    const m = metriDa(svg, d, e);
    const [x, y] = [aggancia(m.x), aggancia(m.y)];
    tela.setPointerCapture(e.pointerId);
    if (strumento) {
      ricorda();
      d = { ...d, elementi: [...d.elementi, nuovoElemento(strumento, x, y)] };
      sel = d.elementi.length - 1;
      trascina = TIPI_ELEMENTO[strumento].forma === 'segmento' ? { punta: true } : null;
      disegna();
      aggiornaProprieta();
      return;
    }
    const gruppo = e.target.closest?.('[data-i]');
    sel = gruppo ? Number(gruppo.dataset.i) : null;
    if (gruppo) {
      ricorda();
      const el = d.elementi[sel];
      trascina = { dx: el.x - m.x, dy: el.y - m.y };
    }
    disegna();
    aggiornaProprieta();
  });
  tela.addEventListener('pointermove', (e) => {
    if (!trascina || sel == null) return;
    const m = metriDa(tela.querySelector('svg'), d, e);
    const el = d.elementi[sel];
    const nuovo = trascina.punta
      ? { ...el, x2: aggancia(m.x), y2: aggancia(m.y) }
      : spostato(el, aggancia(m.x + trascina.dx), aggancia(m.y + trascina.dy));
    d = { ...d, elementi: d.elementi.map((x, i) => (i === sel ? nuovo : x)) };
    disegna();
  });
  const fine = () => {
    if (!trascina) return;
    trascina = null;
    aggiornaProprieta();
  };
  tela.addEventListener('pointerup', fine);
  tela.addEventListener('pointercancel', fine);

  disegna();
  aggiornaStrumenti();
  aggiornaProprieta();
  modale(`Disegno · ${att.nome}`, h('div',
    strumenti,
    h('div.editor-disegno', tela, h('div',
      proprieta,
      h('button', {
        type: 'button',
        onclick: () => { if (storia.length) { d = storia.pop(); sel = null; disegna(); aggiornaProprieta(); } }
      }, 'Annulla l\'ultima modifica')))), {
    largo: true,
    azioni: [{ testo: 'Salva il disegno', primario: true, azione: () => salva(d) }]
  });
}
