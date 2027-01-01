import w1 from './01-felvetel.js';
import w2 from './02-kartonozo.js';
import w3 from './03-ortopedia.js';
import w4 from './04-borgyogyaszat.js';
import w5 from './05-memoriaklinika.js';
import w6 from './06-triazs.js';
import w7 from './07-kardiologia.js';

export const WARDS = [w1, w2, w3, w4, w5, w6, w7];

// Floors still under construction. When a ward is written, move it up into WARDS.
export const PLANNED = [
  { chapter: 8, name: 'Műtő', topic: 'Függvények' },
  { chapter: 9, name: 'Labor', topic: 'Adatok és táblázatok' },
  { chapter: 10, name: 'Reflexológia', topic: 'Gombok és események' },
  { chapter: 11, name: 'Járványügy', topic: 'Hibák és tesztelés' },
  { chapter: 12, name: 'Szülészet', topic: 'A Babanapló születése' },
];
