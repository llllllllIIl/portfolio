// La macchina in 3D: un computer inventato, costruito pezzo per pezzo con forme semplici.
// app.js decide che cosa mostrare (oggetto "voglio"); qui si costruisce, si anima e si disegna.
import * as T from './lib/three.js';

const INCHIOSTRO = '#16211f', BIANCO = '#f4f1e8', BLU = '#2950c4', VERDE = '#0b7a5e', ROSSO = '#c23a22', GIALLO = '#ffb700';
const L = 4.4, A = 3.9;                       // larghezza e altezza della macchina
const PAVIMENTO = -A / 2 - 0.14;

const plastica = (color, roughness = 0.42) => new T.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.25, clearcoatRoughness: 0.4 });
const metallo = (color, roughness = 0.24) => new T.MeshStandardMaterial({ color, metalness: 1, roughness });

// Rettangolo con angoli tondi: serve per il guscio, la cornice e i loro fori
function rettangolo(l, a, r, x = 0, y = 0, Tipo = T.Shape) {
  const s = new Tipo(), dx = l / 2 - r, dy = a / 2 - r, q = Math.PI / 2;
  s.moveTo(x - dx, y - a / 2);
  s.absarc(x + dx, y - dy, r, -q, 0);
  s.absarc(x + dx, y + dy, r, 0, q);
  s.absarc(x - dx, y + dy, r, q, 2 * q);
  s.absarc(x - dx, y - dy, r, 2 * q, 3 * q);
  return s;
}

function pezzo(geometria, materiale, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geometria, materiale);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

// Un cilindro nasce in piedi: qui serve girato verso chi guarda
const tondo = (r, h, lati = 48) => new T.CylinderGeometry(r, r, h, lati).rotateX(Math.PI / 2);
const scatola = (l, a, p, r = 0.05) => new T.RoundedBoxGeometry(l, a, p, 3, r);

// Tante copie della stessa forma con una sola chiamata alla scheda video
function copie(geometria, materiale, posizioni) {
  const m = new T.InstancedMesh(geometria, materiale, posizioni.length), o = new T.Object3D();
  posizioni.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.castShadow = m.receiveShadow = true;
  return m;
}

function disegno(l, a, dipingi) {
  const c = document.createElement('canvas');
  c.width = l; c.height = a;
  dipingi(c.getContext('2d'), l, a);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* ---------- I pezzi, da davanti a dietro ---------- */

function cornice() {
  const g = new T.Group();
  const forma = rettangolo(L, A, 0.42);
  forma.holes.push(rettangolo(3.62, 2.26, 0.14, 0, 0.52, T.Path));
  for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) {
    const foro = new T.Path();
    foro.absarc(-1.62 + c * 0.19, -1.55 + r * 0.19, 0.088, 0, Math.PI * 2);
    forma.holes.push(foro);
  }
  g.add(pezzo(new T.ExtrudeGeometry(forma, { depth: 0.24, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 5, curveSegments: 14 }), plastica(BIANCO)));
  const manopola = new T.Group();
  manopola.position.set(1.42, -1.27, 0.42);
  manopola.add(pezzo(tondo(0.36, 0.3, 64), plastica(ROSSO, 0.35)), pezzo(scatola(0.07, 0.26, 0.04, 0.015), plastica(BIANCO), 0, 0.18, 0.15));
  g.add(manopola);
  g.add(pezzo(tondo(0.13, 0.16), plastica(BLU, 0.35), 0.38, -1.27, 0.35), pezzo(tondo(0.13, 0.16), plastica(VERDE, 0.35), 0.74, -1.27, 0.35));
  g.userData.manopola = manopola;
  return g;
}

