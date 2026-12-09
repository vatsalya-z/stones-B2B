/**
 * StonesDekho visiting card — front and back, print-ready.
 *
 * THIS FILE IS THE SOURCE OF THE DESIGN. Edit text, colours or layout here,
 * then run:
 *
 *   node docs/brand/visiting-card/source/build-card.cjs
 *
 * It rebuilds every output in docs/brand/visiting-card/ (PDFs, 600 dpi PNGs,
 * preview HTML). Needs Node 18+ and Google Chrome (set CHROME_PATH if Chrome
 * is not in the default macOS location). Fonts and the QR encoder are kept in
 * source/fonts and source/vendor, so the build does not depend on node_modules.
 *
 * Size: 3.5 x 2 in (88.9 x 50.8 mm) trim, 3 mm bleed on every side
 * (94.9 x 56.8 mm artwork). Text stays 4 mm inside the trim line.
 * Colours, logo geometry and font (Plus Jakarta Sans) match the website
 * (packages/ui/src/brand.tsx, packages/ui/tailwind-preset.mjs).
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const SRC = __dirname;
const OUT = path.resolve(SRC, "..");
const FONT_DIR = path.join(SRC, "fonts");
const { toQR } = require(path.join(SRC, "vendor/toqr.js"));

// ---------------------------------------------------------------- content
const PERSON = { name: "Arvind Kumar", title: "Founder & Director" };
const PHONE = "+91 90573 55232";
const EMAIL = "info@stonesdekho.com";
const WEB = "www.stonesdekho.com";
const QR_URL = "https://www.stonesdekho.com";

// ---------------------------------------------------------------- brand
const C = {
  green950: "#0D231D",
  green900: "#183C32",
  green800: "#1F4D3F",
  green700: "#1D5B49",
  green600: "#1F6B55",
  green100: "#D6EAE1",
  green50: "#EEF6F2",
  sand300: "#DDBD8E",
  sand500: "#C99A5B",
  sand700: "#8E6535",
  limestone: "#F4EADB",
  ink: "#18231F",
  muted: "#58534B",
  line: "#E6E1D8",
};
const MARK = {
  stone: "M13 36L21 17L40 12L53 25L49 46L29 53Z",
  facet: "M21 17L40 12L31 31Z",
  cuts: "M31 31L13 36M31 31L53 25M31 31L49 46M31 31L29 53M31 31L21 17M31 31L40 12",
};

const W = 94.9; // artwork width incl. bleed (mm)
const H = 56.8;
const BLEED = 3;
const SAFE = BLEED + 4; // 7 mm from artwork edge

// ---------------------------------------------------------------- helpers
const font = (w, file) =>
  `@font-face{font-family:"Jakarta";font-weight:${w};src:url(data:font/ttf;base64,${fs
    .readFileSync(path.join(FONT_DIR, `PlusJakartaSans_${file}.ttf`))
    .toString("base64")}) format("truetype");}`;

const FONTS = [
  font(400, "400Regular"),
  font(500, "500Medium"),
  font(600, "600SemiBold"),
  font(700, "700Bold"),
  font(800, "800ExtraBold"),
].join("\n");

/** Brand mark. `tile` draws the green rounded square behind the stone. */
function mark(size, { tile = true, tileFill = C.green800, cutStroke = C.green800 } = {}) {
  return `<svg viewBox="0 0 64 64" width="${size}mm" height="${size}mm" style="display:block">
    ${tile ? `<rect width="64" height="64" rx="14" fill="${tileFill}"/>` : ""}
    <path d="${MARK.stone}" fill="${C.limestone}"/>
    <path d="${MARK.facet}" fill="${C.sand500}"/>
    <path d="${MARK.cuts}" fill="none" stroke="${cutStroke}" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`;
}

// 24-unit line icons (Lucide geometry, ISC licence).
const ICON = {
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  whatsapp:
    '<path d="M3.5 20.5l1.2-4.3A8.6 8.6 0 1 1 8 19.4z"/><path d="M9 8.6c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.3 0 .5-.1.7l-.5.6c-.1.2-.1.3 0 .5.6 1 1.4 1.8 2.5 2.4.2.1.3.1.5 0l.6-.7c.2-.2.4-.2.7-.1l1.6.7c.3.1.4.3.4.5v.5c0 .4-.2.7-.6.9-.6.3-1.5.4-2.4.1-2.2-.7-4-2.4-4.9-4.6-.3-.8-.3-1.5.1-2z" fill="currentColor" stroke="none"/>',
  layers:
    '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  quote:
    '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  store:
    '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
};
const icon = (name, size, color, sw = 2) =>
  `<svg viewBox="0 0 24 24" width="${size}mm" height="${size}mm" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="display:block;color:${color}">${ICON[name]}</svg>`;

