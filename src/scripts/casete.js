// El casete y su caja, en milímetros reales (caja de 70 × 109 × 17; casete de 100 × 64).
import * as T from 'three';
import { ARCOIRIS, pantallaDeCarga } from './spectrum.js';

export const ESCALA = 1 / 37.6;
const AN = 70, AL = 109, FO = 17, CAR_AN = 65, CAR_AL = 101;
const EJE = 21.25, Y_EJE = 3; // centros de las bobinas
const BISAGRA = [-AN / 2, -FO / 2 + 1];

const hoja = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// Pone la letra al tamaño pedido, o más pequeña si el texto no cabe en el ancho.
function ajustar(c, texto, tam, ancho) {
  c.font = `${tam}px "Geist Pixel"`;
  const w = c.measureText(texto).width;
  if (w > ancho) c.font = `${Math.floor((tam * ancho) / w)}px "Geist Pixel"`;
}

function rectangulo(forma, w, h, r, x = 0, y = 0) {
  const a = x - w / 2, b = y - h / 2;
  forma.moveTo(a + r, b); forma.lineTo(a + w - r, b); forma.absarc(a + w - r, b + r, r, -Math.PI / 2, 0);
  forma.lineTo(a + w, b + h - r); forma.absarc(a + w - r, b + h - r, r, 0, Math.PI / 2);
  forma.lineTo(a + r, b + h); forma.absarc(a + r, b + h - r, r, Math.PI / 2, Math.PI);
  forma.lineTo(a, b + r); forma.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5);
  return forma;
}
const agujero = (x, y, r) => { const p = new T.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };

// Carcasas de casete: de negras a claras, como las de la época.
const CARCASAS = ['#1c1c1e', '#e4e0d4', '#2b2b2e', '#8f9296', '#1c1c1e', '#c9c4b6'];

