# Portfolio di Ebrima Jobe

Sito statico: HTML, CSS e JavaScript, senza framework e senza risorse da altri siti.
Al centro c'è una macchina in 3D costruita con [three.js](https://threejs.org): scorrendo si smonta in quattro strati, gli stessi con cui è spiegato ogni progetto (schermata, regole, dati, controlli).

## Vederlo sul PC

```powershell
python -m http.server 8097 --bind 127.0.0.1 --directory "."
```

Poi apri http://127.0.0.1:8097. Aprire il file con un doppio clic non basta: i moduli JavaScript vogliono un server.

## File

| File | Contenuto |
|---|---|
| `index.html` | Testi e struttura |
| `style.css` | Colori e impaginazione. `--e` va da 0 (macchina montata) a 1 (smontata) e allarga i titoli |
| `app.js` | Decide che cosa mostrare: scorrimento, pulsanti, cursore, tocchi |
| `macchina.js` | Costruisce i pezzi in 3D, li anima e li disegna |
| `lib/three.js` | Solo le parti di three.js 0.188 che servono, unite con esbuild. Licenza MIT inclusa |
| `cv-ebrima-jobe.pdf` | Il CV pubblico: senza telefono, data di nascita e foto |
| `img/` | Schermate dei progetti, immagine di riserva, `anteprima.jpg` per i link condivisi |
| `font/` | Anybody e Atkinson Hyperlegible Next, licenze SIL OFL 1.1 incluse |

## Aggiungere un progetto

1. Metti la schermata in `img/` (1200 x 750, formato WebP).
2. Copia un blocco `<article class="progetto scena">` e cambia `id`, testi, `data-schermo`.
3. `data-lato` dice da che parte sta la macchina (`-1` sinistra, `1` destra), `data-lampade` quante luci si accendono: una per ogni test, al massimo 160.
4. In `style.css` aggiungi il colore: `#nome { --tinta: #7fdcb5; }`.

`app.js` e `macchina.js` non si toccano.

## Accessibilità e velocità

- Si usa tutto da tastiera, e i testi restano leggibili senza JavaScript o senza 3D.
- Con «riduci movimento» attivo nel sistema non partono giri né scorrimenti animati.
- La macchina si ridisegna solo quando qualcosa si muove.

## Uso delle AI

Il codice è stato scritto con Claude Code e controllato con prove automatiche nel browser.
