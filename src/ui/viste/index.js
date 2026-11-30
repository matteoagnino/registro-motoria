import { vistaOggi } from './oggi.js';
import { vistaSettimana } from './settimana.js';
import { vistaCalendario } from './calendario.js';
import { vistaAgenda } from './agenda.js';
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

export const viste = {
  oggi: vistaOggi,
  settimana: vistaSettimana,
  agenda: vistaAgenda,
  calendario: vistaCalendario,
  classi: vistaClassi,
  registro: vistaRegistro,
  riepilogo: vistaRiepilogo,
  verifica: (ctx, r) => vistaArgo(ctx, { ...r, params: { modo: 'tutte', ...r.params } }),
  argo: vistaArgo,
  rubriche: vistaRubriche,
  giochi: vistaGiochi,
  attivita: vistaAttivita,
  scambio: vistaScambio,
  impostazioni: vistaImpostazioni,
  guida: vistaGuida,
  prove: vistaProve
};
