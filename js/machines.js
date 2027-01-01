// The patients, drawn from a few shared shapes. Every machine stands on y=94 in a 100x100 box.
const C = {
  cream: '#f1e8cf', red: '#cf4a35', yellow: '#e5ae37', blue: '#3c6aa0', sky: '#86bbd0', green: '#4c8a69',
  pink: '#e2958a', dark: '#22363b', steel: '#b4c2c1', wood: '#a0653c', white: '#fbfaf2', plum: '#7b4b67',
};

// Shared gradients; put once into the page.
export const DEFS = `<svg style="position:absolute;width:0;height:0" aria-hidden="true"><defs>
<linearGradient id="shade"><stop offset=".76" stop-color="#10262b" stop-opacity="0"/><stop offset=".76" stop-color="#10262b" stop-opacity=".17"/></linearGradient>
<linearGradient id="glass" x2="1" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity=".35"/><stop offset=".31" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs></svg>`;

const rect = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const body = (x, y, w, h, r, c) => rect(x, y, w, h, r, c) + rect(x, y, w, h, r, 'url(#shade)');
const disc = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const round = (x, y, r, c) => disc(x, y, r, c) + disc(x, y, r, 'url(#shade)');
const path = (d, c) => `<path d="${d}" fill="${c}"/>`;
const line = (d, c, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const feet = (a, b, c = C.dark) => rect(a, 89, 8, 5, 2, c) + rect(b, 89, 8, 5, 2, c);
const glass = (x, y, w, h, r, c = C.dark) => rect(x, y, w, h, r, c) + rect(x, y, w, h, r, 'url(#glass)');
const words = (x, y, s, c, size = 9) => `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="800" text-anchor="middle" font-family="Sofia Sans Extra Condensed, sans-serif">${s}</text>`;

// kind: [drawing, face x, face y, face colour]
const ART = {
  kettle: [path('M70 46q20 2 14 30', 'none') + line('M71 48q19 1 15 27q-2 6-12 6', C.dark, 6) + path('M28 52L12 40q-4 0-3 5l18 26z', C.red) + path('M28 38h42l6 52H22z', C.red) + path('M28 38h42l6 52H22z', 'url(#shade)') + rect(32, 31, 34, 8, 4, C.dark) + disc(49, 28, 5, C.yellow) + rect(20, 88, 58, 6, 3, C.dark), 49, 62, C.cream],
  trolley: [line('M14 26h8v8', C.steel, 5) + body(20, 34, 62, 42, 5, C.white) + rect(20, 34, 62, 7, 3, C.green) + rect(32, 20, 9, 14, 3, C.wood) + rect(33, 17, 7, 4, 1, C.cream) + rect(46, 24, 12, 10, 2, C.sky) + rect(63, 18, 8, 16, 3, C.red) + line('M28 76v8M74 76v8', C.steel, 4) + disc(28, 88, 6, C.dark) + disc(74, 88, 6, C.dark) + disc(28, 88, 2, C.steel) + disc(74, 88, 2, C.steel), 51, 57, C.dark],
  washer: [body(18, 16, 64, 76, 6, C.white) + rect(18, 16, 64, 15, 6, C.sky) + disc(28, 24, 4, C.dark) + rect(56, 21, 18, 6, 2, C.cream) + disc(50, 61, 25, C.steel) + disc(50, 61, 20, C.blue) + path('M31 66q9-7 19 0t19 0a20 20 0 0 1-38 0z', C.sky) + feet(24, 68), 50, 57, C.white],
  toaster: [rect(32, 18, 16, 26, 5, C.wood) + rect(35, 21, 10, 20, 3, C.cream) + rect(54, 24, 16, 20, 5, C.wood) + rect(57, 27, 10, 15, 3, C.cream) + body(14, 38, 72, 50, 16, C.yellow) + rect(26, 38, 50, 5, 2, C.dark) + rect(86, 52, 6, 9, 2, C.dark) + feet(24, 68), 50, 65, C.dark],
  cabinet: [body(22, 10, 56, 82, 4, C.green) + line('M26 37h48M26 64h48', '#2f6249', 2) + rect(40, 20, 20, 8, 2, C.cream) + rect(40, 74, 20, 5, 2, C.steel) + path('M30 64l6-9h24l5 9z', C.cream) + feet(27, 65), 50, 47, C.cream],
  typewriter: [rect(30, 10, 40, 32, 2, C.white) + line('M36 18h26M36 25h20', C.steel, 2) + rect(12, 36, 76, 9, 4, C.dark) + body(18, 42, 64, 28, 7, C.sky) + path('M16 68h68l7 24H9z', C.blue) + [0, 1, 2, 3, 4, 5].map(i => disc(23 + i * 11, 76, 3.4, C.cream) + disc(23 + i * 11, 85, 3.4, C.cream)).join(''), 50, 56, C.dark],
  printer: [rect(28, 10, 44, 30, 2, C.white) + body(12, 36, 76, 42, 8, C.cream) + rect(12, 36, 76, 8, 4, C.plum) + disc(78, 51, 3, C.green) + rect(22, 72, 56, 5, 2, C.dark) + path('M28 75h44l4 19H24z', C.white) + line('M33 82h28M32 88h34', C.steel, 2), 48, 58, C.dark],
  camera: [rect(34, 22, 32, 16, 4, C.dark) + rect(18, 29, 12, 8, 2, C.red) + body(8, 34, 84, 54, 9, C.wood) + rect(8, 34, 84, 12, 6, C.steel) + disc(50, 64, 24, C.dark) + disc(50, 64, 19, C.sky) + rect(74, 38, 10, 6, 2, C.yellow) + feet(18, 74), 50, 63, C.dark],
  tv: [line('M50 24L34 6M50 24L68 8', C.dark, 3) + body(10, 22, 80, 60, 9, C.wood) + glass(17, 29, 52, 46, 12, '#2f5f63') + disc(80, 38, 4, C.cream) + disc(80, 50, 4, C.cream) + line('M76 62h8M76 67h8M76 72h8', C.cream, 2) + line('M28 82l-5 11M72 82l5 11', C.dark, 4), 43, 51, C.cream],
  monitor: [body(8, 14, 84, 58, 6, C.cream) + glass(14, 20, 72, 44, 3, C.blue) + path('M42 72h16l3 16H39z', C.steel) + rect(28, 87, 44, 7, 3, C.cream) + disc(84, 68, 1.8, C.green), 50, 41, C.white],
  fridge: [body(24, 6, 52, 86, 9, C.pink) + line('M25 34h50', '#a95f55', 2) + rect(30, 18, 4, 12, 2, C.cream) + rect(30, 40, 4, 18, 2, C.cream) + rect(56, 13, 12, 13, 1, C.white) + disc(62, 13, 2, C.red) + feet(30, 62), 54, 56, C.dark],
  mobile: [body(28, 8, 44, 84, 9, C.dark) + rect(32, 16, 36, 64, 3, C.sky) + rect(42, 11, 16, 2.5, 1, C.steel) + disc(50, 86, 3, C.steel) + [0, 1, 2].map(i => rect(36 + i * 10, 66, 8, 8, 2, [C.red, C.yellow, C.green][i])).join(''), 50, 41, C.dark],
  lamp: [path('M34 12h32l18 40H16z', C.yellow) + path('M34 12h32l18 40H16z', 'url(#shade)') + rect(46, 52, 8, 34, 2, C.wood) + line('M66 52v14', C.dark, 2) + disc(66, 68, 3, C.red) + rect(28, 84, 44, 10, 5, C.wood), 50, 34, C.dark],
  radio: [line('M76 34L90 8', C.steel, 3) + line('M26 36q24-26 48 0', C.dark, 5) + body(8, 34, 84, 56, 12, C.red) + rect(16, 42, 68, 9, 3, C.cream) + line('M52 43v7', C.red, 2) + disc(22, 76, 7, C.cream) + disc(78, 76, 7, C.cream) + line('M22 76v-5M78 76l4-3', C.dark, 2) + feet(20, 72), 50, 67, C.cream],
  microwave: [body(6, 26, 88, 60, 7, C.steel) + glass(13, 34, 54, 44, 5, C.dark) + rect(73, 34, 15, 8, 2, C.green) + [0, 1, 2, 3].map(i => disc(77 + (i % 2) * 7, 51 + (i >> 1) * 8, 2.6, C.dark)).join('') + rect(73, 67, 15, 8, 2, C.red) + rect(12, 86, 10, 8, 2, C.dark) + rect(78, 86, 10, 8, 2, C.dark), 40, 55, C.cream],
  fan: [rect(46, 66, 8, 22, 2, C.dark) + disc(50, 42, 36, C.dark) + disc(50, 42, 33, C.sky) + [0, 120, 240].map(a => `<path d="M50 42q-16-12-4-30q16 4 4 30z" fill="${C.blue}" transform="rotate(${a} 50 42)"/>`).join('') + disc(50, 42, 17, C.cream) + rect(28, 86, 44, 8, 4, C.dark), 50, 41, C.dark],
  scale: [rect(14, 24, 72, 7, 3, C.steel) + path('M24 24q26-14 52 0z', C.sky) + path('M28 34h44l12 58H16z', C.green) + path('M28 34h44l12 58H16z', 'url(#shade)') + disc(50, 62, 22, C.cream) + line('M50 44v4M34 62h3M66 62h-3', C.dark, 2), 50, 62, C.dark],
  calculator: [body(22, 8, 56, 84, 8, C.plum) + rect(29, 15, 42, 32, 4, '#a9c49b') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => rect(30 + (i % 3) * 14, 54 + Math.floor(i / 3) * 12, 11, 9, 2, i === 8 ? C.red : C.cream)).join(''), 50, 30, C.dark],
  telephone: [path('M24 50h52l12 38q0 5-5 5H17q-5 0-5-5z', C.green) + path('M24 50h52l12 38q0 5-5 5H17q-5 0-5-5z', 'url(#shade)') + disc(50, 71, 18, C.cream) + path('M10 34q40-26 80 0v10q0 4-5 4H74q-5 0-5-8q-19-6-38 0q0 8-5 8H15q-5 0-5-4z', C.dark), 50, 70, C.dark],
  alarm: [disc(28, 20, 12, C.yellow) + disc(72, 20, 12, C.yellow) + line('M28 86l-7 8M72 86l7 8', C.dark, 5) + line('M50 20v-9M44 10h12', C.dark, 3) + round(50, 54, 36, C.red) + disc(50, 54, 29, C.cream) + line('M50 30v4M50 74v4M26 54h4M70 54h4', C.dark, 2.5), 50, 55, C.dark],
  thermometer: [body(36, 4, 28, 78, 14, C.white) + disc(50, 76, 18, C.white) + rect(47, 20, 6, 50, 3, C.steel) + rect(47, 36, 6, 40, 3, C.red) + disc(50, 76, 14, C.red) + line('M57 20h4M57 27h3M57 34h4M57 41h3M57 48h4', C.dark, 1.6), 50, 75, C.cream],
  traffic: [rect(46, 74, 8, 18, 1, C.steel) + rect(34, 89, 32, 5, 2, C.dark) + body(30, 4, 40, 74, 9, C.dark) + disc(50, 17, 9, C.red) + disc(50, 41, 13, C.yellow) + disc(50, 66, 9, C.green), 50, 41, C.dark],
  door: [body(12, 6, 76, 88, 3, C.steel) + rect(18, 14, 31, 80, 1, C.sky) + rect(51, 14, 31, 80, 1, C.sky) + rect(18, 14, 31, 80, 1, 'url(#glass)') + rect(40, 7, 20, 5, 2, C.dark) + disc(50, 9.5, 1.5, C.red) + rect(18, 70, 64, 5, 0, C.white), 50, 45, C.dark],
  elevator: [body(16, 4, 68, 90, 3, C.wood) + rect(34, 8, 32, 11, 2, C.dark) + words(50, 17, '4 ▲', C.yellow, 10) + rect(23, 24, 26, 70, 1, C.steel) + rect(51, 24, 26, 70, 1, C.steel) + rect(68, 24, 9, 70, 1, 'rgba(16,38,43,.15)') + disc(80, 58, 2, C.yellow), 50, 50, C.dark],
  clock: [path('M28 18L50 4l22 14z', C.wood) + body(28, 16, 44, 78, 3, C.wood) + disc(50, 38, 18, C.cream) + glass(37, 60, 26, 29, 2, C.dark) + line('M50 60l5 17', C.yellow, 2) + disc(56, 79, 5, C.yellow) + rect(24, 90, 52, 4, 1, C.dark), 50, 38, C.dark],
  coffee: [body(18, 8, 64, 30, 6, C.dark) + body(18, 30, 20, 60, 2, C.dark) + rect(18, 84, 66, 10, 4, C.dark) + rect(24, 14, 12, 5, 2, C.red) + rect(54, 38, 10, 6, 1, C.steel) + path('M42 50h36l-3 34H45z', C.sky) + path('M43.5 66h33L75 84H45z', C.wood) + line('M78 56q10 2 7 14q-2 4-9 4', C.sky, 4), 60, 65, C.cream],
  sewing: [rect(8, 82, 84, 12, 3, C.wood) + path('M18 26h62q8 0 8 8v48H66V50H34v10H18z', C.green) + path('M66 50h22v32H66z', 'rgba(16,38,43,.15)') + rect(22, 60, 8, 12, 1, C.steel) + line('M26 72v10', C.dark, 2) + disc(90, 42, 6, C.dark) + rect(44, 16, 9, 10, 2, C.red) + path('M8 76h36v6H8z', C.pink), 51, 39, C.cream],
  register: [rect(36, 6, 34, 18, 3, C.dark) + words(53, 19, '720', C.yellow, 13) + rect(49, 22, 8, 10, 0, C.steel) + path('M22 30h56l8 44H14z', C.yellow) + path('M22 30h56l8 44H14z', 'url(#shade)') + body(8, 72, 84, 22, 4, C.wood) + rect(42, 81, 16, 4, 2, C.cream) + [0, 1, 2, 3, 4, 5].map(i => disc(27 + i * 9.2, 66, 3, C.cream)).join(''), 50, 47, C.dark],
};

