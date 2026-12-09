// Statik logo dosyalarını config/brand.ts'deki isimle üretir: npm run brand:assets
// Not: SVG içindeki metin "Manrope" fontuna dayanır. Baskı ve dış kullanım için dosyaları bir vektör
// programında açıp metni anahat (outline) haline getirin.
import fs from "node:fs";
import path from "node:path";

const src = fs.readFileSync(path.resolve("src/config/brand.ts"), "utf8");
const name = /name:\s*"([^"]+)"/.exec(src)?.[1] ?? "KIRILIM";
const suffix = /suffix:\s*"([^"]+)"/.exec(src)?.[1] ?? "STUDIO";
const C = { ivory: "#F0EEE8", carbon: "#20211F" };
const out = path.resolve("public/brand");
fs.mkdirSync(out, { recursive: true });

const symbol = (color, x = 0, y = 0, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${color}">
    <rect x="10" y="6" width="18" height="36" stroke-width="1.6"/>
    <path d="M20 15 L40 9 V35 L20 41 Z" stroke-width="1.6"/>
    <path d="M20 15 L28 12.6 V38.6 L20 41 Z" fill="${color}" stroke="none"/>
    <path d="M2 27 H20 L28 24 L46 31" stroke-width="1.2"/>
  </g>`;
const font = `font-family="Manrope, 'Helvetica Neue', Arial, sans-serif"`;
const svg = (w, h, body, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ""}${body}\n</svg>\n`;

const horizontal = (color) =>
  `${symbol(color, 0, 4, 1)}
  <text x="64" y="38" ${font} font-size="26" font-weight="500" letter-spacing="9" fill="${color}">${name}</text>
  <line x1="${64 + name.length * 26}" y1="16" x2="${64 + name.length * 26}" y2="42" stroke="${color}" stroke-width="1"/>
  <text x="${78 + name.length * 26}" y="34" ${font} font-size="11" font-weight="500" letter-spacing="4" fill="${color}">${suffix}</text>`;
const hw = 100 + name.length * 26 + suffix.length * 12;

const vertical = (color) =>
  `${symbol(color, 116, 0, 1.5)}
  <text x="150" y="132" text-anchor="middle" ${font} font-size="30" font-weight="500" letter-spacing="10" fill="${color}">${name}</text>
  <text x="150" y="160" text-anchor="middle" ${font} font-size="11" font-weight="500" letter-spacing="5" fill="${color}">${suffix}</text>`;

const word = (color) =>
  `<text x="0" y="34" ${font} font-size="32" font-weight="500" letter-spacing="11" fill="${color}">${name}</text>`;

const files = {
  "logo-horizontal-dark.svg": svg(hw, 56, horizontal(C.carbon)),
  "logo-horizontal-light.svg": svg(hw, 56, horizontal(C.ivory), C.carbon),
  "logo-horizontal-mono.svg": svg(hw, 56, horizontal("#000000")),
  "logo-vertical-dark.svg": svg(300, 176, vertical(C.carbon)),
  "logo-vertical-light.svg": svg(300, 176, vertical(C.ivory), C.carbon),
  "logo-vertical-mono.svg": svg(300, 176, vertical("#000000")),
  "wordmark-dark.svg": svg(name.length * 44, 44, word(C.carbon)),
  "wordmark-light.svg": svg(name.length * 44, 44, word(C.ivory), C.carbon),
  "wordmark-mono.svg": svg(name.length * 44, 44, word("#000000")),
  "symbol-dark.svg": svg(48, 48, symbol(C.carbon)),
  "symbol-light.svg": svg(48, 48, symbol(C.ivory), C.carbon),
  "symbol-mono.svg": svg(48, 48, symbol("#000000")),
};
for (const [f, content] of Object.entries(files)) fs.writeFileSync(path.join(out, f), content);

// Favicon (Next.js app/icon.svg)
fs.writeFileSync(
  path.resolve("src/app/icon.svg"),
  svg(48, 48, symbol(C.carbon, 2, 2, 0.92), C.ivory),
);
console.log(`Marka dosyaları üretildi: ${Object.keys(files).length} SVG + favicon (${name} ${suffix})`);
