const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const partsDirectory = path.join(root, "data", "hero-image-parts");
const parts = Array.from({ length: 10 }, (_, index) => {
  const fileName = `part-${String(index + 1).padStart(2, "0")}.txt`;
  return fs.readFileSync(path.join(partsDirectory, fileName), "utf8").trim();
});
const encoded = parts.join("");
const image = Buffer.from(encoded, "base64");

if (
  image.length < 1000 ||
  image.toString("ascii", 0, 4) !== "RIFF" ||
  image.toString("ascii", 8, 12) !== "WEBP"
) {
  throw new Error("The optimized hero image could not be assembled: invalid WebP data.");
}

const outputDirectory = path.join(root, "public", "hero");
const outputFile = path.join(outputDirectory, "mostafa-hero.webp");
fs.mkdirSync(outputDirectory, { recursive: true });
fs.writeFileSync(outputFile, image);
console.log(`Hero image ready: ${(image.length / 1024).toFixed(1)} KB`);
