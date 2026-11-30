// Aspetto scelto su questo dispositivo: tema (automatico, chiaro, scuro) e sfondo («Cielo» o «Parquet»).
// È una preferenza di chi guarda, non un dato del registro: sta nel browser e non entra nell'archivio.
const CHIAVE_TEMA = 'rm-tema';
const CHIAVE_SFONDO = 'rm-sfondo';
export const TEMI = [['auto', 'Come il sistema'], ['light', 'Chiaro'], ['dark', 'Scuro']];
export const SFONDI = [['cielo', 'Cielo'], ['parquet', 'Parquet']];

function leggi(chiave, predefinito) {
  try { return localStorage.getItem(chiave) || predefinito; } catch { return predefinito; }
}

export const temaScelto = () => leggi(CHIAVE_TEMA, 'auto');
export const sfondoScelto = () => leggi(CHIAVE_SFONDO, 'cielo');

export function applicaAspetto(radice = document.documentElement) {
  const tema = temaScelto();
  if (tema === 'auto') delete radice.dataset.theme; else radice.dataset.theme = tema;
  radice.dataset.sfondo = sfondoScelto();
}

export function scegliAspetto({ tema, sfondo }) {
  try {
    if (tema) localStorage.setItem(CHIAVE_TEMA, tema);
    if (sfondo) localStorage.setItem(CHIAVE_SFONDO, sfondo);
  } catch { /* storage non disponibile: vale fino al ricaricamento */ }
  applicaAspetto();
}