/** Round badge with a white icon, used for contact rows. */
const badge = (name, d, bg = C.green800) =>
  `<span style="width:${d}mm;height:${d}mm;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;flex:none">${icon(
    name,
    d * 0.56,
    "#FFFFFF",
    2.1,
  )}</span>`;

/** QR as crisp vector squares, with a 2-module quiet zone. */
function qrSvg(sizeMm, url) {
  const data = toQR(url, 0 /* EC level M */);
  const n = Math.sqrt(data.length);
  const q = 2;
  let rects = "";
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) if (data[y * n + x]) rects += `M${x + q} ${y + q}h1v1h-1z`;
  const t = n + q * 2;
  return `<svg viewBox="0 0 ${t} ${t}" width="${sizeMm}mm" height="${sizeMm}mm" shape-rendering="crispEdges" style="display:block"><rect width="${t}" height="${t}" fill="#fff"/><path d="${rects}" fill="${C.ink}"/></svg>`;
}

// ---------------------------------------------------------------- front
function front() {
  // Panel edge: a chevron pointing left, like a cut stone face.
  const edgeTop = 66.5;
  const edgeMid = 55;
  const edgeBot = 61;
  return `
<section class="card front">
  <svg class="bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
    <defs>
      <linearGradient id="fg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${C.green800}"/><stop offset="1" stop-color="${C.green950}"/>
      </linearGradient>
      <linearGradient id="fg2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${C.green700}" stop-opacity=".9"/><stop offset="1" stop-color="${C.green900}" stop-opacity=".2"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="#fff"/>
    <polygon points="${edgeTop},0 ${W},0 ${W},${H} ${edgeBot},${H} ${edgeMid},${H / 2}" fill="url(#fg)"/>
    <polygon points="${edgeTop + 9},0 ${W},0 ${W},${H * 0.62} ${edgeMid + 15},${H / 2 + 4}" fill="url(#fg2)"/>
    <polyline points="${edgeTop - 1.6},0 ${edgeMid - 1.6},${H / 2} ${edgeBot - 1.6},${H}" fill="none" stroke="${C.sand500}" stroke-width=".7"/>
    <g stroke="#fff" stroke-opacity=".07" stroke-width=".25" fill="none">
      <path d="M${edgeMid + 6} ${H} L${W} ${H * 0.35}"/><path d="M${edgeMid + 14} ${H} L${W} ${H * 0.58}"/>
      <path d="M${edgeTop + 4} 0 L${W} ${H * 0.42}"/>
    </g>
  </svg>

  <!-- big brand stone in the green panel -->
  <div style="position:absolute;left:69mm;top:9.5mm">${mark(22, { tile: false, cutStroke: C.green900 })}</div>

  <div class="panel-tag" style="position:absolute;left:60.5mm;right:${SAFE - 1}mm;top:43.6mm;text-align:center">
    SOURCE<i>|</i>COMPARE<i>|</i>DEAL
  </div>

  <!-- logo: mark and wordmark block share one height -->
  <div style="position:absolute;left:${SAFE}mm;top:${SAFE}mm;display:flex;align-items:center;gap:2.2mm">
    ${mark(9.6)}
    <div style="display:flex;flex-direction:column;justify-content:center;height:9.6mm">
      <div class="wordmark" style="font-size:6.15mm;color:${C.ink}">Stones<span style="color:${C.green600}">Dekho</span></div>
      <div class="tagline" style="color:${C.ink}">INDIA'S STONE B2B MARKETPLACE</div>
    </div>
  </div>

  <div style="position:absolute;left:${SAFE}mm;top:22.6mm">
    <div class="name">${PERSON.name.toUpperCase()}</div>
    <div class="role">${PERSON.title.toUpperCase()}</div>
    <div style="display:flex;gap:.6mm;margin-top:1.6mm"><span style="width:6.5mm;height:.75mm;border-radius:.4mm;background:${C.green600}"></span><span style="width:2mm;height:.75mm;border-radius:.4mm;background:${C.sand500}"></span></div>
  </div>

  <div style="position:absolute;left:${SAFE}mm;top:35.3mm;display:flex;flex-direction:column;gap:1.15mm">
    <div class="row">${badge("phone", 3.55)}<span>${PHONE}</span></div>
    <div class="row">${badge("mail", 3.55)}<span>${EMAIL}</span></div>
    <div class="row">${badge("globe", 3.55)}<span>${WEB}</span></div>
  </div>
</section>`;
}

