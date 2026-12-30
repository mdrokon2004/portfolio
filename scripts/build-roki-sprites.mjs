// Packs the Kibo artwork (MIT, see public/sprites/roki/LICENSE.txt) into small sheets for Roki.
// Run: node scripts/build-roki-sprites.mjs <folder holding kibo-directions.png and kibo-reactions.png>
import path from "node:path";
import fs from "node:fs";
import sharp from "sharp";

const src = process.argv[2];
if (!src) throw new Error("Pass the folder that holds the original Kibo sheets.");
const out = path.join(process.cwd(), "public", "sprites", "roki");
fs.mkdirSync(out, { recursive: true });

const CELL = 360; // size of one picture in the original 3 x 3 sheet
const CROP = { left: 58, top: 54, size: 250 }; // the part of it the character uses
const SIZE = 216;

async function cut(sheet, i) {
  return sharp(path.join(src, sheet))
    .extract({
      left: (i % 3) * CELL + CROP.left,
      top: Math.floor(i / 3) * CELL + CROP.top,
      width: CROP.size,
      height: CROP.size,
    })
    .resize(SIZE, SIZE)
    .png()
    .toBuffer();
}

for (const name of ["directions", "reactions"]) {
  const cells = await Promise.all(Array.from({ length: 9 }, (_, i) => cut(`kibo-${name}.png`, i)));
  const file = path.join(out, `${name}.webp`);
  await sharp({ create: { width: SIZE * 3, height: SIZE * 3, channels: 4, background: "#00000000" } })
    .composite(cells.map((input, i) => ({ input, left: (i % 3) * SIZE, top: Math.floor(i / 3) * SIZE })))
    .webp({ quality: 70, alphaQuality: 80, effort: 6 })
    .toFile(file);
  console.log(file, `${Math.round(fs.statSync(file).size / 1024)} KB`);
}
await sharp(await cut("kibo-directions.png", 4)).resize(96, 96).webp({ quality: 86 }).toFile(path.join(out, "head.webp"));