function schermo() {
  const g = new T.Group();
  g.add(pezzo(scatola(3.86, 2.5, 0.16), plastica(INCHIOSTRO, 0.5), 0, 0.52, 0));
  const immagine = new T.Mesh(new T.PlaneGeometry(3.68, 2.3), new T.MeshBasicMaterial({ toneMapped: false }));
  immagine.position.set(0, 0.52, 0.085);
  const vetro = new T.Mesh(new T.PlaneGeometry(3.68, 2.3), new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.07, roughness: 0.05, clearcoat: 1 }));
  vetro.position.set(0, 0.52, 0.1);
  g.add(immagine, vetro);
  g.userData.immagine = immagine;
  return g;
}

// Regole: la scheda con il processore
function scheda() {
  const g = new T.Group();
  const piste = disegno(1024, 892, (c, l, a) => {
    c.fillStyle = BLU; c.fillRect(0, 0, l, a);
    c.lineWidth = 5; c.strokeStyle = '#7f9cf7'; c.lineJoin = 'round';
    for (let i = 0; i < 15; i++) {            // piste a 45 gradi che partono dal processore
      const y = 250 + i * 26, s = i < 8 ? -1 : 1, d = Math.abs(i - 7.5) * 24;
      for (const v of [-1, 1]) {
        c.beginPath(); c.moveTo(l / 2 + v * 130, y); c.lineTo(l / 2 + v * 190, y);
        c.lineTo(l / 2 + v * (190 + d), y + s * d); c.lineTo(l / 2 + v * 470, y + s * d); c.stroke();
      }
    }
    c.fillStyle = '#ffcf57';
    for (let i = 0; i < 30; i++) { c.fillRect(36 + i * 32, a - 40, 18, 30); c.fillRect(36 + i * 32, 12, 18, 16); }
  });
  g.add(pezzo(scatola(3.9, 3.4, 0.09, 0.04), plastica(BLU)));
  const faccia = pezzo(new T.PlaneGeometry(3.8, 3.3), new T.MeshStandardMaterial({ map: piste, roughness: 0.45 }), 0, 0, 0.05);
  faccia.castShadow = false;
  g.add(faccia);
  g.add(pezzo(scatola(1.3, 1.3, 0.09, 0.03), plastica('#1b2b2a'), 0, 0.1, 0.09), pezzo(scatola(1.02, 1.02, 0.14, 0.05), metallo('#dfe4e6'), 0, 0.1, 0.16));
  g.add(copie(scatola(0.56, 0.34, 0.12, 0.03), plastica('#1b2b2a', 0.55), [[-1.4, 0.95, 0.1], [-1.4, 0.35, 0.1], [1.4, 0.95, 0.1], [1.4, 0.35, 0.1], [-1.4, -0.95, 0.1]]));
  g.add(copie(tondo(0.1, 0.24, 24), metallo('#e9edef'), [[1.05, -0.95, 0.17], [1.32, -0.95, 0.17], [1.59, -0.95, 0.17], [1.05, -1.22, 0.17], [1.32, -1.22, 0.17], [1.59, -1.22, 0.17]]));
  g.add(copie(scatola(0.05, 0.72, 0.22, 0.02), metallo(GIALLO, 0.35), Array.from({ length: 8 }, (_, i) => [-0.52 + i * 0.15, -1.05, 0.15])));
  return g;
}

// Dati: due dischi lucidi e i banchi di memoria
function archivio() {
  const g = new T.Group();
  g.add(pezzo(scatola(3.9, 3.4, 0.14, 0.06), plastica(VERDE)));
  for (const y of [0.78, -0.82]) {
    g.add(pezzo(tondo(0.76, 0.1, 72), metallo('#eef2f3', 0.1), -0.98, y, 0.15), pezzo(tondo(0.2, 0.16), metallo('#aeb8ba', 0.3), -0.98, y, 0.18));
    const braccio = pezzo(scatola(0.92, 0.12, 0.05, 0.02), plastica(INCHIOSTRO), -0.33, y - 0.36, 0.24);
    braccio.rotation.z = -0.62;
    g.add(braccio, pezzo(tondo(0.15, 0.22), plastica(GIALLO), 0.02, y - 0.62, 0.17));
  }
  const banchi = [0.62, 1.0, 1.38, 1.76].map(x => [x - 0.06, 0, 0.26]);
  g.add(copie(scatola(0.09, 2.9, 0.4, 0.02), plastica('#0d4c3c'), banchi));
  g.add(copie(scatola(0.14, 0.4, 0.24, 0.02), plastica('#1b2b2a', 0.55), banchi.flatMap(([x, , z]) => [-1.15, -0.58, 0, 0.58, 1.15].map(y => [x, y, z + 0.03]))));
  return g;
}

