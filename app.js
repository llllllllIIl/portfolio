// Collega la pagina alla macchina 3D: lo scorrimento e i pulsanti decidono, macchina.js disegna.
// Senza JavaScript o senza WebGL la pagina resta completa, con le schermate al posto della macchina.

const radice = document.documentElement;
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const largo = matchMedia('(min-width: 901px) and (min-height: 560px)');
const rampa = (n, da, a) => Math.min(1, Math.max(0, (n - da) / (a - da)));

const scene = Array.from(document.querySelectorAll('[data-scena]'), el => ({
  el,
  tipo: el.dataset.scena,
  tinta: getComputedStyle(el).getPropertyValue('--tinta').trim(),
  lato: Number(el.dataset.lato),
  lampade: Number(el.dataset.lampade),
  posto: el.querySelector('.posto'),
  titolo: el.querySelector('h1, h2, h3'),
  pulsante: el.querySelector('.toggle'),
  bottoni: Array.from(el.querySelectorAll('[data-strato]')),
  aMano: null,       // apertura scelta con pulsante o cursore (null: decide lo scorrimento)
  strato: undefined, // strato scelto con un tocco (undefined: decide lo scorrimento)
}));
const cursore = document.querySelector('#apri');
const percorso = document.querySelector('#percorso');

function haWebGL() {
  try { return Boolean(document.createElement('canvas').getContext('webgl2')); } catch { return false; }
}

