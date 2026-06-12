/**
 * Rewrites angular.json lint targets from removed TSLint builder to @angular-eslint.
 */
const fs = require("fs");
const path = require("path");

const angularPath = path.join(__dirname, "..", "angular.json");
const j = JSON.parse(fs.readFileSync(angularPath, "utf8"));

function lintPatternsForProject(name, proj) {
  if (name.endsWith("-e2e")) {
    return ["e2e/**/*.ts"];
  }
  if (proj.projectType === "application" && proj.root === "") {
    return ["src/**/*.ts", "src/**/*.html"];
  }
  if (proj.projectType === "library" && proj.root) {
    return [`${proj.root}/**/*.ts`, `${proj.root}/**/*.html`];
  }
  return ["src/**/*.ts", "src/**/*.html"];
}

for (const [name, proj] of Object.entries(j.projects || {})) {
  const lint = proj.architect && proj.architect.lint;
  if (!lint) continue;
  lint.builder = "@angular-eslint/builder:lint";
  lint.options = { lintFilePatterns: lintPatternsForProject(name, proj) };
}

fs.writeFileSync(angularPath, JSON.stringify(j, null, 2) + "\n");
