// The real night sky above the venue at a given moment, drawn as an SVG star chart.
// Positions: J2000 right ascension (hours) and declination (degrees) of the brightest stars.
// Precession since 2000 (~0.4°) is far below what the chart can show, so it is ignored.

const STARS = {
  // Orion
  Betelgeuse: [5.9195, 7.407, 0.5],
  Rigel: [5.2423, -8.202, 0.13],
  Bellatrix: [5.4189, 6.35, 1.64],
  Mintaka: [5.5334, -0.299, 2.23],
  Alnilam: [5.6036, -1.202, 1.69],
  Alnitak: [5.6793, -1.943, 1.77],
  Saiph: [5.7959, -9.67, 2.06],
  Meissa: [5.5856, 9.934, 3.39],
  // Canis Major & Minor
  Sirius: [6.7525, -16.716, -1.46],
  Mirzam: [6.3783, -17.956, 1.98],
  Adhara: [6.9771, -28.972, 1.5],
  Wezen: [7.1399, -26.393, 1.84],
  Aludra: [7.4016, -29.303, 2.45],
  Furud: [6.3386, -30.063, 3.0],
  Procyon: [7.655, 5.225, 0.34],
  Gomeisa: [7.4525, 8.289, 2.9],
  // Taurus
  Aldebaran: [4.5987, 16.509, 0.85],
  Elnath: [5.4382, 28.608, 1.65],
  'Zeta Tauri': [5.6275, 21.143, 3.0],
  Ain: [4.477, 19.18, 3.5],
  'Gamma Tauri': [4.33, 15.628, 3.65],
  'Delta Tauri': [4.3823, 17.543, 3.8],
  Pleiades: [3.7914, 24.105, 2.87],
  // Gemini
  Pollux: [7.7553, 28.026, 1.14],
  Castor: [7.5767, 31.888, 1.58],
  Alhena: [6.6285, 16.399, 1.9],
  Mebsuta: [6.7322, 25.131, 3.0],
  Tejat: [6.3828, 22.514, 2.9],
  Wasat: [7.3354, 21.982, 3.5],
  // Auriga & Perseus
  Capella: [5.2782, 45.998, 0.08],
  Menkalinan: [5.9921, 44.948, 1.9],
  Mahasim: [5.9953, 37.213, 2.6],
  Hassaleh: [4.95, 33.166, 2.7],
  Mirfak: [3.4054, 49.861, 1.8],
  Algol: [3.1361, 40.956, 2.1],
  // The southern sky
  Canopus: [6.3992, -52.696, -0.74],
  Naos: [8.0597, -40.003, 2.2],
  Avior: [8.3752, -59.51, 1.86],
  Miaplacidus: [9.22, -69.717, 1.67],
  Regor: [8.1589, -47.337, 1.8],
  Alsephina: [8.745, -54.709, 1.96],
  Suhail: [9.1333, -43.433, 2.2],
  Achernar: [1.6286, -57.237, 0.46],
  Acamar: [2.971, -40.305, 2.9],
  Ankaa: [0.4381, -42.306, 2.4],
  Alnair: [22.1372, -46.961, 1.7],
  Fomalhaut: [22.9608, -29.622, 1.16],
  Phact: [5.661, -34.074, 2.6],
  Arneb: [5.5455, -17.822, 2.6],
  Nihal: [5.4708, -20.76, 2.8],
  Cursa: [5.1308, -5.086, 2.8],
  Zaurak: [3.9672, -13.509, 2.95],
  Acrux: [12.4433, -63.099, 0.77],
  Mimosa: [12.7954, -59.689, 1.25],
  Gacrux: [12.5194, -57.113, 1.6],
  Imai: [12.2524, -58.749, 2.8],
  Hadar: [14.0637, -60.373, 0.61],
  'Rigil Kentaurus': [14.66, -60.835, -0.27],
  Alphard: [9.4598, -8.659, 2.0],
  Regulus: [10.1395, 11.967, 1.35],
  Algieba: [10.3329, 19.842, 2.0],
  // The autumn sky, setting in the west
  Diphda: [0.7265, -17.987, 2.0],
  Menkar: [3.038, 4.09, 2.5],
  Mira: [2.3224, -2.978, 3.0],
  Hamal: [2.1196, 23.462, 2.0],
  Sheratan: [1.9107, 20.808, 2.6],
  Alpheratz: [0.1398, 29.091, 2.06],
  Mirach: [1.1622, 35.621, 2.05],
  Almach: [2.065, 42.33, 2.1],
  Markab: [23.0794, 15.205, 2.5],
  Scheat: [23.0629, 28.083, 2.4],
  Algenib: [0.2206, 15.184, 2.8],
  Schedar: [0.6751, 56.537, 2.2],
  Caph: [0.153, 59.15, 2.3],
  'Gamma Cassiopeiae': [0.9451, 60.717, 2.4],
  Ruchbah: [1.4303, 60.235, 2.7],
  Segin: [1.9066, 63.67, 3.4],
};

