import sharp from 'sharp';
import fs from 'node:fs';
const esercizi = JSON.parse(fs.readFileSync('lavorazione/esercizi.json','utf8'));
let ok=0, ko=[];
for (const e of esercizi) {
  const src = `lavorazione/schemi/${e.id}.png`;
  if (!fs.existsSync(src)) { ko.push(e.id); continue; }
  await sharp(src).resize({width:1100,withoutEnlargement:true}).webp({quality:80}).toFile(`public/schemi/${e.id}.webp`);
  await sharp(src).resize({width:440,withoutEnlargement:true}).webp({quality:72}).toFile(`public/schemi/thumb/${e.id}.webp`);
  ok++;
}
console.log('convertite:',ok,'| mancanti:',ko.length, ko.slice(0,5));
