// Dibujo al estilo del ZX Spectrum: letra de 8×8, colores y pantalla de carga.
export const COLOR = { negro: '#000', azul: '#0000d7', rojo: '#d70000', magenta: '#d700d7', verde: '#00d700', cian: '#00d7d7', amarillo: '#d7d700', blanco: '#d7d7d7' };
export const ARCOIRIS = ['#d8232a', '#f3c300', '#2f9e44', '#1ba7d6'];

const G = {};
`0 003C464A52623C00|1 0018280808083E00|2 003C42023C407E00|3 003C420C02423C00|4 00081828487E0800|5 007E407C02423C00
6 003C407C42423C00|7 007E020408101000|8 003C423C42423C00|9 003C42423E023C00|A 003C42427E424200|B 007C427C42427C00
C 003C424040423C00|D 0078444242447800|E 007E407C40407E00|F 007E407C40404000|G 003C42404E423C00|H 0042427E42424200
I 003E080808083E00|J 0002020242423C00|K 0044487048444200|L 0040404040407E00|M 0042665A42424200|N 004262524A464200
O 003C424242423C00|P 007C42427C404000|Q 003C4242524A3C00|R 007C42427C444200|S 003C403C02423C00|T 00FE101010101000
U 0042424242423C00|V 0042424242241800|W 00424242425A2400|X 0042241818244200|Y 0082442810101000|Z 007E040810207E00
a 000038043C443C00|b 0020203C22223C00|c 00001C2020201C00|d 0004043C44443C00|e 0000384478403C00|f 000C101810101000
g 00003C44443C0438|h 0040407844444400|i 0010003010103800|j 0004000404042418|k 0020283030282400|l 0010101010100C00
m 0000685454545400|n 0000784444444400|o 0000384444443800|p 0000784444784040|q 00003C44443C0406|r 00001C2020202000
s 0000384038047800|t 0010381010100C00|u 0000444444443800|v 0000444428281000|w 0000445454542800|x 0000442810284400
y 00004444443C0438|z 00007C0810207C00|: 0000001000001000|. 0000000000181800|, 0000000000080810|' 0008100000000000
- 000000003E000000|! 0010101010001000|( 0004080808080400|) 0020101010102000|& 001028102A443A00|/ 0000020408102000|? 003C420408000800`
  .split(/[|\n]/).forEach((s) => { G[s[0]] = s.slice(2).match(/../g).map((h) => parseInt(h, 16)); });

export function letras(c, texto, x, y, e = 1) {
  for (const ch of texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'")) {
    G[ch]?.forEach((b, j) => { for (let i = 0; i < 8; i++) if (b & (128 >> i)) c.fillRect(x + i * e, y + j * e, e, e); });
    x += 8 * e;
  }
}

export function lineas8(texto, max) {
  const r = [''];
  for (const p of texto.split(' ')) {
    const t = `${r.at(-1)} ${p}`.trim();
    if (t.length > max && r.at(-1)) r.push(p); else r[r.length - 1] = t;
  }
  return r;
}

// 320×240: borde con las franjas de carga y papel blanco dentro.
// Primero el tono guía (rojo y cian, franjas anchas); luego los datos (azul y amarillo, finas).
export function pantallaDeCarga(c, titulo, t) {
  const guia = t < 2.6, alto = guia ? 11 : 4;
  const [a, b] = guia ? [COLOR.rojo, COLOR.cian] : [COLOR.azul, COLOR.amarillo];
  const paso = Math.floor(t * (guia ? 22 : 30));
  let y = -(paso % (alto * 2)), n = 0;
  while (y < 240) {
    const h = guia ? alto : alto + ((n * 7 + Math.floor(paso / (alto * 2)) * 3) % 3) * 2; // los datos no son regulares
    c.fillStyle = n++ % 2 ? b : a; c.fillRect(0, y, 320, h); y += h;
  }
  c.fillStyle = COLOR.blanco; c.fillRect(32, 24, 256, 192);
  c.fillStyle = COLOR.negro;
  lineas8(`Program: ${titulo}`, 30).forEach((l, i) => letras(c, l, 40, 40 + i * 10));
}

// Carátula de reserva, con el arcoíris en diagonal.
export function dibujarCaratula(juego) {
  const e = document.createElement('canvas'); e.width = 520; e.height = 808;
  const c = e.getContext('2d');
  c.fillStyle = '#121213'; c.fillRect(0, 0, 520, 808);
  ARCOIRIS.forEach((k, i) => {
    c.fillStyle = k; c.beginPath();
    const x = 210 + i * 62; c.moveTo(x + 250, 300); c.lineTo(x + 312, 300); c.lineTo(x - 188 + 62, 808); c.lineTo(x - 188, 808); c.fill();
  });
  c.fillStyle = '#f7d708'; c.fillRect(0, 0, 520, 62);
  c.fillStyle = '#121213'; [...'SPECTRUM'].forEach((l, i) => { letras(c, l, 36 + i * 60, 16, 4); letras(c, l, 39 + i * 60, 16, 4); });
  c.fillStyle = '#f4f1e8';
  const ls = lineas8(juego.titulo, 11), m = Math.max(...ls.map((l) => l.length)), t = Math.min(6, Math.floor(448 / (m * 8)));
  ls.forEach((l, i) => letras(c, l, 36, 104 + i * 9 * t, t));
  letras(c, juego.quien.slice(0, 26), 36, 752, 2);
  return e;
}