const FIGURES = [
  // Orion
  ['Meissa', 'Betelgeuse'], ['Meissa', 'Bellatrix'], ['Betelgeuse', 'Alnitak'], ['Bellatrix', 'Mintaka'],
  ['Mintaka', 'Alnilam'], ['Alnilam', 'Alnitak'], ['Alnitak', 'Saiph'], ['Mintaka', 'Rigel'], ['Rigel', 'Saiph'],
  // Canis Major, Canis Minor
  ['Mirzam', 'Sirius'], ['Sirius', 'Wezen'], ['Wezen', 'Adhara'], ['Wezen', 'Aludra'], ['Adhara', 'Furud'],
  ['Procyon', 'Gomeisa'],
  // Taurus
  ['Gamma Tauri', 'Delta Tauri'], ['Delta Tauri', 'Ain'], ['Ain', 'Elnath'], ['Gamma Tauri', 'Aldebaran'], ['Aldebaran', 'Zeta Tauri'],
  // Gemini
  ['Castor', 'Pollux'], ['Castor', 'Mebsuta'], ['Mebsuta', 'Tejat'], ['Pollux', 'Wasat'], ['Wasat', 'Alhena'],
  // Auriga
  ['Capella', 'Menkalinan'], ['Menkalinan', 'Mahasim'], ['Mahasim', 'Elnath'], ['Elnath', 'Hassaleh'], ['Hassaleh', 'Capella'],
  // Perseus, Cassiopeia, Pegasus & Andromeda, Aries, Lepus
  ['Mirfak', 'Algol'],
  ['Caph', 'Schedar'], ['Schedar', 'Gamma Cassiopeiae'], ['Gamma Cassiopeiae', 'Ruchbah'], ['Ruchbah', 'Segin'],
  ['Alpheratz', 'Scheat'], ['Scheat', 'Markab'], ['Markab', 'Algenib'], ['Algenib', 'Alpheratz'], ['Alpheratz', 'Mirach'], ['Mirach', 'Almach'],
  ['Hamal', 'Sheratan'],
  ['Arneb', 'Nihal'],
  // Crux, Vela
  ['Acrux', 'Gacrux'], ['Mimosa', 'Imai'],
  ['Regor', 'Alsephina'], ['Regor', 'Suhail'],
];

// Names written on the chart (the ones a guest might recognise)
const LABELS = ['Sirius', 'Canopus', 'Betelgeuse', 'Rigel', 'Aldebaran', 'Capella', 'Procyon', 'Pollux', 'Achernar', 'Pleiades', 'Regulus', 'Fomalhaut'];

const RAD = Math.PI / 180;