// ---------------------------------------------------------------- back
function back() {
  const band = 19.2;
  const item = (ic, title, l1, l2) => `
    <div class="item">
      <span class="tile">${icon(ic, 3.4, C.green700, 2)}</span>
      <div><div class="it">${title}</div><div class="is">${l1}<br/>${l2}</div></div>
    </div>`;
  return `
<section class="card back">
  <svg class="bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
    <defs>
      <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${C.green800}"/><stop offset="1" stop-color="${C.green950}"/>
      </linearGradient>
      <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${C.green700}"/><stop offset="1" stop-color="${C.green950}"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="#fff"/>
    <rect width="${W}" height="${band}" fill="url(#bg1)"/>
    <polygon points="${W - 22},0 ${W},0 ${W},${band} ${W - 33},${band}" fill="${C.green700}" opacity=".55"/>
    <line x1="0" y1="${band}" x2="${W}" y2="${band}" stroke="${C.sand500}" stroke-width=".6"/>
    <polygon points="${W - 15},${H} ${W},${H - 12} ${W},${H}" fill="url(#bg2)"/>
    <polyline points="${W - 19.5},${H} ${W},${H - 15.6}" fill="none" stroke="${C.sand500}" stroke-width=".7"/>
  </svg>

  <div style="position:absolute;left:${SAFE}mm;top:${SAFE - 0.4}mm;display:flex;align-items:center;gap:2mm">
    ${mark(8.6, { tileFill: C.green950, cutStroke: C.green800 })}
    <div style="display:flex;flex-direction:column;justify-content:center;height:8.6mm">
      <div class="wordmark" style="font-size:5.5mm;color:#fff">Stones<span style="color:${C.sand300}">Dekho</span></div>
      <div class="tagline" style="color:${C.limestone};opacity:.85">INDIA'S STONE B2B MARKETPLACE</div>
    </div>
  </div>
  <div style="position:absolute;left:55.6mm;top:${SAFE + 0.4}mm;width:.25mm;height:7.4mm;background:${C.sand500};opacity:.8"></div>
  <div class="band-tags" style="position:absolute;left:57.8mm;top:${SAFE + 0.1}mm">
    <div>Marble <i>|</i> Granite</div>
    <div>Sandstone <i>|</i> Kota stone</div>
    <span style="display:block;width:6mm;height:.55mm;border-radius:.3mm;background:${C.sand300};margin-top:1mm"></span>
  </div>

  <div class="grid" style="position:absolute;left:${SAFE}mm;top:22.4mm;width:56mm">
    ${item("layers", "BROWSE STONE", "Marble · Granite", "Sandstone · Slate")}
    ${item("quote", "GET QUOTES", "Post one requirement,", "compare supplier quotes")}
    ${item("store", "SELL WITH US", "List your products,", "get buyer enquiries")}
    ${item("pin", "STONE HUBS", "Makrana · Kishangarh", "Udaipur · Kota")}
  </div>

  <div style="position:absolute;left:66.3mm;top:21.6mm;width:21.6mm;display:flex;flex-direction:column;align-items:center">
    <div style="padding:.8mm;border:.55mm solid ${C.green600};border-radius:1.8mm;background:#fff">${qrSvg(14.2, QR_URL)}</div>
    <div class="scan">SCAN TO VISIT</div>
    <span style="display:block;width:6mm;height:.55mm;border-radius:.3mm;background:${C.green600};margin-top:.7mm"></span>
  </div>

  <div style="position:absolute;left:${SAFE}mm;right:${SAFE}mm;top:42.3mm;height:.25mm;background:${C.line}"></div>
  <div class="contacts" style="position:absolute;left:${SAFE}mm;top:44.2mm">
    <div class="row">${badge("phone", 3.3)}<span>${PHONE}</span></div>
    <div class="row">${badge("whatsapp", 3.3, "#1F6B55")}<span>WhatsApp</span></div>
    <div class="row">${badge("mail", 3.3)}<span>${EMAIL}</span></div>
  </div>
</section>`;
}

