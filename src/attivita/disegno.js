// Disegno «blueprint» di un'attività: dai dati (misure in metri) a un SVG quotato, sempre uguale.

const PX_PER_METRO = 40;
const MARGINE = 46;
const LARGHEZZA_MINIMA = 800;
const ALTEZZA_CARTIGLIO = 92;
const INCHIOSTRO = '#e8f1ff';
const TENUE = '#8fb4e8';
const GRIGLIA = '#2f62ac';
const SFONDO = '#123f85';
const SELEZIONE = '#ffd166';

/** Catalogo degli elementi: forma «punto» (x, y) o «segmento» (x, y → x2, y2) e valori di partenza. */
export const TIPI_ELEMENTO = {
  cono: { nome: 'Cono', forma: 'punto' },
  cinesino: { nome: 'Cinesino', forma: 'punto' },
  cerchio: { nome: 'Cerchio', forma: 'punto', base: { d: 0.7 } },
  ostacolo: { nome: 'Ostacolo', forma: 'punto', base: { l: 1, rot: 90 } },
  bacchetta: { nome: 'Bacchetta', forma: 'punto', base: { l: 1, rot: 90 } },
  tappeto: { nome: 'Tappeto', forma: 'punto', base: { l: 2, a: 1 } },
  box: { nome: 'Box / cubone', forma: 'punto', base: { l: 0.9, a: 0.9 } },
  palla: { nome: 'Palla', forma: 'punto' },
  pallina: { nome: 'Pallina', forma: 'punto' },
  funicella: { nome: 'Funicella', forma: 'punto' },
  persona: { nome: 'Alunno', forma: 'punto' },
  stazione: { nome: 'Stazione', forma: 'punto', base: { n: 1 } },
  testo: { nome: 'Testo', forma: 'punto', base: { testo: 'Nota' } },
  linea: { nome: 'Linea', forma: 'segmento' },
  rete: { nome: 'Rete', forma: 'segmento' },
  freccia: { nome: 'Direzione', forma: 'segmento' },
  quota: { nome: 'Misura', forma: 'segmento' }
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const n2 = (v) => Math.round(v * 100) / 100;
const num = (v, def = 0) => (Number.isFinite(Number(v)) ? Number(v) : def);

/** Misura mostrata: «1,50 m». */
export function misura(metri) {
  return `${metri.toFixed(2).replace('.', ',')} m`;
}

/** Geometria della tavola: serve al disegno e all'editor per passare da pixel a metri. */
export function geometria(d) {
  const campoL = num(d.larghezza, 1) * PX_PER_METRO;
  const campoA = num(d.altezza, 1) * PX_PER_METRO;
  const W = Math.max(LARGHEZZA_MINIMA, campoL + MARGINE * 2);
  return { S: PX_PER_METRO, ox: (W - campoL) / 2, oy: MARGINE, W, H: campoA + MARGINE * 2 + ALTEZZA_CARTIGLIO, campoL, campoA };
}

function testo(x, y, t, { size = 11, ancora = 'middle', colore = INCHIOSTRO, peso = 400, ruota = null } = {}) {
  const r = ruota == null ? '' : ` transform="rotate(${ruota} ${n2(x)} ${n2(y)})"`;
  return `<text x="${n2(x)}" y="${n2(y)}" font-size="${size}" font-weight="${peso}" text-anchor="${ancora}" fill="${colore}"${r}>${esc(t)}</text>`;
}

function punta(x, y, angolo, colore, dim = 8) {
  const a = (angolo * 180) / Math.PI;
  return `<path d="M0 0 L${-dim} ${-dim * 0.45} L${-dim} ${dim * 0.45} Z" fill="${colore}" transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(a)})"/>`;
}

function quota(x1, y1, x2, y2, etichetta, c) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const [px, py] = [-Math.sin(ang) * 5, Math.cos(ang) * 5];
  const orizzontale = Math.abs(Math.cos(ang)) > 0.5;
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
  const gradi = orizzontale ? 0 : -90;
  const label = orizzontale ? testo(mx, my - 5, etichetta, { size: 10, colore: c }) : testo(mx - 5, my, etichetta, { size: 10, colore: c, ruota: gradi });
  return `<line x1="${n2(x1)}" y1="${n2(y1)}" x2="${n2(x2)}" y2="${n2(y2)}" stroke="${c}" stroke-width="1"/>`
    + `<line x1="${n2(x1 - px)}" y1="${n2(y1 - py)}" x2="${n2(x1 + px)}" y2="${n2(y1 + py)}" stroke="${c}"/>`
    + `<line x1="${n2(x2 - px)}" y1="${n2(y2 - py)}" x2="${n2(x2 + px)}" y2="${n2(y2 + py)}" stroke="${c}"/>`
    + punta(x1, y1, ang + Math.PI, c, 6) + punta(x2, y2, ang, c, 6) + label;
}