/** Altitude and azimuth (degrees, azimuth from north through east) of every star. */
export function skyAt(date, lat, lon) {
  const jd = date.getTime() / 864e5 + 2440587.5;
  const gmst = 280.46061837 + 360.98564736629 * (jd - 2451545);
  const lst = (((gmst + lon) % 360) + 360) % 360;
  const phi = lat * RAD;
  const out = {};
  for (const [name, [ra, dec, mag]] of Object.entries(STARS)) {
    const h = (lst - ra * 15) * RAD;
    const d = dec * RAD;
    const sinAlt = Math.sin(d) * Math.sin(phi) + Math.cos(d) * Math.cos(phi) * Math.cos(h);
    const alt = Math.asin(sinAlt) / RAD;
    const az = Math.atan2(-Math.sin(h) * Math.cos(d), Math.cos(phi) * Math.sin(d) - Math.sin(phi) * Math.cos(d) * Math.cos(h)) / RAD;
    out[name] = { alt, az: (az + 360) % 360, mag };
  }
  return out;
}

/**
 * Returns the chart as an SVG string: the horizon is the rim, the zenith the centre,
 * north at the top and east on the left (as the sky looks when you lie on your back).
 */
export function skyChart({ date, lat, lon }) {
  const R = 440;
  const sky = skyAt(date, lat, lon);
  const xy = ({ alt, az }) => {
    const r = (R * (90 - alt)) / 90;
    return [-r * Math.sin(az * RAD), -r * Math.cos(az * RAD)];
  };
  const f = (n) => n.toFixed(1);
  const visible = Object.entries(sky).filter(([, s]) => s.alt > 0);

  const grid = [30, 60]
    .map((a) => `<circle class="sky__grid" r="${f((R * (90 - a)) / 90)}" />`)
    .join('');
  const compass = [
    ['N', 0, -R - 22],
    ['E', -R - 22, 0],
    ['S', 0, R + 22],
    ['W', R + 22, 0],
  ]
    .map(([t, x, y]) => `<text class="sky__compass" x="${x}" y="${y}">${t}</text>`)
    .join('');

  const lines = FIGURES.filter(([a, b]) => sky[a].alt > 0 && sky[b].alt > 0)
    .map(([a, b]) => {
      const [x1, y1] = xy(sky[a]);
      const [x2, y2] = xy(sky[b]);
      return `<line class="sky__line" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" pathLength="1" />`;
    })
    .join('');

  const stars = visible
    .sort((a, b) => b[1].mag - a[1].mag)
    .map(([name, s]) => {
      const [x, y] = xy(s);
      // brighter star, bigger dot (flux falls by 10^(-0.4·mag); the radius follows its square root)
      const r = 2.6 + 5.6 * Math.pow(10, -0.2 * s.mag);
      const glow = s.mag < 1 ? `<circle class="sky__glow" cx="${f(x)}" cy="${f(y)}" r="${f(r * 3.4)}" />` : '';
      return `<g class="sky__star">${glow}<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"><title>${name}</title></circle></g>`;
    })
    .join('');

  const labels = LABELS.filter((n) => sky[n].alt > 4)
    .map((n) => {
      const [x, y] = xy(sky[n]);
      const left = x > R * 0.55;
      return `<text class="sky__label" x="${f(x + (left ? -12 : 12))}" y="${f(y + 4)}" text-anchor="${left ? 'end' : 'start'}">${n}</text>`;
    })
    .join('');

  return `<svg class="sky__svg" viewBox="-500 -500 1000 1000" role="img" aria-label="Star chart of the night sky">
  <defs>
    <radialGradient id="sky-fill" r=".5"><stop offset="0" stop-color="#16214a" stop-opacity=".55"/><stop offset="1" stop-color="#0a1130" stop-opacity=".2"/></radialGradient>
    <radialGradient id="sky-glow" r=".5"><stop offset="0" stop-color="#f3dca8" stop-opacity=".5"/><stop offset="1" stop-color="#f3dca8" stop-opacity="0"/></radialGradient>
  </defs>
  <circle class="sky__disc" r="${R}" fill="url(#sky-fill)" />
  ${grid}${compass}
  <g class="sky__lines">${lines}</g>
  <g class="sky__stars">${stars}</g>
  <g class="sky__labels">${labels}</g>
</svg>`;
}
