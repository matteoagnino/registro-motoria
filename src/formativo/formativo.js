// Materiale formativo e didattico: documenti (PDF, immagini, testi) salvati solo su questo dispositivo, con titolo,
// tag, note e il testo estratto dai PDF per cercarci dentro. Le schede ricavate da un documento lo citano
// (`documentoId`). Nessuna rete: la libreria dei PDF è nel pacchetto dell'app e si carica solo quando serve.
export const CONTENITORE = '__formativo__';
export const MAX_MB = 60;
export const TIPI = /^(application\/pdf|image\/|text\/plain)/;
const MAX_PAGINE = 300;

/** Testo di un PDF (o di un file di testo); per le immagini nessun testo. */
export async function estraiTesto(file) {
  if (file.type === 'text/plain') return (await file.text()).slice(0, 2_000_000);
  if (file.type !== 'application/pdf') return '';
  const pdfjs = await import('pdfjs-dist');
  const { default: worker } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, disableFontFace: true, useSystemFonts: false }).promise;
  const pagine = [];
  for (let i = 1; i <= Math.min(doc.numPages, MAX_PAGINE); i++) {
    const p = await doc.getPage(i);
    const t = await p.getTextContent();
    pagine.push(t.items.map((x) => x.str).join(' '));
  }
  await doc.destroy();
  return pagine.join('\n\n');
}

const norm = (x) => String(x ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Cerca nei documenti (titolo, tag, note, testo): tutte le parole devono esserci. */
export function cercaDocumenti(documenti, testo) {
  const parole = norm(testo).split(/\s+/).filter(Boolean);
  if (!parole.length) return documenti;
  return documenti.filter((d) => {
    const t = norm([d.titolo, d.nome, ...(d.tag ?? []), d.note, d.testo].join(' '));
    return parole.every((p) => t.includes(p));
  });
}

/** Brano del testo attorno alla prima parola cercata, per mostrare dove compare. */
export function brano(testo, cerca, larghezza = 120) {
  const p = norm(cerca).split(/\s+/).filter(Boolean)[0];
  if (!p || !testo) return '';
  const i = norm(testo).indexOf(p);
  if (i < 0) return '';
  const da = Math.max(0, i - larghezza / 2);
  return `${da > 0 ? '…' : ''}${testo.slice(da, da + larghezza).replace(/\s+/g, ' ').trim()}…`;
}

// ---------- Schede importate da file (preparate da Claude con la skill «schede-attivita») ----------

export const FORMATO_SCHEDE = 'registro-motoria-attivita';

/** Legge un file di schede: { formato, versione, attivita: [...] }. */
export function leggiFileSchede(testo) {
  let f;
  try { f = JSON.parse(testo); } catch { throw new Error('Il file non è leggibile.'); }
  if (f?.formato !== FORMATO_SCHEDE || !Array.isArray(f.attivita)) throw new Error('Questo non è un file di schede di Registro Motoria.');
  return f.attivita;
}
