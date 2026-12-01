// Progettazione con Claude: collegamento al Progetto su claude.ai (eccezione autorizzata da Matteo il 2026-12-01:
// è solo un link che apre una nuova scheda, l'app non invia nessun dato), istruzioni del Progetto da copiare,
// import dei file preparati da Claude.
import { h, avviso, conferma, prova, campo } from '../dom.js';
import { scegliFile } from '../../dati/archivio.js';
import { leggiFileClaude, applicaFileClaude, descriviFileClaude } from '../../formativo/daClaude.js';
import { intestazione } from './comuni.js';
import istruzioni from '../../../docs/progetto-claude.md?raw';

const INIZIO_LINK = 'https://claude.ai/';
export const linkValido = (x) => typeof x === 'string' && x.startsWith(INIZIO_LINK) && !/\s/.test(x);

export function vistaClaude(ctx) {
  const stato = ctx.store.get();
  const link = stato.impostazioni.linkProgettoClaude ?? '';
  const campoLink = h('input', { type: 'url', value: link, size: 50, placeholder: `${INIZIO_LINK}project/…`, 'aria-label': 'Indirizzo del Progetto su claude.ai' });
  const testo = h('textarea.istruzioni-claude', { rows: 14, readOnly: true, value: istruzioni, 'aria-label': 'Istruzioni del Progetto' });
  return h('div.vista-claude',
    intestazione({ titolo: 'Progettazione con Claude' }),
    h('section.scheda', { 'aria-label': 'Apri il Progetto' },
      h('h2', 'Il tuo Progetto su claude.ai'),
      linkValido(link)
        ? h('a.bottone.primario.grande', { href: link, target: '_blank', rel: 'noopener noreferrer' }, 'Apri il Progetto su claude.ai')
        : h('p.tenue', 'Crea su claude.ai un Progetto «Registro Motoria · progettazione», incolla le istruzioni qui sotto e scrivi qui il suo indirizzo.'),
      h('p.tenue', 'Il collegamento apre claude.ai in una nuova scheda: il gestionale non manda nessun dato. Nel Progetto carica il materiale formativo, mai dati degli alunni.'),
      h('div.riga', campo('Indirizzo del Progetto', campoLink), h('button', {
        type: 'button',
        onclick: () => {
          const v = campoLink.value.trim();
          if (v && !linkValido(v)) return avviso(`L'indirizzo deve cominciare con ${INIZIO_LINK}`, 'errore');
          prova(() => ctx.store.aggiorna((s) => ({ ...s, impostazioni: { ...s.impostazioni, linkProgettoClaude: v } })), 'Indirizzo salvato');
        }
      }, 'Salva l\'indirizzo'))),
    h('section.scheda', { 'aria-label': 'Istruzioni del Progetto' },
      h('h2', 'Istruzioni del Progetto'),
      h('p.tenue', 'Copiale nelle istruzioni del Progetto: dicono a Claude come lavorare e in che formato consegnare schede, lezioni e impegni.'),
      testo,
      h('button', {
        type: 'button',
        onclick: async () => { try { await navigator.clipboard.writeText(istruzioni); avviso('Istruzioni copiate'); } catch { testo.select(); avviso('Seleziona il testo e copia con Cmd+C', 'errore'); } }
      }, 'Copia le istruzioni')),
    h('section.scheda', { 'aria-label': 'File da Claude' },
      h('h2', 'File da Claude'),
      h('p', 'Se la cartella archivio è sul tuo Drive, i file che Claude salva in «da-claude» (dentro la cartella archivio) arrivano da soli: il gestionale li controlla ogni minuto e fa un backup prima di importarli. Altrimenti importali da qui.'),
      h('button.primario', { type: 'button', onclick: () => importaDaClaude(ctx) }, 'Importa da Claude…')));
}

export async function importaDaClaude(ctx) {
  const f = await scegliFile('.json,application/json');
  if (!f) return;
  let contenuto;
  try { contenuto = leggiFileClaude(f.testo); } catch (e) { return avviso(e.message, 'errore'); }
  if (!(await conferma(`Importare «${f.nome}»?`, `Contiene ${descriviFileClaude(contenuto)}. Prima viene fatto un backup.`, 'Importa', false))) return;
  await ctx.persistenza.aggiungiBackup(ctx.store.get(), `prima di importare ${f.nome} (da Claude)`);
  prova(() => ctx.store.aggiorna((s) => applicaFileClaude(s, contenuto)), `Importato: ${descriviFileClaude(contenuto)}`);
}