// Sube el contraste de la imagen un 15 %, igual que contrast(1.15) en CSS.
const CONTRASTE = 1.15;
function contrastar(material) {
  material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec3 tono = sRGBTransferOETF(vec4(diffuseColor.rgb, 1.0)).rgb;
      tono = clamp((tono - 0.5) * ${CONTRASTE.toFixed(2)} + 0.5, 0.0, 1.0);
      diffuseColor.rgb = sRGBTransferEOTF(vec4(tono, 1.0)).rgb;`);
  };
  return material;
}

export function crearTaller(anisotropia, reflejo) {
  const color = (e) => { const t = new T.CanvasTexture(e); t.colorSpace = T.SRGBColorSpace; t.anisotropy = anisotropia; return t; };
  const est = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.5, envMap: reflejo, envMapIntensity: 0.012, ...o });

  const eRayas = hoja(1024, 1024), cr = eRayas.getContext('2d');
  cr.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * 1024, y = Math.random() * 1024, a = Math.random() * 6.3, l = 20 + Math.random() ** 3 * 300;
    cr.strokeStyle = `rgba(255,255,255,${0.06 + Math.random() * 0.24})`; cr.lineWidth = 0.6 + Math.random() * 0.7;
    cr.beginPath(); cr.moveTo(x, y); cr.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 8, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); cr.stroke();
  }

  const M = {
    negro: est('#1b1b1e'),
    clara: est('#a9adb3', { transparent: true, opacity: 0.2, roughness: 0.15, depthWrite: false, envMapIntensity: 0.12 }),
    arista: new T.LineBasicMaterial({ color: '#d5d8de', transparent: true, opacity: 0.34, depthWrite: false }),
    brillo: est('#000', { roughness: 0.14, envMapIntensity: 0.018, emissive: '#fff', emissiveMap: color(eRayas), emissiveIntensity: 0.07, blending: T.AdditiveBlending, transparent: true, depthWrite: false }),
    papel: est('#e8e3d6', { roughness: 0.9, side: T.DoubleSide }),
    bobina: est('#e9e6dc', { roughness: 0.45 }),
    cinta: est('#2a1a14', { roughness: 0.28, envMapIntensity: 0.1 }),
    ventana: est('#1a1a1c', { transparent: true, opacity: 0.25, roughness: 0.1, envMapIntensity: 0.15, depthWrite: false }),
    tornillo: est('#9a9b9d', { metalness: 0.9, roughness: 0.35, envMapIntensity: 0.25 }),
  };
  const carcasas = CARCASAS.map((c) => est(c, { roughness: 0.55 }));

  const cuerpo = rectangulo(new T.Shape(), 100.4, 63.8, 2.5);
  const ventana = rectangulo(new T.Path(), 25, 10, 1.2, 0, Y_EJE);
  cuerpo.holes.push(agujero(-EJE, Y_EJE, 5.6), agujero(EJE, Y_EJE, 5.6), ventana);
  const etiqueta = rectangulo(new T.Shape(), 90, 43, 2, 0, 5.5);
  etiqueta.holes.push(rectangulo(new T.Path(), 62, 15, 7.4, 0, Y_EJE));
  const gEtiqueta = new T.ShapeGeometry(etiqueta, 12);
  { const p = gEtiqueta.attributes.position, uv = gEtiqueta.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 90 + 0.5, (p.getY(i) - 5.5) / 43 + 0.5); }
  const trapecio = new T.Shape([[-34, -31.9], [34, -31.9], [30.5, -18.5], [-30.5, -18.5]].map(([x, y]) => new T.Vector2(x, y)));
  trapecio.holes.push(agujero(-24, -27, 1.8), agujero(24, -27, 1.8), agujero(-11, -28, 1.4), agujero(11, -28, 1.4));
  const extruir = (f, d, bisel = 0.5) => new T.ExtrudeGeometry(f, { depth: d, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelOffset: -bisel, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, -d / 2);
  const aro = new T.Shape(); aro.absarc(0, 0, 5.4, 0, Math.PI * 2); aro.holes.push(agujero(0, 0, 4.3));
  const caja = (w, h, d) => new T.BoxGeometry(w, h, d);

  const G = {
    cuerpo: extruir(cuerpo, 7.8), trapecio: extruir(trapecio, 10.6), etiqueta: gEtiqueta, aro: extruir(aro, 7, 0),
    diente: caja(1.9, 1.1, 7), ventana: new T.PlaneGeometry(25, 10), rollo: new T.CylinderGeometry(1, 1, 4, 64).rotateX(Math.PI / 2),
    tornillo: new T.CircleGeometry(1.7, 20), ranura: new T.PlaneGeometry(2.6, 0.5), corazon: new T.CylinderGeometry(3.6, 3.9, 8, 24).rotateX(Math.PI / 2),
    caratula: new T.PlaneGeometry(CAR_AN, CAR_AL), lomo: new T.PlaneGeometry(CAR_AL, 12.6), frente: new T.PlaneGeometry(AN - 1, AL - 1),
    pantalla: new T.PlaneGeometry(61, 45.75),
  };

  function crear() {
    const raiz = new T.Group(), dentro = new T.Group(), tapa = new T.Group(), casete = new T.Group();
    raiz.add(dentro); dentro.scale.setScalar(ESCALA);
    const pon = (padre, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); padre.add(o); return o; };
    const pared = (padre, w, h, d, x, y, z) => {
      pon(padre, caja(w, h, d), M.clara, x, y, z).renderOrder = 3;
    };
    const contorno = (padre, w, h, d, x, y, z) => { const l = new T.LineSegments(new T.EdgesGeometry(caja(w, h, d)), M.arista); l.position.set(x, y, z); l.renderOrder = 4; padre.add(l); };

    // Bandeja negra con los dos ejes que sujetan las bobinas.
    pon(dentro, caja(AN - 2.4, AL - 2.4, 1.4), M.negro, 0.6, 0, -FO / 2 + 1);
    pon(dentro, caja(1.4, AL - 2.4, 11), M.negro, AN / 2 - 1.6, 0, -2.4);
    [1, -1].forEach((s) => pon(dentro, caja(AN - 8, 1.4, 9), M.negro, 2, s * (AL / 2 - 1.9), -3.2));
    [EJE, -EJE].forEach((y) => pon(dentro, G.corazon, M.negro, 0.7 - Y_EJE, y, -4.2));

    // Tapa transparente con la carátula; gira por el borde izquierdo, como un libro.
    tapa.position.set(BISAGRA[0], 0, BISAGRA[1]); dentro.add(tapa);
    const t = new T.Group(); t.position.set(-BISAGRA[0], 0, -BISAGRA[1]); tapa.add(t);
    pared(t, 1.1, AL, FO, -AN / 2 + 0.55, 0, 0);
    pared(t, 1.1, AL, 6, AN / 2 - 0.55, 0, FO / 2 - 3);
    [1, -1].forEach((s) => pared(t, AN - 2.2, 1.1, FO - 2, 0, s * (AL / 2 - 0.55), 1));
    contorno(t, AN, AL, FO, 0, 0, 0);
    pon(t, G.frente, M.brillo, 0, 0, FO / 2).renderOrder = 5;

    const mCaratula = contrastar(est('#fff', { roughness: 0.6 })), mLomo = contrastar(est('#fff', { roughness: 0.6 })), mEtiqueta = est('#fff', { roughness: 0.8 });
    pon(t, G.caratula, mCaratula, 0.4, 0, FO / 2 - 0.7);
    pon(t, G.caratula, est('#1a1a1c', { roughness: 0.9 }), 0.4, 0, FO / 2 - 0.9).rotation.y = Math.PI;
    const costado = pon(t, G.lomo, mLomo, -AN / 2 + 1.3, 0, 0.8); costado.rotation.set(0, -Math.PI / 2, 0); costado.rotateZ(-Math.PI / 2);

    // En el reverso de la carátula, la pantalla de carga.
    const ePantalla = hoja(320, 240), cPantalla = ePantalla.getContext('2d'), tPantalla = color(ePantalla);
    tPantalla.magFilter = T.NearestFilter;
    const pantalla = pon(t, G.pantalla, new T.MeshBasicMaterial({ map: tPantalla }), 0.4, 25, FO / 2 - 1.1); pantalla.rotation.y = Math.PI;

    // Casete, con las bobinas a la vista por la ventanilla.
    dentro.add(casete);
    const plastico = [pon(casete, G.cuerpo, carcasas[0]), pon(casete, G.trapecio, carcasas[0])];
    [1, -1].forEach((s) => {
      const cara = new T.Group(); if (s < 0) cara.rotation.y = Math.PI; casete.add(cara);
      pon(cara, G.etiqueta, mEtiqueta, 0, 0, 4.5);
      pon(cara, G.ventana, M.ventana, 0, Y_EJE, 4.1);
      [[-46, 28], [46, 28], [-46, -28], [46, -28], [0, -22]].forEach(([x, y], i) => {
        const z = i === 4 ? 5.85 : 4.45, o = pon(cara, G.tornillo, M.tornillo, x, y, z);
        const r = pon(o, G.ranura, M.negro, 0, 0, 0.03); r.rotation.z = i * 1.1; const q = pon(o, G.ranura, M.negro, 0, 0, 0.03); q.rotation.z = i * 1.1 + Math.PI / 2;
      });
    });
    const bobinas = [-1, 1].map((s) => {
      const b = new T.Group(); b.position.set(s * EJE, Y_EJE, 0); casete.add(b);
      pon(b, G.aro, M.bobina);
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, d = pon(b, G.diente, M.bobina, Math.cos(a) * 3.6, Math.sin(a) * 3.6, 0); d.rotation.z = a; }
      return b;
    });
    // Aros de cinta (huecos en el centro para que se vea el eje).
    [21, 13].forEach((r, i) => {
      const f = new T.Shape(); f.absarc(0, 0, r, 0, Math.PI * 2); f.holes.push(agujero(0, 0, 5.5));
      pon(casete, new T.ShapeGeometry(f, 48), M.cinta, (i ? 1 : -1) * EJE, Y_EJE, i ? 0.05 : 0);
    });

    const eLomo = hoja(1024, 128), eEtiqueta = hoja(900, 430);
    mLomo.map = color(eLomo); mEtiqueta.map = color(eEtiqueta);
    let juego;

    function vestir(j, i, textura, [fondo, tinta], lomo) {
      juego = j;
      mCaratula.map = textura; mCaratula.needsUpdate = true;
      plastico.forEach((p) => { p.material = carcasas[i % carcasas.length]; });

      let c = eLomo.getContext('2d');
      if (lomo) c.drawImage(lomo, 0, 0, 1024, 128);
      else { c.fillStyle = fondo; c.fillRect(0, 0, 1024, 128); c.fillStyle = tinta; c.textBaseline = 'middle';
        ajustar(c, j.titulo, 68, 640); c.fillText(j.titulo, 44, 68);
        ajustar(c, j.quien, 40, 270); c.textAlign = 'right'; c.fillText(j.quien, 980, 69); c.textAlign = 'left'; }
      mLomo.map.needsUpdate = true;

      c = eEtiqueta.getContext('2d');
      c.fillStyle = '#efeadd'; c.fillRect(0, 0, 900, 430);
      ARCOIRIS.forEach((k, n) => { c.fillStyle = k; c.fillRect(0, 366 + n * 16, 900, 16); });
      c.fillStyle = '#1b1a18'; c.textBaseline = 'alphabetic';
      ajustar(c, j.titulo, 80, 832); c.fillText(j.titulo, 34, 94);
      ajustar(c, j.quien, 34, 500); c.fillText(j.quien, 36, 346);
      ajustar(c, String(j.anio), 34, 200); c.textAlign = 'right'; c.fillText(String(j.anio), 864, 346); c.textAlign = 'left';
      ajustar(c, 'A', 60, 80); c.fillText('A', 44, 246);
      mEtiqueta.map.needsUpdate = true;
      cargar(0);
    }
    function cargar(s) { pantallaDeCarga(cPantalla, juego.titulo, s); tPantalla.needsUpdate = true; }

    // 0 = guardado en vertical dentro de la caja; 1 = fuera, apaisado y de cara.
    function sacar(a) {
      const s = a * a * (3 - 2 * a);
      casete.position.set(0.7 + 5 * s, -25 * s, -0.6 + 32 * s + Math.sin(s * Math.PI) * 14);
      casete.rotation.set(-0.12 * s, 0, (Math.PI / 2) * (1 - s) - 0.05 * s);
    }
    function girar(da) { bobinas[0].rotation.z -= da; bobinas[1].rotation.z -= da * 1.5; }
    return { raiz, dentro, tapa, casete, vestir, cargar, sacar, girar };
  }
  return { crear, color, anisotropia };
}
