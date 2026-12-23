// Turns the original logos in source/logos into small, evenly sized files in assets/logos.
// Run from this folder:  npm install sharp  &&  node make-logos.js
// To add a holding: put its logo in source/logos, add a line below, run this, then add it to HOLDINGS in index.html.
const sharp = require("sharp"), fs = require("fs"), path = require("path");
const SRC = path.join(__dirname, "logos"), OUT = path.join(__dirname, "..", "assets", "logos");

const LOGOS = {
  "vanda": "2024-05-VNDA_May_2024.png", "krystal": "2022-07-andorra-holdings-krystal-biotech.png",
  "mirum": "2020-12-andorra-holdings-mirum-300x179.png", "cytokinetics": "2024-05-CYTK_May_2024.png",
  "moonlake": "2024-05-MLTX_May_2024.png", "arcutis": "2024-05-ARQT_May_2024.png",
  "axsome": "2022-07-andorra-holdings-axsome2.png", "roivant": "2024-05-ROIV_May_2024.png",
  "meiragtx": "2022-07-andorra-holdings-meira-gtx.png", "lantheus": "2022-07-andorra-holdings-lantheus.png",
  "coya": "2024-05-COYA_May_2024.png", "legend": "2020-12-andorra-holdings-legn.png",
  "madrigal": "2024-05-MDGL_May_2024.png", "crispr": "2022-07-andorra-holdings-crispr.png",
  "day-one": "2024-05-DAWN_May_2024.png", "aurinia": "2021-11-andorra-holdings-aurinia.png",
  "rhythm": "2022-07-andorra-holdings-rhythm.png", "iovance": "2024-05-IOVA_May_2024.png",
  "immunitybio": "2024-05-IBRX_May_2024.png", "tg-therapeutics": "2024-05-TGTX_May_2024.png",
  "monte-rosa": "2024-05-GLUE_May_2024.png", "urogen": "2024-06-Urogen_Pharma_June_2024.png",
  "nurix": "2024-06-NRIX_June_2024.png", "tarsus": "2024-06-TARS_May_2024.png",
  "apellis": "2025-03-Apellis_Pharmaceuticals_Inc.jpg", "blueprint": "2025-03-Blueprint_Medicines_Corporation.jpg",
  "corcept": "corcept.png", "merus": "2025-03-Merus_NV.jpg",
  "structure": "2025-03-Structure_Therapeutics_Inc.jpg", "trevi": "2025-03-Trevi_Therapeutics_Inc.jpg",
  "harmony": "2025-11-harmony.jpeg", "soleno": "2025-11-slno.png",
  "praxis": "2025-11-f08e1c143d300882e0487406e3d25554.jpeg", "liquidia": "2025-11-Liquidia-New-Logo-cropped.png",
  "palvella": "2026-03-images-3.png", "cytomx": "2026-03-cytomx.png",
  "tonix": "2026-03-images-4.png", "neurogene": "2026-03-images.jpeg",
  "relay": "relay.svg", "satellos": "satellos.svg", "inhibrx": "inhibrx.png",
  "kodiak": "kodiak.svg", "kiniksa": "kiniksa.png", "mineralys": "mineralys.svg",
  "precision-biosciences": "precision-biosciences.png", "pepgen": "pepgen.svg", "compass-pathways": "compass-pathways.svg",
  "allied-critical-metals": "2026-03-acm_560x132@2.png", "uranium-royalty": "2026-03-images.png",
  "ivanhoe-electric": "2026-03-images-2.png", "copper-giant": "copper-giant.svg",
  "founders-metals": "founders-metals.svg", "almonty": "almonty.svg", "nanoxplore": "nanoxplore.svg",
  "new-found-gold": "new-found-gold.png", "mcewen": "mcewen.png",
  "thetrumptoken": "2026-03-1500x500-1.jpeg", "themusktoken": "2026-03-1500x500.jpeg",
  "sui": "2026-03-5bd0f43855f6434386c59f2341c5aaf0.png", "hyperliquid": "2026-03-618f5ff3eead449c8fcf715462aa9dbe.png",
  "layerzero": "2026-03-e03565d6d4f14b0bb16095f52aa3b16e.png", "zcash": "zcash.svg",
  "securitize": "securitize.svg", "bitmine": "bitmine.svg", "xrp": "xrp.svg", "venice": "venice.svg",
  "spacex": "spacex.svg", "xpeng": "xpeng.svg"
};

const W = 300, H = 132; // 3x the 100 x 44 box each logo is shown in

async function make(name, file) {
  const svg = file.endsWith(".svg");
  const { data, info } = await sharp(path.join(SRC, file), { density: svg ? 600 : 72 })
    .resize({ width: 1400, height: 1000, fit: "inside", withoutEnlargement: !svg }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = (x, y) => { const i = (y * info.width + x) * 4; return data.subarray(i, i + 4); };
  const corners = [at(1, 1), at(info.width - 2, 1), at(1, info.height - 2), at(info.width - 2, info.height - 2)];
  const bg = corners[0], opaque = corners.every(c => c[3] > 250);
  const plate = opaque && corners.every(c => Math.min(c[0], c[1], c[2]) < 200); // sits on its own dark background

  // Find the drawn part of the logo and how solid it is
  let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0, ink = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const [r, g, b, a] = at(x, y);
    const v = opaque ? Math.max(Math.abs(r - bg[0]), Math.abs(g - bg[1]), Math.abs(b - bg[2])) : a / 255 * Math.max(60, 255 - Math.min(r, g, b));
    if (v > 26) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); ink += Math.min(1, v / 160); }
  }
  const density = ink / ((x1 - x0 + 1) * (y1 - y0 + 1));
  if (plate) { // keep some of the background around it
    const px = Math.round((x1 - x0) * .16), py = Math.round(Math.max((x1 - x0) * .13, (y1 - y0) * .5));
    x0 = Math.max(0, x0 - px); x1 = Math.min(info.width - 1, x1 + px); y0 = Math.max(0, y0 - py); y1 = Math.min(info.height - 1, y1 + py);
  }
  const w = x1 - x0 + 1, h = y1 - y0 + 1;

  // Give every logo the same visual weight: equal area, a little larger when it is thin and light
  const area = plate ? 27000 : Math.min(1.25, Math.max(.8, Math.sqrt(.34 / Math.max(density, .08)))) * W * H * .5;
  const k = Math.min(Math.sqrt(area / (w * h)), W / w, H / h);
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extract({ left: x0, top: y0, width: w, height: h }).resize(Math.round(w * k), Math.round(h * k), { kernel: "lanczos3" })
    .webp({ quality: 88, alphaQuality: 95, effort: 6 }).toFile(path.join(OUT, name + ".webp"));
}

fs.mkdirSync(OUT, { recursive: true });
Promise.all(Object.entries(LOGOS).map(([n, f]) => make(n, f).catch(e => { console.error(n, e.message); process.exitCode = 1; })))
  .then(() => console.log(Object.keys(LOGOS).length + " logos written to assets/logos"));
