import { vistaOggi } from './oggi.js';
import { vistaCalendario } from './calendario.js';
import { vistaClassi } from './classi.js';
import { vistaRegistro } from './registro.js';
import { vistaRiepilogo } from './riepilogo.js';
import { vistaRubriche } from './rubriche.js';
import { vistaGiochi } from './giochi.js';
import { vistaAttivita } from './attivita.js';
import { vistaScambio } from './scambio.js';
import { vistaImpostazioni } from './impostazioni.js';
import { vistaGuida } from './guida.js';
import { vistaProve } from './prove.js';
import { vistaArgo } from './argo.js';
import { vistaMateriale } from './materiale.js';
import { vistaLezioni } from './lezioni.js';
import { vistaFormativo } from './formativo.js';
import { vistaNote } from './note.js';
import { vistaImpegni } from './impegni.js';
import { vistaClaude } from './claude.js';

export const viste = {
  oggi: vistaOggi,
  settimana: (ctx, r) => vistaCalendario(ctx, { ...r, params: { vista: 'settimana', ...r.params } }),
  agenda: (ctx, r) => vistaCalendario(ctx, { ...r, params: { vista: 'settimana', ...r.params } }),
  calendario: vistaCalendario,
  classi: vistaClassi,
  registro: vistaRegistro,
  riepilogo: vistaRiepilogo,
  verifica: (ctx, r) => vistaArgo(ctx, { ...r, params: { modo: 'tutte', ...r.params } }),
  argo: vistaArgo,
  materiale: vistaMateriale,
  lezioni: vistaLezioni,
  formativo: vistaFormativo,
  note: vistaNote,
  impegni: vistaImpegni,
  claude: vistaClaude,
  classe: vistaRegistro,
  rubriche: vistaRubriche,
  giochi: vistaGiochi,
  attivita: vistaAttivita,
  scambio: vistaScambio,
  impostazioni: vistaImpostazioni,
  guida: vistaGuida,
  prove: vistaProve
};
