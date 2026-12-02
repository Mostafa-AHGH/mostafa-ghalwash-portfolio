const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

async function normalizeBrandLogo(source, destination) {
  const { data, info } = await sharp(source, { failOn: "none" })
    .rotate()
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const corners = [
    0,
    (info.width - 1) * 4,
    (info.height - 1) * info.width * 4,
    (info.height * info.width - 1) * 4,
  ];
  const hasTransparentCorners = corners.filter((offset) => data[offset + 3] < 12).length >= 2;
  const background = [0, 1, 2].map((channel) =>
    corners.reduce((sum, offset) => sum + data[offset + channel], 0) / corners.length
  );

  const normalized = Buffer.alloc(info.width * info.height * 4);
  let left = info.width, top = info.height, right = -1, bottom = -1;

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const offset = (y * info.width + x) * 4;
      const originalAlpha = data[offset + 3];
      const distance = Math.max(
        Math.abs(data[offset] - background[0]),
        Math.abs(data[offset + 1] - background[1]),
        Math.abs(data[offset + 2] - background[2])
      );
      const foregroundAlpha = hasTransparentCorners
        ? originalAlpha
        : Math.round(originalAlpha * Math.max(0, Math.min(1, (distance - 10) / 34)));

      normalized[offset] = 255;
      normalized[offset + 1] = 255;
      normalized[offset + 2] = 255;
      normalized[offset + 3] = foregroundAlpha;

      if (foregroundAlpha > 12) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
      }
    }
  }

  if (right < left || bottom < top) {
    throw new Error(`Brand logo has no visible artwork after background cleanup: ${source}`);
  }

  const cropWidth = right - left + 1;
  const cropHeight = bottom - top + 1;
  const padding = Math.max(12, Math.round(Math.max(cropWidth, cropHeight) * 0.1));
  const cropped = await sharp(normalized, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .extract({ left, top, width: cropWidth, height: cropHeight })
    .extend({
      top: padding, bottom: padding, left: padding, right: padding,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .resize({ width: 1200, height: 700, fit: "contain", withoutEnlargement: false, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 90, effort: 5, alphaQuality: 100 })
    .toFile(destination);

  return cropped;
}

async function main() {
  const root = path.resolve(__dirname, "..");
  const data = JSON.parse(fs.readFileSync(path.join(root, "data", "portfolio-projects.json"), "utf8"));
  const sourceRoot = path.join(root, "public");
  const outputRoot = path.join(root, "dist");
  const projectOutputRoot = path.join(outputRoot, "projects");
  const references = new Set();
  const brandingLogoReferences = new Set();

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
      brandingLogoReferences.add(relative);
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

    if (isRaster && brandingLogoReferences.has(relative)) {
      await normalizeBrandLogo(source, destination);
      outputBytes += fs.statSync(destination).size;
      converted += 1;
      continue;
    } else if (isRaster) {
      const image = sharp(source, { failOn: "none" }).rotate();
      await image
        .clone()
        .resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 88, effort: 4, smartSubsample: true })
        .toFile(destination);

      // Generate exact-width responsive variants for cards and project galleries.
      // The full-size 2560px asset above remains available for backward compatibility.
      const stem = path.basename(relative, path.extname(relative));
      const directory = path.dirname(outputRelative);
      for (const width of [480, 960, 1600]) {
        const variantRelative = path.join(directory, `${stem}-${width}.webp`);
        const variantDestination = path.join(outputRoot, variantRelative);
        fs.mkdirSync(path.dirname(variantDestination), { recursive: true });
        await image
          .clone()
          .resize({ width, withoutEnlargement: false })
          .webp({ quality: width === 480 ? 78 : 82, effort: 4, smartSubsample: true })
          .toFile(variantDestination);
        outputBytes += fs.statSync(variantDestination).size;
      }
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
