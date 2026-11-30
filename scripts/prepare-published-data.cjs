const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const sourcePath = path.join(root, "data", "portfolio-projects.json");
const outputPath = path.join(root, "data", "portfolio-published.generated.json");
const source = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
const projects = Array.isArray(source.projects)
  ? source.projects.filter((project) => project.status === "published")
  : [];

if (!projects.length) {
  throw new Error("No published portfolio projects were found.");
}

fs.writeFileSync(outputPath, JSON.stringify({ projects }, null, 2) + "\n");
console.log(`Prepared ${projects.length} published projects for the public site.`);
