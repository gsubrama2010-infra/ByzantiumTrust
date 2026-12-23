// Makes the web-sized globe images in assets/ from the full-size NASA originals in source/globe.
// Run from this folder:  npm install sharp  &&  node make-globe.js
const sharp = require("sharp"), path = require("path");
const make = (src, width, quality, out, grey) => {
  const img = sharp(path.join(__dirname, "globe", src), { limitInputPixels: false }).resize(width);
  return (grey ? img.grayscale() : img).webp({ quality, effort: 6 }).toFile(path.join(__dirname, "..", "assets", out));
};
Promise.all([
  make("earth-map-8k.jpg", 5120, 68, "earth-map.webp"), make("earth-map-8k.jpg", 3072, 70, "earth-map-small.webp"),
  make("earth-clouds-4k.jpg", 3072, 60, "earth-clouds.webp", true), make("earth-clouds-4k.jpg", 2048, 60, "earth-clouds-small.webp", true),
  make("earth.jpg", 1200, 72, "earth.webp") // photo shown until the 3D globe is ready
]).then(() => console.log("Globe images written to assets/"));
