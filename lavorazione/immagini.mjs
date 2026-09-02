import sharp from 'sharp';
import fs from 'node:fs';

/* Le slide hanno un banner CSI in fondo e margini bianchi larghi: a dimensione
   miniatura il banner e' l'unica cosa che si legge, e rende tutte le card
   identiche. Qui si taglia il fondo e si ritaglia sullo schema. */
const TAGLIO_BASSO = 0.135;   // banner CSI
const TAGLIO_ALTO  = 0.02;

const esercizi = JSON.parse(fs.readFileSync('esercizi.json', 'utf8'));
let ok = 0;

for (const e of esercizi) {
  const src = `schemi/${e.id}.png`;
  if (!fs.existsSync(src)) continue;

  const { width, height } = await sharp(src).metadata();
  const top = Math.round(height * TAGLIO_ALTO);
  const area = {
    left: 0,
    top,
    width,
    height: Math.round(height * (1 - TAGLIO_BASSO - TAGLIO_ALTO)),
  };

  await sharp(src).extract(area).resize({ width: 1100, withoutEnlargement: true })
    .webp({ quality: 82 }).toFile(`../public/schemi/${e.id}.webp`);

  // la miniatura tiene solo la fascia centrale, dove sta il disegno
  await sharp(src).extract(area).resize({ width: 560, withoutEnlargement: true })
    .webp({ quality: 74 }).toFile(`../public/schemi/thumb/${e.id}.webp`);
  ok++;
}
console.log('immagini rigenerate:', ok);