// Controlli: una lampada per ogni test, tre interruttori, una serratura
const LAMPADE = 392;
// Fino a 160 test le lampade sono grandi, poi si stringono per starci tutte
function postoLampada(i, tante) {
  return tante ? [-1.63 + (i % 28) * 0.1208, 1.38 - Math.floor(i / 28) * 0.1535, 0.12]
    : [-1.6 + (i % 20) * 0.1685, 1.31 - Math.floor(i / 20) * 0.265, 0.13];
}
function pannello() {
  const g = new T.Group();
  g.add(pezzo(scatola(3.9, 3.4, 0.16, 0.06), plastica(ROSSO)), pezzo(scatola(3.5, 2.24, 0.06, 0.03), plastica('#3b1009', 0.6), 0, 0.38, 0.09));
  const posti = Array.from({ length: LAMPADE }, (_, i) => postoLampada(i, false));
  const lampade = copie(new T.SphereGeometry(0.058, 14, 10), new T.MeshBasicMaterial({ toneMapped: false }), posti);
  lampade.castShadow = false;
  g.add(lampade);
  g.add(copie(scatola(0.34, 0.5, 0.06, 0.03), plastica(INCHIOSTRO), [[-1.45, -1.18, 0.1], [-0.95, -1.18, 0.1], [-0.45, -1.18, 0.1]]));
  g.add(copie(scatola(0.13, 0.22, 0.24, 0.04), plastica(BIANCO), [[-1.45, -1.08, 0.2], [-0.95, -1.08, 0.2], [-0.45, -1.28, 0.2]]));
  g.add(pezzo(tondo(0.32, 0.14), metallo('#dfe4e6'), 1.35, -1.18, 0.14), pezzo(scatola(0.07, 0.3, 0.05, 0.02), plastica(INCHIOSTRO), 1.35, -1.18, 0.2));
  g.userData.lampade = lampade;
  return g;
}

function guscio() {
  const g = new T.Group(), bianco = plastica(BIANCO), nero = plastica(INCHIOSTRO, 0.55);
  const forma = rettangolo(L, A, 0.42);
  forma.holes.push(rettangolo(L - 0.34, A - 0.34, 0.3, 0, 0, T.Path));
  g.add(pezzo(new T.ExtrudeGeometry(forma, { depth: 1.9, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 5, curveSegments: 14 }), bianco));
  g.add(pezzo(new T.ExtrudeGeometry(rettangolo(L - 0.3, A - 0.3, 0.3), { depth: 0.12, bevelEnabled: false }), bianco));
  for (const v of [-1, 1]) g.add(copie(scatola(0.06, 1.7, 0.08, 0.02), nero, Array.from({ length: 6 }, (_, i) => [v * (L / 2 + 0.03), 0.3, 0.45 + i * 0.2])));
  g.add(copie(new T.CylinderGeometry(0.2, 0.16, 0.14, 32), nero, [[-1.6, -A / 2 - 0.09, 0.4], [1.6, -A / 2 - 0.09, 0.4], [-1.6, -A / 2 - 0.09, 1.6], [1.6, -A / 2 - 0.09, 1.6]]));
  const maniglia = pezzo(new T.TorusGeometry(0.95, 0.11, 20, 48, Math.PI), nero, 0, A / 2 + 0.02, 0.95);
  maniglia.scale.y = 0.5;
  g.add(maniglia);
  return g;
}

/* ---------- La scena ---------- */