// ---------------------------------------------------------------- page
const CSS = `
${FONTS}
@page{size:${W}mm ${H}mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#fff}
body{font-family:"Jakarta",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-kerning:normal}
.card{position:relative;width:${W}mm;height:${H}mm;overflow:hidden;page-break-after:always;break-after:page}
.card:last-child{page-break-after:auto;break-after:auto}
.bg{position:absolute;inset:0;width:100%;height:100%}
.wordmark{font-weight:800;letter-spacing:-.04em;line-height:1}
.tagline{font-size:1.42mm;font-weight:600;letter-spacing:.38mm;margin-top:1.15mm;line-height:1;white-space:nowrap}
.name{font-size:4.7mm;font-weight:800;letter-spacing:-.01em;color:${C.green900};line-height:1}
.role{font-size:1.85mm;font-weight:600;letter-spacing:.62mm;color:${C.sand700};margin-top:1.3mm;line-height:1}
.row{display:flex;align-items:center;gap:1.7mm;font-size:2.45mm;font-weight:600;color:${C.ink};line-height:1;white-space:nowrap}
.panel-tag{font-size:1.55mm;font-weight:600;letter-spacing:.42mm;color:${C.limestone};white-space:nowrap}
.panel-tag i,.band-tags i{font-style:normal;color:${C.sand500};margin:0 1.2mm;letter-spacing:0}
.band-tags{font-size:1.9mm;font-weight:600;color:${C.limestone};line-height:1.45;white-space:nowrap}
.grid{display:grid;grid-template-columns:1fr 1fr;row-gap:2.6mm;column-gap:2.5mm}
.item{display:flex;gap:1.6mm;align-items:flex-start}
.tile{width:5.6mm;height:5.6mm;border-radius:1.4mm;background:${C.green50};border:.2mm solid ${C.green100};display:flex;align-items:center;justify-content:center;flex:none}
.it{font-size:1.85mm;font-weight:800;color:${C.green900};letter-spacing:.12mm;line-height:1;margin-top:.35mm}
.is{font-size:1.6mm;font-weight:500;color:${C.muted};line-height:1.35;margin-top:.75mm;white-space:nowrap}
.scan{font-size:1.75mm;font-weight:800;letter-spacing:.3mm;color:${C.green900};margin-top:1.3mm;white-space:nowrap}
.contacts{display:flex;gap:3.6mm}
.contacts .row{font-size:2.05mm;gap:1.3mm}
/* screen-only guides: trim (red) and safe area (blue) */
.guides .card::after{content:"";position:absolute;inset:${BLEED}mm;border:.15mm dashed #e11d48;pointer-events:none}
.guides .card::before{content:"";position:absolute;inset:${SAFE}mm;border:.15mm dashed #2563eb;pointer-events:none;z-index:5}
`;

const page = (body, cls = "") =>
  `<!doctype html><html><head><meta charset="utf-8"><title>StonesDekho visiting card</title><style>${CSS}</style></head><body class="${cls}">${body}</body></html>`;

// ---------------------------------------------------------------- outputs
const dirs = { print: path.join(OUT, "print"), png: path.join(OUT, "png"), preview: path.join(OUT, "preview") };
for (const d of Object.values(dirs)) fs.mkdirSync(d, { recursive: true });

const files = {
  both: path.join(dirs.preview, "card.html"),
  front: path.join(dirs.preview, "front.html"),
  back: path.join(dirs.preview, "back.html"),
  guides: path.join(dirs.preview, "guides.html"),
};
fs.writeFileSync(files.both, page(front() + back()));
fs.writeFileSync(files.front, page(front()));
fs.writeFileSync(files.back, page(back()));
fs.writeFileSync(files.guides, page(front() + back(), "guides"));

const CHROME =
  process.env.CHROME_PATH ||
  [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  ].find((p) => fs.existsSync(p));
if (!CHROME) {
  console.log("Preview HTML written. Chrome not found: set CHROME_PATH to export PDF/PNG.");
  process.exit(0);
}
const chrome = (args) => execFileSync(CHROME, ["--headless=new", "--disable-gpu", ...args], { stdio: "ignore" });
const url = (f) => "file://" + f.split(path.sep).join("/");

// Vector PDFs (text stays text; open in Illustrator/CorelDRAW to edit further).
chrome(["--no-pdf-header-footer", `--print-to-pdf=${path.join(dirs.print, "StonesDekho-card-front-and-back.pdf")}`, url(files.both)]);
chrome(["--no-pdf-header-footer", `--print-to-pdf=${path.join(dirs.print, "StonesDekho-card-front.pdf")}`, url(files.front)]);
chrome(["--no-pdf-header-footer", `--print-to-pdf=${path.join(dirs.print, "StonesDekho-card-back.pdf")}`, url(files.back)]);

// 600 dpi PNGs: 1 CSS px = 1/96 in, so scale 6.25 gives 600 px per inch.
const px = (mm) => Math.round((mm / 25.4) * 96);
for (const side of ["front", "back"]) {
  chrome([
    "--hide-scrollbars",
    "--force-device-scale-factor=6.25",
    `--window-size=${px(W)},${px(H)}`,
    `--screenshot=${path.join(dirs.png, `StonesDekho-card-${side}-600dpi.png`)}`,
    url(files[side]),
  ]);
}
console.log(`Built ${W} x ${H} mm (incl. 3 mm bleed): print/, png/, preview/`);