function face(x, y, color, mood) {
  const eye = dx => mood === 'happy'
    ? line(`M${x + dx - 3.5} ${y - 2}q3.5-6 7 0`, color, 2.6)
    : `<ellipse cx="${x + dx}" cy="${y - 3}" rx="2.7" ry="${mood === 'sick' ? 1.6 : 3.4}" fill="${color}"/>` +
      (mood === 'sick' ? line(`M${x + dx - 4} ${y - 5 - Math.sign(dx)}l8 ${2 * Math.sign(dx)}`, color, 1.8) : '');
  const mouth = {
    sick: `M${x - 6} ${y + 7}q3-4 6-1t6-1`,
    ok: `M${x - 5} ${y + 5}h10`,
    happy: `M${x - 7} ${y + 4}q7 8 14 0`,
  }[mood];
  return `<g class="eyes">${eye(-8)}${eye(8)}</g>${line(mouth, color, 2.6)}`;
}

export function machine(kind, mood = 'ok') {
  const [art, x, y, color] = ART[kind];
  return `<svg class="machine ${mood}" viewBox="0 0 100 100" aria-hidden="true">${art}${face(x, y, color, mood)}</svg>`;
}

// Csavar, the orderly from the books: antenna, ears, cream head.
export const csavar = `<svg class="csavar" viewBox="0 0 60 64" aria-hidden="true">${line('M30 14V6', C.yellow, 3)}${disc(30, 5, 4, C.red)}${rect(4, 22, 7, 15, 3, C.yellow)}${rect(49, 22, 7, 15, 3, C.yellow)}${body(11, 13, 38, 32, 10, C.cream)}${body(18, 48, 24, 14, 5, C.green)}${face(30, 29, C.dark, 'ok')}</svg>`;

export const mug = i => `<svg viewBox="0 0 30 30" aria-hidden="true">${line('M20 11q8 0 6 7q-1 4-7 4', Object.values(C)[i * 5 % 9], 3)}${body(4, 7, 17, 20, 3, Object.values(C)[i * 5 % 9])}</svg>`;
export const MACHINE_KINDS_DRAWN = Object.keys(ART);