export function creaMacchina(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;

  const scena = new T.Scene();
  const riflessi = new T.PMREMGenerator(renderer);
  scena.environment = riflessi.fromScene(new T.RoomEnvironment(), 0.04).texture;
  scena.environmentIntensity = 0.62;
  const cielo = new T.HemisphereLight('#ffffff', GIALLO, 0.9);
  const sole = new T.DirectionalLight('#fff6e4', 2.6);
  sole.position.set(-5, 9, 7);
  sole.castShadow = true;
  sole.shadow.mapSize.set(2048, 2048);
  sole.shadow.radius = 5;
  sole.shadow.normalBias = 0.03;
  Object.assign(sole.shadow.camera, { left: -8, right: 8, top: 9, bottom: -8, near: 1, far: 30 });
  scena.add(cielo, sole);
  const terra = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new T.ShadowMaterial({ color: INCHIOSTRO, opacity: 0.24 }));
  terra.position.y = PAVIMENTO;
  terra.receiveShadow = true;
  scena.add(terra);

  const macchina = new T.Group();
  macchina.rotation.order = 'YXZ';            // prima gira sul posto, poi si corica
  scena.add(macchina);

  // z: posto da montata. via: quanto si allontana da smontata. strato: lo stesso numero usato nella pagina.
  const pezzi = [
    { g: cornice(), z: 0.86, via: 3.1, strato: 3 },
    { g: schermo(), z: 0.74, via: 2.35, strato: 3 },
    { g: scheda(), z: 0.42, via: 1.1, strato: 2 },
    { g: archivio(), z: -0.02, via: 0, strato: 1 },
    { g: pannello(), z: -0.5, via: -1.1, strato: 0 },
    { g: guscio(), z: -1.08, via: -2.1, strato: -1 },
  ].map(p => ({ ...p, fuori: 0 }));
  for (const p of pezzi) { macchina.add(p.g); p.g.userData.strato = p.strato; }
  const { immagine } = pezzi[1].g.userData, { lampade } = pezzi[4].g.userData, { manopola } = pezzi[0].g.userData;

  const camera = new T.PerspectiveCamera(24, 1, 1, 200);
  const stato = { apertura: 1.25, giro: -0.4, mx: 0, my: 0, cx: 0, cy: 0, l: 1, a: 1 };
  const voglio = { apertura: 0, giro: -0.4, mx: 0, my: 0, cx: 0, cy: 0, l: 1, a: 1, strato: null, colore: GIALLO };
  const colore = new T.Color(GIALLO), meta = new T.Color();
  let prossimo = null, daDisegnare = true, W = 1, H = 1, tempo = 0;

  function accendi(n) {
    const accesa = new T.Color('#ffe9a8'), spenta = new T.Color('#7a2a1b'), tante = n > 160, o = new T.Object3D();
    o.scale.setScalar(tante ? 0.76 : 1);
    lampade.count = tante ? LAMPADE : 160;
    for (let i = 0; i < lampade.count; i++) {
      o.position.set(...postoLampada(i, tante));
      o.updateMatrix();
      lampade.setMatrixAt(i, o.matrix);
      lampade.setColorAt(i, i < n ? accesa : spenta);
    }
    lampade.instanceMatrix.needsUpdate = lampade.instanceColor.needsUpdate = true;
    lampade.computeBoundingSphere();
  }

  function misura() {
    W = innerWidth; H = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(4e6 / (W * H))));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    daDisegnare = true;
  }

  // Un passo di animazione. Restituisce true finché qualcosa si muove.
  function passo(dt, subito) {
    tempo += dt;
    const k = subito ? 1 : 1 - Math.exp(-dt * (tempo < 2 ? 3.2 : 6.5)); // il primo montaggio è più lento
    let muove = daDisegnare;
    const verso = (o, chiave, valore, soglia) => {
      const d = valore - o[chiave];
      if (Math.abs(d) < soglia) { o[chiave] = valore; return; }
      o[chiave] += d * k; muove = true;
    };
    verso(stato, 'apertura', voglio.apertura, 5e-4);
    verso(stato, 'giro', voglio.giro, 5e-4);
    verso(stato, 'mx', voglio.mx, 1e-3); verso(stato, 'my', voglio.my, 1e-3);
    for (const c of ['cx', 'cy', 'l', 'a']) verso(stato, c, voglio[c], 0.2);
    for (const p of pezzi) verso(p, 'fuori', p.strato === voglio.strato ? 1 : 0, 1e-3);
    meta.set(voglio.colore);
    if (Math.abs(meta.r - colore.r) + Math.abs(meta.g - colore.g) + Math.abs(meta.b - colore.b) > 0.004) { colore.lerp(meta, k); muove = true; }

    // Lo schermo cambia a metà giro, quando è voltato dall'altra parte
    if (prossimo && Math.abs(voglio.giro - stato.giro) < Math.PI) {
      immagine.material.map = prossimo.immagine;
      immagine.material.needsUpdate = true;
      accendi(prossimo.lampade);
      prossimo = null; muove = true;
    }
    if (!muove) return false;
    daDisegnare = false;

    const e = stato.apertura, piega = Math.min(1, e);
    macchina.rotation.set(-1.02 * piega + stato.my * 0.1, stato.giro + stato.mx * 0.22, 0);
    macchina.position.y = 1.9 * piega;
    for (const p of pezzi) {
      p.g.position.set(0, -1.45 * p.fuori * piega, p.z + p.via * e + 0.3 * p.fuori * piega);
    }
    manopola.rotation.z = -e * 4.2;
    cielo.groundColor.copy(colore);

    // La macchina sta dentro il riquadro (cx, cy, l, a) scelto dalla pagina
    const unita = Math.min(stato.l / (6 + 1.9 * piega), stato.a / (5.1 + 4.1 * piega));
    const distanza = H / (2 * Math.tan(camera.fov * Math.PI / 360) * Math.max(unita, 1));
    const alto = 0.2 + 0.24 * piega, mira = 0.1 + 1.75 * piega;
    camera.position.set(0, mira + Math.sin(alto) * distanza, Math.cos(alto) * distanza);
    camera.lookAt(0, mira, 0);
    camera.far = distanza + 60;
    camera.setViewOffset(W, H, W / 2 - stato.cx, H / 2 - stato.cy, W, H);
    renderer.render(scena, camera);
    return true;
  }

  // Quale strato c'è sotto il puntatore?
  const raggio = new T.Raycaster(), punto = new T.Vector2();
  function colpito(x, y) {
    punto.set(x / W * 2 - 1, 1 - y / H * 2);
    raggio.setFromCamera(punto, camera);
    let o = raggio.intersectObject(macchina, true)[0]?.object;
    while (o && o.userData.strato === undefined) o = o.parent;
    return o && o.userData.strato >= 0 ? o.userData.strato : null;
  }

  misura();
  return {
    stato, voglio, passo, misura, colpito,
    mostra(immagineNuova, quante) { prossimo = { immagine: immagineNuova, lampade: quante }; },
    salta() { for (const c of ['cx', 'cy', 'l', 'a']) stato[c] = voglio[c]; daDisegnare = true; },
  };
}

/* ---------- Le immagini dello schermo ---------- */

const caricatore = new T.TextureLoader();
export function foto(url) {
  const t = caricatore.load(url);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function scritta(righe, piccola) {
  return disegno(1600, 1000, (c, l, a) => {
    c.fillStyle = INCHIOSTRO; c.fillRect(0, 0, l, a);
    c.fillStyle = GIALLO; c.textBaseline = 'alphabetic';
    c.font = '800 330px "Anybody"';
    righe.forEach((r, i) => c.fillText(r, 100, 390 + i * 300, l - 280));
    c.fillStyle = '#ffffff'; c.font = '600 74px "Atkinson Next"';
    c.fillText(piccola, 108, 875, l - 216);
  });
}
