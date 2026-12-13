import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync("src/app/globals.css", "utf8");
const work = readFileSync("src/components/work.tsx", "utf8");

function token(name) {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`));
  assert.ok(match, `missing CSS token --${name}`);
  return match[1];
}

function luminance(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((value) => {
    const channel = Number.parseInt(value, 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("muted text meets WCAG AA contrast on page and card backgrounds", () => {
  const dim = token("dim");
  for (const background of ["bg", "panel"]) {
    assert.ok(
      contrast(dim, token(background)) >= 4.5,
      `--dim ${dim} on --${background} ${token(background)} must reach 4.5:1`,
    );
  }
});

test("selected work has a level-two heading and level-three project headings", () => {
  const section = work.match(/<section className="sect" id="work">[\s\S]*?<\/section>/);
  assert.ok(section, "selected work section is missing");
  assert.match(section[0], /<h2 className="sec-title">selected work<\/h2>/);
  assert.match(work, /<h3>\{p\.name\}<\/h3>/);
});