const DISEGNI_PUNTO = {
  cono: (el, c, S) => {
    const m = el.grande ? 0.24 : 0.16;
    const r = m * S;
    return `<path d="M0 ${-r} L${r} ${r} L${-r} ${r} Z" fill="none" stroke="${c}" stroke-width="1.6"/>`;
  },
  cinesino: (el, c) => `<circle r="7" fill="none" stroke="${c}" stroke-width="1.5"/><circle r="2.5" fill="${c}"/>`,
  cerchio: (el, c, S) => `<circle r="${n2((num(el.d, 0.7) * S) / 2)}" fill="none" stroke="${c}" stroke-width="1.8"/>`,
  palla: (el, c) => `<circle r="5.5" fill="${c}"/>`,
  pallina: (el, c) => `<circle r="3.5" fill="${c}"/>`,
  persona: (el, c) => `<circle r="7" fill="${SFONDO}" stroke="${c}" stroke-width="1.5"/><circle r="2" fill="${c}"/>`,
  stazione: (el, c) => `<circle r="10" fill="${c}"/><text y="3.8" font-size="11" font-weight="700" text-anchor="middle" fill="${SFONDO}">${esc(el.n ?? '')}</text>`,
  funicella: (el, c) => `<path d="M-14 0 C-8 -14 -2 14 4 0 S 12 -10 14 0" fill="none" stroke="${c}" stroke-width="1.8"/>`,
  testo: (el, c) => testo(0, 4, el.testo ?? '', { colore: c }),
  tappeto: (el, c, S) => rettangolo(el, c, S, true),
  box: (el, c, S) => rettangolo(el, c, S, false),
  ostacolo: (el, c, S) => barra(el, c, S, el.alto ? 2 : 1),
  bacchetta: (el, c, S) => {
    const l = (num(el.l, 1) * S) / 2;
    return `<line x1="${-l}" x2="${l}" y1="0" y2="0" stroke="${c}" stroke-width="3"/>`;
  }
};

function rettangolo(el, c, S, tratteggiato) {
  const [l, a] = [num(el.l, 1) * S, num(el.a, 1) * S];
  const x = `<rect x="${-l / 2}" y="${-a / 2}" width="${l}" height="${a}" fill="none" stroke="${c}" stroke-width="1.8"/>`;
  return tratteggiato
    ? `${x}<rect x="${-l / 2 + 4}" y="${-a / 2 + 4}" width="${l - 8}" height="${a - 8}" fill="none" stroke="${c}" stroke-width=".6"/>`
    : `${x}<path d="M${-l / 2} ${-a / 2} L${l / 2} ${a / 2} M${l / 2} ${-a / 2} L${-l / 2} ${a / 2}" stroke="${c}" stroke-width=".8"/>`;
}

function barra(el, c, S, linee) {
  const l = (num(el.l, 1) * S) / 2;
  const fine = `<line x1="${-l}" x2="${-l}" y1="-5" y2="5" stroke="${c}" stroke-width="1.6"/><line x1="${l}" x2="${l}" y1="-5" y2="5" stroke="${c}" stroke-width="1.6"/>`;
  return linee === 2
    ? `<line x1="${-l}" x2="${l}" y1="-3" y2="-3" stroke="${c}" stroke-width="2"/><line x1="${-l}" x2="${l}" y1="3" y2="3" stroke="${c}" stroke-width="2"/>${fine}`
    : `<line x1="${-l}" x2="${l}" y1="0" y2="0" stroke="${c}" stroke-width="2.6"/>${fine}`;
}

