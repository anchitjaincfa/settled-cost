import { readFileSync, existsSync } from "node:fs";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const pkg = readJson("package.json");
const registry = readJson("claims/registry.json");
const schema = readJson("claims/registry.schema.json");

if (pkg.private !== true) throw new Error("package.json must remain private");
if (pkg.engines?.node !== ">=22.23.4 <23") throw new Error("Node engine drift");
if (!Array.isArray(registry.claims) || registry.claims.length === 0) throw new Error("Claims registry is empty");
const allowed = new Set(["implemented-in-preview", "modeled-pure", "designed-for-preview", "designed-only", "not-started"]);
for (const claim of registry.claims) {
  if (!allowed.has(claim.status)) throw new Error(`Unknown claim status: ${claim.status}`);
  if (!Array.isArray(claim.surfaces) || claim.surfaces.length === 0) throw new Error(`Claim has no surfaces: ${claim.id}`);
  if (["implemented-in-preview", "modeled-pure"].includes(claim.status) && (!Array.isArray(claim.evidence) || claim.evidence.length === 0)) {
    throw new Error(`Implemented claim lacks evidence: ${claim.id}`);
  }
}
if (!schema.properties?.["$schema"]) throw new Error("Registry schema must allow $schema");
if (existsSync(".env") || existsSync(".vercel")) throw new Error("Local secret or deployment state is not allowed");
console.log(`Validated ${registry.claims.length} Phase 0 claims`);
