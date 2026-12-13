import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { EXPECTED_IDS, load, validate } from "../scripts/validate-projects.mjs";

const { projects } = load();

test("inventory has exactly the 12 expected IDs, unique", () => {
  const ids = projects.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(), [...EXPECTED_IDS].sort());
});

test("data validates with no errors", () => assert.deepEqual(validate({ projects }), []));

test("required fields present", () => {
  for (const p of projects)
    for (const k of ["id", "name", "pitch", "stack", "status", "url", "visual"])
      assert.ok(k in p, `${p.id} missing ${k}`);
});

test("four real screenshots, rest explicit placeholders", () => {
  const shots = projects.filter((p) => p.visual.type === "screenshot").map((p) => p.id).sort();
  assert.deepEqual(shots, ["hydro-viz", "omnimeal", "shipreel", "swapaws"]);
  for (const p of projects) {
    if (p.visual.type === "placeholder") assert.ok(p.visual.reason, p.id);
    else assert.ok(p.visual.capture, p.id);
  }
});

test("local assets exist; no external sources", () => {
  for (const p of projects) {
    assert.ok(p.visual.src.startsWith("/projects/"), p.id);
    assert.ok(existsSync(join("public", p.visual.src)), p.visual.src);
  }
});

test("null-URL semantics", () => {
  const nulls = projects.filter((p) => p.url === null).map((p) => p.id).sort();
  assert.deepEqual(nulls, ["growth-engine", "omninote"]);
  for (const p of projects) if (p.url !== null) assert.match(p.url, /^https:\/\//);
});

test("validator rejects bad data", () => {
  const bad = structuredClone({ projects });
  bad.projects[0].visual.src = "https://example.com/x.png";
  bad.projects[1].id = bad.projects[2].id;
  assert.ok(validate(bad).length >= 2);
});