const SPESSORE_CLIC = 14;

function elementoSegmento(el, toX, toY, c) {
  const [x1, y1, x2, y2] = [toX(el.x), toY(el.y), toX(el.x2), toY(el.y2)];
  const tocco = `<line x1="${n2(x1)}" y1="${n2(y1)}" x2="${n2(x2)}" y2="${n2(y2)}" stroke="transparent" stroke-width="${SPESSORE_CLIC}"/>`;
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
  if (el.tipo === 'quota') {
    const lung = Math.hypot(el.x2 - el.x, el.y2 - el.y);
    return tocco + quota(x1, y1, x2, y2, el.testo || misura(lung), c);
  }
  if (el.tipo === 'freccia') {
    const curva = num(el.curva) * PX_PER_METRO;
    const lung = Math.hypot(x2 - x1, y2 - y1) || 1;
    const [cx, cy] = [mx + ((y2 - y1) / lung) * curva, my - ((x2 - x1) / lung) * curva];
    const ang = Math.atan2(y2 - cy, x2 - cx);
    return `<path d="M${n2(x1)} ${n2(y1)} Q${n2(cx)} ${n2(cy)} ${n2(x2)} ${n2(y2)}" fill="none" stroke="transparent" stroke-width="${SPESSORE_CLIC}"/>`
      + `<path d="M${n2(x1)} ${n2(y1)} Q${n2(cx)} ${n2(cy)} ${n2(x2)} ${n2(y2)}" fill="none" stroke="${c}" stroke-width="1.3" stroke-dasharray="7 4"/>`
      + punta(x2, y2, ang, c)
      + (el.etichetta ? testo((mx + cx) / 2, (my + cy) / 2 - 5, el.etichetta, { size: 10, colore: c }) : '');
  }
  const stile = el.tipo === 'rete' ? 'stroke-width="3" stroke-dasharray="2 4"' : `stroke-width="${el.tratteggio ? 1 : 2.4}"${el.tratteggio ? ' stroke-dasharray="10 6"' : ''}`;
  const colore = el.tratteggio ? TENUE : c;
  return tocco + `<line x1="${n2(x1)}" y1="${n2(y1)}" x2="${n2(x2)}" y2="${n2(y2)}" stroke="${colore}" ${stile}/>`
    + (el.etichetta ? testo(mx, Math.min(y1, y2) - 6, el.etichetta, { size: 10, colore: c }) : '');
}

function elementoPunto(el, toX, toY, c) {
  const fn = DISEGNI_PUNTO[el.tipo];
  if (!fn) return '';
  const [x, y] = [toX(el.x), toY(el.y)];
  const rot = num(el.rot);
  const corpo = `<g transform="translate(${n2(x)} ${n2(y)})${rot ? ` rotate(${rot})` : ''}">${fn(el, c, PX_PER_METRO)}</g>`;
  // Il dettaglio fa da bersaglio del clic anche sugli elementi fatti solo di contorno.
  const tocco = `<circle cx="${n2(x)}" cy="${n2(y)}" r="${SPESSORE_CLIC}" fill="transparent"/>`;
  const sotto = (['ostacolo', 'bacchetta'].includes(el.tipo) ? (num(el.l, 1) * PX_PER_METRO) / 2 : num(el.a, 0.4) * PX_PER_METRO / 2) + 12;
  return tocco + corpo + (el.etichetta ? testo(x, y + sotto, el.etichetta, { size: 10, colore: c }) : '');
}

function elemento(el, i, toX, toY, selezionato) {
  const def = TIPI_ELEMENTO[el.tipo];
  if (!def) return '';
  const c = selezionato ? SELEZIONE : INCHIOSTRO;
  const corpo = def.forma === 'segmento' ? elementoSegmento(el, toX, toY, c) : elementoPunto(el, toX, toY, c);
  return `<g data-i="${i}" data-tipo="${esc(el.tipo)}">${corpo}</g>`;
}

