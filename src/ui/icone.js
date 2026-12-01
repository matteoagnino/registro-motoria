// Icone a tratto (SVG inline, nessuna risorsa esterna).
const NS = 'http://www.w3.org/2000/svg';

const PERCORSI = {
  oggi: 'M4 11 12 4.5l8 6.5M6 9.5V20h12V9.5M10 20v-5h4v5',
  settimana: 'M6.5 5h11a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3.5 10h17M8 3v4M16 3v4M8.5 14.5h.01',
  prove: 'M9 4h6v3H9zM7 5.5H5.5v15h13v-15H17M8.5 12l2 2 4-4.5M8.5 17h7',
  agenda: 'M6.5 4h11a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 9.5l1.6 1.6L14 7.7M9 15h6',
  calendario: 'M6.5 5h11a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3.5 10h17M8 3v4M16 3v4M8 14h8M8 17h5',
  classi: 'M9 11.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 19c.8-3.4 3-5 5.5-5s4.7 1.6 5.5 5M17 11.9a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zM15.5 14.2c2.4 0 4.3 1.4 5 4.8',
  registro: 'M8 3.5h8a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3zM9 8.5h6M9 12h6M9 15.5h3.5',
  riepilogo: 'M5 20v-8M10 20V5.5M15 20v-6M20 20V9',
  argo: 'M5 4.5h14v15H5zM8 9h3M8 13h3M8 17h3M14 9l1.2 1.2L17.5 8M14 13l1.2 1.2 2.3-2.2',
  verifica: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM8.3 12.2l2.5 2.5 5-5.2',
  rubriche: 'M6 4h8.5L18 7.5V20H6zM14 4v4h4M9 12h6M9 15.5h6',
  giochi: 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9.2 13.3 8 20.5l4-2.3 4 2.3-1.2-7.2',
  attivita: 'M4 5h16v14H4zM4 9h16M9 9v10M13 13h4M13 16h2',
  scambio: 'M7 9.5 12 4.5l5 5M12 4.5v11M5 19.5h14',
  impostazioni: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8',
  guida: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM9.6 9.4a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2 1-1.2 1.9M12 16.6h.01',
  campo: 'M7.5 3h9a2.5 2.5 0 0 1 2.5 2.5v13a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18.5v-13A2.5 2.5 0 0 1 7.5 3zM11 18h2',
  sidebar: 'M6.5 5h11a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM9.5 5v14',
  comprimi: 'M14.5 5.5 8 12l6.5 6.5',
  espandi: 'M9.5 5.5 16 12l-6.5 6.5',
  indietro: 'M14.5 5.5 8 12l6.5 6.5',
  stampa: 'M7 9V4h10v5M7 17H5.5a1.5 1.5 0 0 1-1.5-1.5V11a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4.5a1.5 1.5 0 0 1-1.5 1.5H17M7 14h10v6H7z',
  esporta: 'M12 3.5v11M8 7.5l4-4 4 4M7 11H5.5v9h13v-9H17',
  cerca: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.3 15.3 20 20',
  materiale: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM3.5 12h17M12 3.5c2.5 2.4 2.5 14.6 0 17M12 3.5c-2.5 2.4-2.5 14.6 0 17',
  lezioni: 'M5 4.5h14v15H5zM8.5 8.5h7M8.5 12h7M8.5 15.5h4',
  formativo: 'M4 5.5c3-1 5.5-1 8 .8 2.5-1.8 5-1.8 8-.8v13c-3-1-5.5-1-8 .8-2.5-1.8-5-1.8-8-.8zM12 6.3v13.5',
  note: 'M6 3.5h9l3.5 3.5v13.5H6zM9 10h6M9 13.5h6M9 17h4',
  impegni: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 2',
  claude: 'M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6 6l2.8 2.8M15.2 15.2 18 18M6 18l2.8-2.8M15.2 8.8 18 6',
  info: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 11v5M12 8h.01'
};

export function icona(nome, classe = 'ico') {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', classe);
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', PERCORSI[nome] ?? '');
  svg.append(p);
  return svg;
}
