// No-dependency validator for data/projects.json (mirrors data/projects.schema.json).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const EXPECTED_IDS = [
  "swapaws", "shipreel", "omnimeal", "hydro-viz", "alpha-finder", "pai",
  "mission-control", "omninote", "growth-engine", "homelab-siem",
  "ml-threat-detection", "prims-mst-cipher",
];
const STATUSES = ["live", "active", "in-development", "building-in-public", "completed"];
const str = (v) => typeof v === "string" && v.trim().length > 0;

export function validate(data, publicDir = join(root, "public")) {
  const errors = [];
  const list = data?.projects;
  if (!Array.isArray(list)) return ["projects must be an array"];
  const seen = new Set();
  list.forEach((p, i) => {
    const w = `projects[${i}](${p?.id})`;
    for (const k of ["id", "name", "pitch", "stack", "status", "url", "visual"])
      if (!(k in p)) errors.push(`${w}: missing ${k}`);
    if (!str(p.id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) errors.push(`${w}: bad id`);
    if (seen.has(p.id)) errors.push(`${w}: duplicate id`);
    seen.add(p.id);
    if (!str(p.name)) errors.push(`${w}: bad name`);
    if (!str(p.pitch)) errors.push(`${w}: bad pitch`);
    if (!Array.isArray(p.stack) || !p.stack.length || !p.stack.every(str)) errors.push(`${w}: bad stack`);
    if (!STATUSES.includes(p.status)) errors.push(`${w}: bad status`);
    if (p.url !== null && !(str(p.url) && p.url.startsWith("https://"))) errors.push(`${w}: url must be https string or null`);
    const v = p.visual;
    if (!v || typeof v !== "object") return errors.push(`${w}: missing visual`);
    if (!["screenshot", "placeholder"].includes(v.type)) errors.push(`${w}: bad visual.type`);
    if (!str(v.alt)) errors.push(`${w}: bad visual.alt`);
    if (!Number.isInteger(v.width) || !Number.isInteger(v.height) || v.width < 1 || v.height < 1)
      errors.push(`${w}: bad visual dimensions`);
    if (!str(v.src) || !/^\/projects\/[A-Za-z0-9._-]+$/.test(v.src)) errors.push(`${w}: visual.src must be local /projects/ path`);
    else if (!existsSync(join(publicDir, v.src))) errors.push(`${w}: asset missing ${v.src}`);
    if (v.type === "screenshot" && !str(v.capture)) errors.push(`${w}: screenshot needs capture provenance`);
    if (v.type === "placeholder" && !str(v.reason)) errors.push(`${w}: placeholder needs reason`);
  });
  return errors;
}

export function load() {
  return JSON.parse(readFileSync(join(root, "data/projects.json"), "utf8"));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const errors = validate(load());
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  console.log(`projects.json OK (${load().projects.length} projects)`);
}
