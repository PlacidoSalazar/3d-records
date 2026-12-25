// Los 50 primeros del top 100 de Your Sinclair recogido en https://worldofspectrum.net/archive/top-100/, en su orden.
// Las carátulas están en public/caratulas/<id>.webp y los lomos en <id>-lomo.webp (apaisados, 1024 × 128).
//   wos       número de la ficha en worldofspectrum.org
//   portada, lomo   si hay imagen; sin ella se dibujan
//   ancho     cuánto más ancha que una caja normal es la carátula (1 = normal)
//   apaisado  carátula tumbada, guardada girada 90°
const lista = [
  { titulo: 'Deathchase', quien: 'Micromega', anio: 1983, wos: '0001303', portada: true, lomo: true },
  { titulo: 'Rebelstar', quien: 'Firebird', anio: 1986, wos: '0004058', portada: true, lomo: true },
  { titulo: 'All or Nothing', quien: 'Abbex', anio: 1984, wos: '0000167', portada: true, lomo: true },
  { titulo: 'Stop the Express', quien: 'Sinclair Research', anio: 1983, wos: '0004916', portada: true, lomo: true },
  { titulo: 'Head over Heels', quien: 'Ocean', anio: 1987, wos: '0002259', ancho: 1.21, portada: true, lomo: true },
  { titulo: 'R-Type', quien: 'Electric Dreams', anio: 1988, wos: '0004256', apaisado: true, ancho: 1.11, portada: true },
  { titulo: 'The Sentinel', quien: 'Firebird', anio: 1987, wos: '0004400', ancho: 1.23, portada: true, lomo: true },
  { titulo: 'Rainbow Islands', quien: 'Ocean', anio: 1990, wos: '0000724', ancho: 1.21, portada: true },
  { titulo: 'Boulder Dash', quien: 'Front Runner', anio: 1984, wos: '0000639', portada: true },
  { titulo: 'T.L.L.', quien: 'Vortex', anio: 1984, wos: '0005302', portada: true, lomo: true },
  { titulo: 'Sim City', quien: 'Infogrames', anio: 1990, wos: '0004509', ancho: 1.24, portada: true, lomo: true },
  { titulo: 'Carrier Command', quien: 'Rainbird', anio: 1989, wos: '0000825', ancho: 1.21, portada: true, lomo: true },
  { titulo: 'Chuckie Egg', quien: 'A’n’F', anio: 1984, wos: '0000958', portada: true, lomo: true },
  { titulo: 'Ant Attack', quien: 'Quicksilva', anio: 1983, wos: '0000210', portada: true, lomo: true },
  { titulo: 'The Lords of Midnight', quien: 'Beyond', anio: 1984, wos: '0006604', ancho: 1.09, portada: true },
  { titulo: 'Elite', quien: 'Firebird', anio: 1985, wos: '0001601', ancho: 1.1, portada: true },
  { titulo: 'Starquake', quien: 'Bubblebus', anio: 1985, wos: '0004873', portada: true, lomo: true },
  { titulo: 'Underwurlde', quien: 'Ultimate Play The Game', anio: 1984, wos: '0009446', portada: true, lomo: true },
  { titulo: 'Back to Skool', quien: 'Microsphere', anio: 1985, wos: '0000362', portada: true, lomo: true },
  { titulo: 'Spy vs. Spy', quien: 'Beyond', anio: 1985, wos: '0004786', ancho: 1.09, portada: true },
  { titulo: 'Alien', quien: 'Mind Games', anio: 1984, wos: '0000145', ancho: 1.19, portada: true, lomo: true },
  { titulo: 'Chase H.Q.', quien: 'Ocean', anio: 1989, wos: '0000903', ancho: 1.22, portada: true },
  { titulo: 'The Great Escape', quien: 'Ocean', anio: 1986, wos: '0002125', ancho: 1.18, portada: true, lomo: true },
  { titulo: 'Starstrike II', quien: 'Realtime Games', anio: 1986, wos: '0004881', portada: true, lomo: true },
  { titulo: 'Manic Miner', quien: 'Bug-Byte', anio: 1983, wos: '0003012', portada: true, lomo: true },
  { titulo: 'Light Force', quien: 'Faster Than Light', anio: 1986, wos: '0002882', ancho: 1.23, portada: true, lomo: true },
  { titulo: 'Super Hang-On', quien: 'Electric Dreams', anio: 1987, wos: '0005019', ancho: 1.22, portada: true },
  { titulo: 'Deactivators', quien: 'Reaktor', anio: 1986, wos: '0001278', ancho: 1.2, portada: true, lomo: true },
  { titulo: 'Think!', quien: 'Ariolasoft', anio: 1985, wos: '0005235', portada: true, lomo: true },
  { titulo: 'Nebulus', quien: 'Hewson', anio: 1987, wos: '0003377', ancho: 1.22, portada: true, lomo: true },
  { titulo: 'Lunar Jetman', quien: 'Ultimate Play The Game', anio: 1983, wos: '0009372', portada: true, lomo: true },
  { titulo: 'Jet Set Willy', quien: 'Software Projects', anio: 1984, wos: '0002589', portada: true, lomo: true },
  { titulo: 'Knight Lore', quien: 'Ultimate Play The Game', anio: 1984, wos: '0009366', portada: true, lomo: true },
  { titulo: 'Deus Ex Machina', quien: 'Automata', anio: 1984, wos: '0001373' },
  { titulo: 'I, Ball 2: Quest for the Past', quien: 'Firebird', anio: 1987, wos: '0002431', portada: true, lomo: true },
  { titulo: 'Cybernoid', quien: 'Hewson', anio: 1988, wos: '0001196', ancho: 1.21, portada: true, lomo: true },
  { titulo: 'Lode Runner', quien: 'Software Projects', anio: 1984, wos: '0002912', portada: true, lomo: true },
  { titulo: 'Gauntlet', quien: 'US Gold', anio: 1987, wos: '0001989', ancho: 1.16, portada: true, lomo: true },
  { titulo: 'Mercenary', quien: 'Novagen', anio: 1987, wos: '0003126', portada: true, lomo: true },
  { titulo: 'Highway Encounter', quien: 'Vortex', anio: 1985, wos: '0002323', ancho: 1.07, portada: true, lomo: true },
  { titulo: 'Fantasy World Dizzy', quien: 'Code Masters', anio: 1989, wos: '0009335', portada: true, lomo: true },
  { titulo: 'The Hobbit', quien: 'Melbourne House', anio: 1982, wos: '0006440', ancho: 1.15, portada: true, lomo: true },
  { titulo: 'Midnight Resistance', quien: 'Ocean', anio: 1990, wos: '0003188', ancho: 1.21, portada: true, lomo: true },
  { titulo: 'Rescue', quien: 'Mastertronic', anio: 1987, wos: '0004110', portada: true, lomo: true },
  { titulo: 'International Match Day', quien: 'Ocean', anio: 1985, wos: '0002514', ancho: 1.19, portada: true, lomo: true },
  { titulo: 'Bobby Bearing', quien: 'The Edge', anio: 1986, wos: '0000606', ancho: 1.23, portada: true, lomo: true },
  { titulo: 'Antics', quien: 'Bug-Byte', anio: 1984, wos: '0000537', portada: true, lomo: true },
  { titulo: 'Renegade', quien: 'Imagine', anio: 1987, wos: '0004082', ancho: 1.19, portada: true, lomo: true },
  { titulo: 'Tetris', quien: 'Mirrorsoft', anio: 1988, wos: '0005212', ancho: 1.21, portada: true, lomo: true },
  { titulo: 'Enduro Racer', quien: 'Activision', anio: 1987, wos: '0001628', ancho: 1.22, portada: true, lomo: true },
];

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const juegos = lista.map((j) => {
  const id = slug(j.titulo);
  return {
    ...j, id,
    portada: j.portada && `/caratulas/${id}.webp`,
    lomo: j.lomo && `/caratulas/${id}-lomo.webp`,
    enlace: `https://worldofspectrum.org/software?id=${j.wos}`,
  };
});
