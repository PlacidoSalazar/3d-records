import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { juegos } from '../data/juegos.js';
import { dibujarCaratula } from './spectrum.js';
import { tonoDe } from './tono.js';
import { crearTaller, ESCALA } from './casete.js';

const $ = (id) => document.getElementById(id);
const N = juegos.length;
const mod = (i) => ((i % N) + N) % N;
const mezcla = (a, b, t) => a + (b - a) * t;
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- Estado ----------
const delEnlace = () => juegos.findIndex((d) => d.id === decodeURIComponent(location.hash.slice(1)));
let pos = Math.max(0, delEnlace()); // posición actual, en juegos
let meta = pos;       // a dónde va
let abierta = false, apertura = 0, alAbrir = () => {};
let actual = -1;
const puntero = { x: 0, y: 0, sx: 0, sy: 0 };

// ---------- Textos e índice ----------
function mostrar(i) {
  if (i === actual) return;
  actual = i;
  const d = juegos[i];
  $('quien').textContent = `${d.quien} / ${d.anio}`;
  $('titulo').textContent = d.titulo;
  botones();
  if (d.enlace) $('ficha').href = d.enlace;
  history.replaceState(null, '', `#${d.id}`);
  $('cuenta').textContent = `${i + 1} de ${N}`;
  $('lista').querySelectorAll('button').forEach((b, j) => (j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
}
// Con la caja abierta, el enlace a la ficha deja su sitio al vídeo.
function botones() {
  const d = juegos[actual], conVideo = abierta && !!d.video;
  $('verVideo').hidden = !conVideo;
  $('ficha').hidden = conVideo || !d.enlace;
}
function verVideo() {
  const d = juegos[actual];
  if (!d.video) return;
  $('tituloVideo').textContent = d.titulo;
  $('enYoutube').href = `https://www.youtube.com/watch?v=${d.video}`;
  const marco = document.createElement('iframe');
  marco.src = `https://www.youtube-nocookie.com/embed/${d.video}?autoplay=1&playsinline=1&rel=0`;
  marco.title = `Vídeo de ${d.titulo}`;
  marco.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  marco.allowFullscreen = true;
  marco.referrerPolicy = 'strict-origin-when-cross-origin';
  $('marco').replaceChildren(marco);
  $('video').showModal();
}
function ir(n) { meta = n; abrir(false); mostrar(mod(Math.round(n))); }
const paso = (s) => ir(Math.round(meta) + s);
function irAlJuego(i) { // por el camino más corto
  const aqui = Math.round(meta); let d = mod(i - aqui); if (d > N / 2) d -= N;
  ir(aqui + d);
}
function abrir(v) {
  abierta = v;
  $('abrir').textContent = v ? 'Cerrar la caja' : 'Abrir la caja';
  document.body.classList.toggle('abierta', v);
  botones();
  if (v) alAbrir();
}

$('lista').querySelectorAll('button').forEach((b, i) => {
  b.onclick = () => { $('indice').close(); irAlJuego(i); };
});
$('verIndice').onclick = () => { $('indice').showModal(); $('lista').children[actual]?.firstChild.focus(); };
$('cerrarIndice').onclick = () => $('indice').close();
$('inicio').onclick = () => irAlJuego(0);
$('anterior').onclick = () => paso(-1);
$('siguiente').onclick = () => paso(1);
$('verVideo').onclick = verVideo;
$('cerrarVideo').onclick = () => $('video').close();
$('video').onclose = () => $('marco').replaceChildren(); // quita el vídeo para que deje de sonar
$('abrir').onclick = () => abrir(!abierta);
addEventListener('keydown', (e) => {
  if ($('indice').open || $('video').open) return;
  if (e.key === 'ArrowLeft') paso(-1);
  else if (e.key === 'ArrowRight') paso(1);
  else if (e.key === 'Escape') abrir(false);
});
addEventListener('hashchange', () => { const i = delEnlace(); if (i >= 0) irAlJuego(i); });
mostrar(mod(meta));

// ---------- Escena ----------
let render;
try { render = new T.WebGLRenderer({ canvas: $('escena'), antialias: true }); }
catch { document.body.classList.add('sin3d'); $('fallo').hidden = false; }

if (render) await montar();

async function montar() {
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  const escena = new T.Scene(), camara = new T.PerspectiveCamera(32, 1, 0.1, 80);
  const pm = new T.PMREMGenerator(render);
  const reflejo = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  escena.add(new T.HemisphereLight('#fff8ea', '#d6cfc2', 1.6));
  const foco = new T.DirectionalLight('#fff6e8', 1.0); foco.position.set(-3, 5, 7); escena.add(foco);
  // Contraluz frío: separa los cantos negros del fondo.
  const contra = new T.DirectionalLight('#b9cdf0', 2.6); contra.position.set(7, 3, -1.5); escena.add(contra);

  render.setClearColor('#000');

  await Promise.race([
    document.fonts.load('40px "Geist Pixel"', 'aé'),
    new Promise((r) => setTimeout(r, 2500)),
  ]).catch(() => {});

  // ---------- Cajas: unas pocas que se reciclan para recorrer los 50 ----------
  const taller = crearTaller(Math.min(8, render.capabilities.getMaxAnisotropy()), reflejo);
  const LADOS = 5, POOL = LADOS * 2 + 1;
  const cajas = Array.from({ length: POOL }, () => { const c = taller.crear(); c.hueco = null; escena.add(c.raiz); return c; });

  const texturas = new Map(); // guarda las más recientes y libera el resto
  const cargador = new T.TextureLoader();
  const CREMA = '#f1ede4', tonos = new Map(); // color del lomo, sacado de cada portada
  const revestir = (i) => cajas.forEach((c) => { if (c.hueco !== null && mod(c.hueco) === i) c.vestir(juegos[i], i, textura(i), [tonos.get(i) ?? '#121213', CREMA], lomo(i)); });
  // Recorta la imagen a la proporción de la carátula, como object-fit: cover.
  function encajar(t) {
    const k = t.image.width / t.image.height / (65 / 101);
    if (k > 1) { t.repeat.set(1 / k, 1); t.offset.set((1 - 1 / k) / 2, 0); } else { t.repeat.set(1, k); t.offset.set(0, (1 - k) / 2); }
  }
  const lomos = new Map(); // lomos originales, los que tengan imagen
  function lomo(i) {
    if (!juegos[i].lomo || lomos.has(i)) return lomos.get(i);
    lomos.set(i, null);
    const im = new Image(); im.onload = () => { lomos.set(i, im); revestir(i); }; im.src = juegos[i].lomo;
  }
  function textura(i) {
    let t = texturas.get(i);
    if (t) { texturas.delete(i); texturas.set(i, t); return t; }
    if (!juegos[i].portada) { t = taller.color(dibujarCaratula(juegos[i])); texturas.set(i, t); return t; }
    t = cargador.load(juegos[i].portada, (lista) => {
      encajar(lista);
      if (!tonos.has(i)) { tonos.set(i, tonoDe(lista.image)); revestir(i); }
    }, undefined, () => { // sin imagen: portada dibujada
      if (texturas.get(i) !== t) return;
      texturas.set(i, taller.color(dibujarCaratula(juegos[i])));
      revestir(i);
    });
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = taller.anisotropia;
    texturas.set(i, t);
    if (texturas.size > POOL + 7) { const [k, v] = texturas.entries().next().value; texturas.delete(k); v.dispose(); }
    return t;
  }
  function repartir(limite) {
    const centro = Math.round(pos), pendientes = [];
    for (let s = centro - LADOS; s <= centro + LADOS; s++) {
      const c = cajas[((s % POOL) + POOL) % POOL];
      if (c.hueco !== s) pendientes.push([Math.abs(s - pos), s, c]);
    }
    pendientes.sort((a, b) => a[0] - b[0]);
    for (const [, s, c] of pendientes.slice(0, limite)) {
      const i = mod(s);
      c.vestir(juegos[i], i, textura(i), [tonos.get(i) ?? '#121213', CREMA], lomo(i));
      c.hueco = s; c.tapa.rotation.y = 0;
    }
  }

  // ---------- Encuadre ----------
  const TAMANO = 0.9; // tamaño de las cajas respecto a lo que cabría en el hueco
  let ancho = 1, alto = 1, paso3d = 3, visible = 1;
  function medir() {
    ancho = innerWidth; alto = innerHeight;
    render.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    const mediaAltura = Math.tan((camara.fov / 2) * Math.PI / 180);
    // La caja se centra en el hueco entre la cabecera y el pie, y no pasa del 58 % del ancho.
    const arriba = document.querySelector('header').offsetHeight, hueco = alto - arriba - $('pie').offsetHeight;
    const cabe = Math.min(0.62, (hueco * 0.84) / alto);
    const z = Math.max(2.9 / cabe / 2 / mediaAltura, 2.05 / 0.64 / 2 / (mediaAltura * camara.aspect)) / TAMANO;
    const centro = 0.5 - (arriba + hueco / 2) / alto; // cuánto sube el centro del hueco, en altos de pantalla
    camara.position.set(0, -centro * 2 * z * mediaAltura, z);
    visible = 2 * z * mediaAltura * camara.aspect;
    // Separación entre cajas. En vertical, más aire: las de los lados solo asoman y manda la del centro.
    paso3d = camara.aspect < 0.8 ? visible * 0.74 : Math.min(3.15, Math.max(2.35, visible * 0.42));
    camara.updateProjectionMatrix();
  }
  const vigia = new ResizeObserver(medir); vigia.observe($('pie')); vigia.observe(document.querySelector('header')); addEventListener('resize', medir); medir();

  function colocar(c, t) {
    const d = c.hueco - pos, a = Math.abs(d);
    c.raiz.visible = a < LADOS + 0.4;
    const u = Math.max(0, 1 - a), centro = u * u * (3 - 2 * u), ab = apertura * centro;
    const sigue = 0.45 + 0.55 * centro; // las vecinas también miran al ratón, pero menos
    const vaiven = quieto.matches ? 0 : 1, f = c.hueco * 1.7;
    const g = c.raiz;
    // La fila sube de izquierda a derecha y cada caja gira un poco más que la anterior.
    g.position.set(
      d * paso3d + Math.sign(d) * Math.min(1, a) * apertura * 2.6,
      d * 0.26 + Math.sin(t * 0.6 + f) * 0.035 * vaiven,
      (centro - 1) * 0.35 + (d > 0 ? (d * d) / (d + 0.6) : 0) * 0.35,
    );
    g.rotation.set(
      -0.05 + puntero.sy * 0.46 * sigue + Math.sin(t * 0.45 + f) * 0.018 * vaiven,
      -0.21 - d * 0.1 + puntero.sx * 0.8 * sigue + Math.sin(t * 0.38 + f) * 0.025 * vaiven,
      0.03 + d * 0.035 - puntero.sx * puntero.sy * 0.06 * sigue,
    );
    g.scale.setScalar(1);
    if (ab > 0.0005) {
      // Abierta: de frente, a todo lo que dé el ancho, con el casete fuera y girando.
      const e = Math.min(1, (visible * 0.92 * TAMANO) / (178 * ESCALA));
      g.rotation.x = mezcla(g.rotation.x, -0.16 + puntero.sy * 0.26, ab);
      g.rotation.y = mezcla(g.rotation.y, 0.06 + puntero.sx * 0.42, ab);
      g.rotation.z = mezcla(g.rotation.z, 0.015, ab);
      g.position.x = mezcla(g.position.x, 23 * ESCALA * e, ab);
      g.scale.setScalar(mezcla(1, e, ab));
      c.girar(ab * paso_t * 1.8 * vaiven);
      if (vaiven && ab > 0.3) { cargando += paso_t; if (cargando - pintado > 0.06) { pintado = cargando; c.cargar(cargando % 14); } }
    }
    // Las cajas anchas y las tumbadas vuelven a la forma normal al abrirse.
    const j = juegos[mod(c.hueco)], cerrada = 1 - Math.min(1, ab * 1.6);
    c.dentro.scale.x = ESCALA * mezcla(1, j.ancho ?? 1, cerrada);
    c.dentro.rotation.z = j.apaisado ? -(Math.PI / 2) * cerrada : 0;
    c.tapa.rotation.y = -Math.min(1, ab * 1.25) * 2.85;
    c.sacar(Math.max(0, (ab - 0.3) / 0.7));
  }

  // ---------- Gestos ----------
  const lienzo = render.domElement, rayo = new T.Raycaster();
  let arrastre = null, giro = 0, temporizador;
  const enPantalla = (e) => new T.Vector2((e.clientX / ancho) * 2 - 1, 1 - (e.clientY / alto) * 2);
  const dentroDe = (o, grupo) => { while (o && o !== grupo) o = o.parent; return !!o; };
  const tocada = (e) => {
    rayo.setFromCamera(enPantalla(e), camara);
    const h = rayo.intersectObjects(cajas.filter((c) => c.raiz.visible).map((c) => c.raiz), true)[0];
    const caja = h && cajas.find((c) => dentroDe(h.object, c.raiz));
    return caja && { caja, casete: dentroDe(h.object, caja.casete) };
  };
  lienzo.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    lienzo.setPointerCapture(e.pointerId); e.preventDefault();
    arrastre = { x: e.clientX, desde: meta, movido: false, v: 0, ux: e.clientX, ut: e.timeStamp };
  });
  lienzo.addEventListener('pointermove', (e) => {
    if (!arrastre) { if (e.pointerType === 'mouse') lienzo.style.cursor = tocada(e) ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - arrastre.x;
    if (!arrastre.movido && Math.abs(dx) < 6) return;
    if (!arrastre.movido) { arrastre.movido = true; abrir(false); lienzo.style.cursor = 'grabbing'; }
    const porDisco = (paso3d / visible) * ancho;
    const dt = Math.max(1, e.timeStamp - arrastre.ut);
    arrastre.v = mezcla(arrastre.v, -(e.clientX - arrastre.ux) / porDisco / dt, 0.4);
    arrastre.ux = e.clientX; arrastre.ut = e.timeStamp;
    meta = arrastre.desde - dx / porDisco;
    mostrar(mod(Math.round(meta)));
  });
  const soltar = (e) => {
    if (!arrastre) return;
    const a = arrastre; arrastre = null; lienzo.style.cursor = 'grab';
    if (a.movido) {
      const impulso = e.timeStamp - a.ut > 90 ? 0 : a.v * 260;
      let n = Math.round(meta + Math.max(-4, Math.min(4, impulso)));
      if (n === a.desde && Math.abs(meta - a.desde) > 0.18) n += Math.sign(meta - a.desde);
      ir(n);
    } else if (e.type === 'pointerup') {
      const t = tocada(e);
      if (!t) abrir(false);
      else if (t.caja.hueco !== Math.round(meta)) ir(t.caja.hueco);
      else if (abierta && t.casete && juegos[actual].video) verVideo();
      else abrir(!abierta);
    }
  };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);
  // El giro sigue al ratón por toda la ventana, también sobre los botones.
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { const p = enPantalla(e); puntero.x = p.x; puntero.y = -p.y; } });
  document.documentElement.addEventListener('pointerleave', () => { puntero.x = puntero.y = 0; });
  lienzo.addEventListener('wheel', (e) => {
    e.preventDefault();
    const bruto = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    giro = bruto * (e.deltaMode ? 30 : 1);
    if (abierta) abrir(false);
    meta += Math.max(-0.6, Math.min(0.6, giro / 420));
    mostrar(mod(Math.round(meta)));
    clearTimeout(temporizador);
    // Al parar la rueda, sigue hacia donde iba en vez de volver atrás.
    const sentido = Math.sign(giro);
    temporizador = setTimeout(() => { if (!arrastre) ir(Math.round(meta + sentido * 0.32)); }, 110);
  }, { passive: false });

  // ---------- Bucle ----------
  // Muelle con amortiguación crítica: arranca y frena sin tirones, conserva el impulso y no rebota.
  let vel = 0;
  function mover(dt) {
    if (quieto.matches) { pos = meta; vel = 0; return; }
    const w = arrastre ? 24 : 5.6, x = pos - meta, c = (vel + w * x) * dt, e = Math.exp(-w * dt);
    pos = meta + (x + c) * e; vel = (vel - w * c) * e;
    if (!arrastre && Math.abs(pos - meta) < 1e-4 && Math.abs(vel) < 1e-3) { pos = meta; vel = 0; }
  }
  let antes = 0, t = 0, paso_t = 0, cargando = 0, pintado = 0;
  alAbrir = () => { cargando = pintado = 0; };
  repartir(POOL);
  document.body.classList.add('lista');
  render.setAnimationLoop((ms) => {
    if ($('video').open) return; // el vídeo tapa la escena
    paso_t = Math.min(0.05, (ms - antes) / 1000 || 0.016); antes = ms; t += paso_t;
    const k = (v) => (quieto.matches ? 1 : 1 - Math.exp(-paso_t * v));
    mover(paso_t);
    apertura += ((abierta ? 1 : 0) - apertura) * k(5);
    puntero.sx += (puntero.x - puntero.sx) * k(6); puntero.sy += (puntero.y - puntero.sy) * k(6);
    foco.position.set(-3 + puntero.sx * 6, 5 - puntero.sy * 5, 7);
    repartir(2);
    cajas.forEach((c) => colocar(c, t));
    render.render(escena, camara);
  });
}
