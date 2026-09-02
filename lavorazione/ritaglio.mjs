import sharp from "sharp";
import fs from "node:fs";

/* Le slide sono in gran parte bianco e testo: a dimensione miniatura si vedeva
   solo una macchia indistinta. Qui si cerca il rettangolo verde del campo e si
   ritaglia li' attorno, cosi' la miniatura mostra davvero il disegno.
   Se il verde non c'e' (o e' troppo sparso) si tiene la slide intera. */

async function riquadroCampo(src) {
  const { data, info } = await sharp(src)
    .resize({ width: 240 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;

  // il disegno e' l'unica parte a colori: il testo e' nero, il fondo bianco.
  // Il titolo pero' e' rosso, quindi la fascia in alto va esclusa, come il
  // banner CSI in fondo.
  const yMin = Math.round(h * 0.17);
  const yMax = Math.round(h * 0.86);

  let x0 = w, y0 = h, x1 = -1, y1 = -1, n = 0;
  for (let y = yMin; y < yMax; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * c;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      if (max - min > 28 && max > 70) {
        n++;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (n < w * h * 0.008 || x1 < 0) return null;
  return { x0: x0 / w, y0: y0 / h, x1: x1 / w, y1: y1 / h };
}

const esercizi = JSON.parse(fs.readFileSync("esercizi.json", "utf8"));
let ritagliate = 0, intere = 0;

for (const e of esercizi) {
  const src = `schemi/${e.id}.png`;
  if (!fs.existsSync(src)) continue;

  const { width, height } = await sharp(src).metadata();
  const r = await riquadroCampo(src);

  let area;
  if (r) {
    const m = 0.05; // un po' d'aria attorno al campo
    const left = Math.max(0, Math.round((r.x0 - m) * width));
    const top = Math.max(0, Math.round((r.y0 - m) * height));
    area = {
      left,
      top,
      width: Math.min(width - left, Math.round((r.x1 - r.x0 + 2 * m) * width)),
      height: Math.min(height - top, Math.round((r.y1 - r.y0 + 2 * m) * height)),
    };
    ritagliate++;
  } else {
    area = { left: 0, top: 0, width, height: Math.round(height * 0.86) };
    intere++;
  }

  await sharp(src)
    .extract(area)
    .resize({ width: 560, height: 380, fit: "cover", position: "centre" })
    .webp({ quality: 76 })
    .toFile(`../public/schemi/thumb/${e.id}.webp`);
}

console.log("miniature ritagliate sul campo:", ritagliate, "| intere:", intere);