async function avviaMacchina() {
  radice.classList.add('con3d');
  const { creaMacchina, foto, scritta } = await import('./macchina.js');
  await Promise.all([document.fonts.load('800 40px "Anybody"'), document.fonts.load('600 40px "Atkinson Next"')]);
  const tela = document.querySelector('#macchina');
  const macchina = creaMacchina(tela);
  const { voglio } = macchina;
  const nome = scritta(['Ebrima', 'Jobe'], 'Sviluppatore junior, Conegliano');
  const immagini = new Map(scene.map(s => [s,
    s.tipo === 'apertura' || s.tipo === 'intro' ? nome
      : s.tipo === 'contatti' ? scritta(['Ci', 'sentiamo?'], 'ebr83027@gmail.com')
        : foto(s.el.dataset.schermo)]));

  let attiva = null, giri = 0, ultimo = 0, inCorso = false;

  // La scena attiva è quella al centro dello schermo
  function scegli() {
    const mezzo = innerHeight / 2;
    let migliore = scene[0], minima = Infinity;
    for (const s of scene) {
      if (!s.posto.offsetParent) continue; // sul telefono l'introduzione non ha la macchina
      const r = (largo.matches ? s.el : s.posto).getBoundingClientRect();
      const d = Math.max(r.top - mezzo, mezzo - r.bottom, 0) + (largo.matches ? 0 : Math.abs((r.top + r.bottom) / 2 - mezzo) / 1000);
      if (d < minima) { minima = d; migliore = s; }
    }
    return migliore;
  }

  function cambia(nuova) {
    const prima = attiva;
    if (prima) { prima.aMano = null; prima.strato = undefined; }
    attiva = nuova;
    if (prima && !calmo.matches && immagini.get(prima) !== immagini.get(nuova)) giri += Math.sign(scene.indexOf(nuova) - scene.indexOf(prima));
    macchina.mostra(immagini.get(nuova), nuova.lampade);
    voglio.colore = nuova.tinta;
    document.body.style.backgroundColor = nuova.tinta;
  }

  function leggi() {
    const s = scegli(), H = innerHeight;
    if (s !== attiva) cambia(s);
    const r = s.el.getBoundingClientRect(), q = s.posto.getBoundingClientRect();
    let apri = 0, strato = null, deriva = 0;

    if (s.tipo === 'intro') apri = calmo.matches ? 0 : 0.3 * rampa(-r.top, -H * 0.5, 0);
    if (s.tipo === 'progetto') {
      if (calmo.matches) apri = 1;
      else if (largo.matches) {
        const p = -r.top / (r.height - H);
        apri = rampa(p, 0.08, 0.38) * (1 - rampa(p, 1.02, 1.2));
        if (p > 0.42 && p < 1.02) strato = 3 - Math.min(3, Math.floor((p - 0.42) / 0.145));
        deriva = (p - 0.5) * 0.3;
      } else apri = rampa(H * 0.74 - (q.top + q.height / 2), 0, H * 0.24);
    } else if (s.tipo === 'contatti' && !calmo.matches) {
      apri = 1 - rampa(H - r.top, H * 0.55, Math.min(r.height, H) - 6);
    }
    if (s.aMano !== null) apri = s.aMano;
    if (s.strato !== undefined) strato = s.strato;

    voglio.apertura = apri;
    voglio.strato = strato;
    voglio.giro = -s.lato * (0.42 + 0.26 * apri) + deriva + giri * Math.PI * 2;
    voglio.cx = q.left + q.width / 2;
    const ferma = largo.matches && !calmo.matches;
    const conCursore = s.tipo === 'apertura'; // in apertura lascia posto al cursore
    voglio.cy = ferma ? H * (conCursore ? 0.46 : 0.5) : q.top + q.height * (conCursore ? 0.44 : 0.5);
    voglio.l = q.width;
    voglio.a = (ferma ? H * 0.88 : q.height * 0.92) * (conCursore ? 0.84 : 1);
    // Sul telefono la macchina scorre con la pagina: la si sposta senza ritardo
    if (!ferma) macchina.salta();

    if (s.pulsante) s.pulsante.textContent = apri > 0.5 ? 'Rimonta' : 'Smonta';
    for (const b of s.bottoni) b.setAttribute('aria-pressed', String(Number(b.dataset.strato) === strato));
    sveglia();
  }

  function fotogramma(ora) {
    const dt = Math.min(0.05, (ora - ultimo) / 1000 || 0.016);
    ultimo = ora;
    const p = percorso.getBoundingClientRect();
    const coperta = p.top <= 0 && p.bottom >= innerHeight;
    const muove = !coperta && macchina.passo(dt, calmo.matches);
    attiva.titolo.style.setProperty('--e', Math.min(1, macchina.stato.apertura).toFixed(3));
    inCorso = muove;
    if (muove) requestAnimationFrame(fotogramma);
  }
  function sveglia() {
    if (inCorso) return;
    inCorso = true;
    ultimo = performance.now();
    requestAnimationFrame(fotogramma);
  }

  let attesa = false;
  const piuTardi = () => {
    if (attesa) return;
    attesa = true;
    requestAnimationFrame(() => { attesa = false; leggi(); });
  };
  addEventListener('scroll', piuTardi, { passive: true });
  addEventListener('resize', () => { macchina.misura(); piuTardi(); });
  tela.addEventListener('webglcontextlost', () => radice.classList.remove('con3d'));

  // Pulsanti, cursore e tocchi
  function scegliStrato(s, n) {
    s.strato = voglio.strato === n ? null : n;
    s.aMano = 1;
    leggi();
  }
  for (const s of scene) {
    if (s.pulsante) {
      s.pulsante.hidden = false;
      s.pulsante.addEventListener('click', () => { s.aMano = voglio.apertura > 0.5 ? 0 : 1; s.strato = null; leggi(); });
    }
    for (const b of s.bottoni) b.addEventListener('click', () => {
      const q = s.posto.getBoundingClientRect();
      if (q.bottom < innerHeight * 0.3) s.posto.scrollIntoView({ block: 'start' });
      if (s !== attiva) cambia(s);
      scegliStrato(s, Number(b.dataset.strato));
    });
  }
  cursore.parentElement.hidden = false;
  cursore.addEventListener('input', () => { scene[0].aMano = Number(cursore.value) / 100; leggi(); });

  document.addEventListener('click', ev => {
    if (!attiva.bottoni.length || voglio.apertura < 0.5 || ev.target.closest('a, button, input, .copy, #percorso')) return;
    const n = macchina.colpito(ev.clientX, ev.clientY);
    if (n !== null) scegliStrato(attiva, n);
  });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', ev => {
      if (calmo.matches) return;
      voglio.mx = ev.clientX / innerWidth * 2 - 1;
      voglio.my = ev.clientY / innerHeight * 2 - 1;
      sveglia();
    });
  }

  leggi();
  macchina.salta();
}

if (haWebGL()) {
  avviaMacchina().catch(errore => {
    console.error(errore);
    radice.classList.remove('con3d');
  });
}

// Copia dell'indirizzo email
const copia = document.querySelector('#copia');
const esito = document.querySelector('#esito');
if (navigator.clipboard) {
  copia.hidden = false;
  copia.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('ebr83027@gmail.com');
      esito.textContent = 'Indirizzo copiato: ebr83027@gmail.com';
    } catch {
      esito.textContent = 'Il browser ha bloccato la copia. L\'indirizzo è ebr83027@gmail.com';
    }
  });
}