function griglia({ S, ox, oy, campoL, campoA }, d) {
  const linee = [];
  for (let m = 1; m < num(d.larghezza); m++) linee.push(`M${ox + m * S} ${oy} V${oy + campoA}`);
  for (let m = 1; m < num(d.altezza); m++) linee.push(`M${ox} ${oy + m * S} H${ox + campoL}`);
  return `<path d="${linee.join(' ')}" stroke="${GRIGLIA}" stroke-width=".7"/>`;
}

function legenda(d, geo, y) {
  const usati = [...new Set((d.elementi ?? []).map((e) => e.tipo))].filter((t) => TIPI_ELEMENTO[t] && !['testo', 'quota', 'stazione'].includes(t));
  const PASSO = 104;
  const inizio = geo.W - 20 - Math.ceil(usati.length / 3) * PASSO;
  return usati.map((t, i) => {
    const [x, r] = [inizio + Math.floor(i / 3) * PASSO, y + 16 + (i % 3) * 22];
    const base = { tipo: t, x: 0, y: 0, x2: 22, y2: 0, ...TIPI_ELEMENTO[t].base, l: 0.5, a: 0.35, d: 0.4, rot: 0 };
    const fig = TIPI_ELEMENTO[t].forma === 'segmento'
      ? elementoSegmento({ ...base, x: 0, y: 0, x2: 0.55, y2: 0 }, (m) => m * PX_PER_METRO, (m) => m * PX_PER_METRO, INCHIOSTRO)
      : `<g transform="translate(11 0)">${DISEGNI_PUNTO[t](base, INCHIOSTRO, PX_PER_METRO)}</g>`;
    return `<g transform="translate(${x} ${r})">${fig}${testo(30, 4, TIPI_ELEMENTO[t].nome, { size: 10, ancora: 'start' })}</g>`;
  }).join('');
}

function cartiglio(d, geo, { titolo, sottotitolo }) {
  const y = geo.oy + geo.campoA + MARGINE - 8;
  const larg = geo.W - 20;
  const dim = `${String(num(d.larghezza)).replace('.', ',')} × ${String(num(d.altezza)).replace('.', ',')} m · griglia 1 m`;
  return `<rect x="10" y="${y}" width="${larg}" height="${ALTEZZA_CARTIGLIO - 6}" fill="none" stroke="${INCHIOSTRO}"/>`
    + testo(22, y + 28, String(titolo ?? '').toUpperCase(), { size: 17, ancora: 'start', peso: 700 })
    + testo(22, y + 48, sottotitolo ?? '', { size: 11, ancora: 'start', colore: TENUE })
    + testo(22, y + 68, dim, { size: 11, ancora: 'start' })
    + legenda(d, geo, y);
}

/** SVG completo della tavola. I dati arrivano da file: ogni testo è sottoposto a escape. */
export function svgDisegno(d, { titolo = '', sottotitolo = '', selezionato = null } = {}) {
  const geo = geometria(d);
  const { S, ox, oy, W, H, campoL, campoA } = geo;
  const toX = (m) => ox + num(m) * S;
  const toY = (m) => oy + num(m) * S;
  const elementi = (d.elementi ?? []).map((el, i) => elemento(el, i, toX, toY, i === selezionato)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`Disegno: ${titolo}`)}" font-family="ui-monospace, Menlo, monospace" class="blueprint">`
    + `<rect width="${W}" height="${H}" fill="${SFONDO}"/>`
    + griglia(geo, d)
    + `<rect x="${ox}" y="${oy}" width="${campoL}" height="${campoA}" fill="none" stroke="${INCHIOSTRO}" stroke-width="2" data-campo="1"/>`
    + quota(ox, oy - 18, ox + campoL, oy - 18, misura(num(d.larghezza)), TENUE)
    + quota(ox - 18, oy, ox - 18, oy + campoA, misura(num(d.altezza)), TENUE)
    + elementi
    + cartiglio(d, geo, { titolo, sottotitolo })
    + '</svg>';
}

/** Nuovo elemento del catalogo in un punto del campo (i segmenti partono lunghi 1 m). */
export function nuovoElemento(tipo, x, y) {
  const def = TIPI_ELEMENTO[tipo];
  if (!def) throw new Error(`Elemento sconosciuto: ${tipo}`);
  return { tipo, x, y, ...def.base, ...(def.forma === 'segmento' ? { x2: x + 1, y2: y } : {}) };
}
