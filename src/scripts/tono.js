// Color oscuro sacado de la portada, para el lomo.
export function tonoDe(imagen) {
  const e = document.createElement('canvas');
  e.width = e.height = 12;
  const c = e.getContext('2d', { willReadFrequently: true });
  c.drawImage(imagen, 0, 0, 12, 12);
  const d = c.getImageData(0, 0, 12, 12).data;
  let r = 0, g = 0, b = 0, peso = 0;
  for (let i = 0; i < d.length; i += 4) {
    const p = 1 + Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); // pesan más los colores vivos
    r += d[i] * p; g += d[i + 1] * p; b += d[i + 2] * p; peso += p;
  }
  const f = Math.min(1, 78 / Math.max(r / peso, g / peso, b / peso, 1));
  return `rgb(${[r, g, b].map((v) => Math.round((v / peso) * f + 6)).join(' ')})`;
}
