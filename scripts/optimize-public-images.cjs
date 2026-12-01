const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

async function main() {
  const root = path.resolve(__dirname, "..");
  const data = JSON.parse(fs.readFileSync(path.join(root, "data", "portfolio-projects.json"), "utf8"));
  const sourceRoot = path.join(root, "public");
  const outputRoot = path.join(root, "dist");
  const projectOutputRoot = path.join(outputRoot, "projects");
  const references = new Set();

  // Brand identity logos are managed separately from portfolio projects.
  // Include them in the same production asset pipeline so they are copied
  // into dist and raster files receive the optimized .webp output.
  const brandingLogosPath = path.join(root, "data", "branding-logos.json");
  if (fs.existsSync(brandingLogosPath)) {
    const brandingLogos = JSON.parse(fs.readFileSync(brandingLogosPath, "utf8"));
    for (const value of brandingLogos.logos ?? []) {
      if (typeof value !== "string" || !value.trim()) continue;
      if (/^https:\/\//i.test(value)) continue;
      const relative = value.replace(/^\/+/, "").replace(/\\/g, "/");
      const parts = relative.split("/");
      if (!relative.startsWith("projects/") || parts.some((part) => part === "." || part === "..")) {
        throw new Error(`Unsafe or unsupported brand logo path: ${value}`);
      }
      references.add(relative);
    }
  }

  for (const project of data.projects ?? []) {
    if (project.status !== "published") continue;
    for (const value of [...(project.gallery ?? []), project.previewImage]) {
      if (typeof value !== "string" || !value.trim()) continue;
      if (/^https:\/\//i.test(value)) continue;
      const relative = value.replace(/^\/+/, "").replace(/\\/g, "/");
      const parts = relative.split("/");
      if (!relative.startsWith("projects/") || parts.some((part) => part === "." || part === "..")) {
        throw new Error(`Unsafe or unsupported published image path: ${value}`);
      }
      references.add(relative);
    }
  }

  fs.rmSync(projectOutputRoot, { recursive: true, force: true });
  fs.mkdirSync(projectOutputRoot, { recursive: true });

  const assetsSource = path.join(sourceRoot, "assets");
  if (fs.existsSync(assetsSource)) {
    fs.cpSync(assetsSource, path.join(outputRoot, "assets"), { recursive: true });
  }
  const heroSource = path.join(sourceRoot, "hero", "mostafa-hero.webp");
  if (!fs.existsSync(heroSource)) throw new Error("The optimized hero portrait is missing.");
  fs.mkdirSync(path.join(outputRoot, "hero"), { recursive: true });
  fs.copyFileSync(heroSource, path.join(outputRoot, "hero", "mostafa-hero.webp"));

  // The active homepage portrait is a separate source image and must be copied
  // because Vite's publicDir is disabled for production builds.
  const activeHeroSource = path.join(sourceRoot, "hero", "hero-pic.jpg");
  if (!fs.existsSync(activeHeroSource)) throw new Error("The active hero portrait public/hero/hero-pic.jpg is missing.");
  fs.copyFileSync(activeHeroSource, path.join(outputRoot, "hero", "hero-pic.jpg"));

  let sourceBytes = 0;
  let outputBytes = 0;
  let converted = 0;

  for (const relative of references) {
    const source = path.join(sourceRoot, relative);
    const stat = fs.statSync(source, { throwIfNoEntry: false });
    if (!stat?.isFile()) throw new Error(`Published project image is missing: public/${relative}`);
    sourceBytes += stat.size;

    const extension = path.extname(relative).toLowerCase();
    const isRaster = [".png", ".jpg", ".jpeg"].includes(extension);
    const outputRelative = isRaster ? relative.replace(/\.(png|jpe?g)$/i, ".webp") : relative;
    const destination = path.join(outputRoot, outputRelative);
    fs.mkdirSync(path.dirname(destination), { recursive: true });

    if (isRaster) {
      await sharp(source, { failOn: "none" })
        .rotate()
        .resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 88, effort: 4, smartSubsample: true })
        .toFile(destination);
      converted += 1;
    } else {
      fs.copyFileSync(source, destination);
    }
    outputBytes += fs.statSync(destination).size;
  }

  const saved = sourceBytes ? Math.round((1 - outputBytes / sourceBytes) * 100) : 0;
  console.log(`Published images: ${references.size} files · converted ${converted} raster images · ${(sourceBytes / 1048576).toFixed(1)} MB → ${(outputBytes / 1048576).toFixed(1)} MB (${saved}% smaller).`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
