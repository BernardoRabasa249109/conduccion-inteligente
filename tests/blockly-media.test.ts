/** Las imágenes de Blockly (zoom, centrar, papelera, comentarios, cursores) van incluidas: no se piden a internet. */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { describe, expect, it } from "vitest";
import { BLOCKLY_MEDIA, mediaUrl } from "../src/program/blocklyMedia";

// Las rutas que usa la versión instalada de Blockly, leídas de su propio código.
const require = createRequire(import.meta.url);
const code = readFileSync(join(dirname(require.resolve("blockly/core")), "blockly_compressed.js"), "utf8");
const used = new Set<string>(["sprites.png"]);
for (const m of code.matchAll(/<<<PATH>>>\/([\w-]+\.[\w]+)/g)) used.add(m[1]);
for (const m of code.matchAll(/pathToMedia\}([\w-]+\.[\w]+)/g)) used.add(m[1]);

describe("imágenes de Blockly incluidas en el simulador", () => {
  it("se encuentran las rutas que usa Blockly", () => {
    expect([...used]).toEqual(expect.arrayContaining(["sprites.png", "handdelete.cur", "delete-icon.svg", "resize-handle.svg"]));
  });
  it.each([...used])("%s está incluida", (file) => {
    expect(mediaUrl(BLOCKLY_MEDIA + file)).toBeTruthy();
  });
  it("la carpeta que se pasa a Blockly no apunta a internet", () => {
    expect(BLOCKLY_MEDIA.startsWith("data:")).toBe(true);
  });
  it("las rutas ajenas no se tocan", () => {
    expect(mediaUrl("https://blockly-demo.appspot.com/static/media/sprites.png")).toBeNull();
    expect(mediaUrl(null)).toBeNull();
    expect(mediaUrl(BLOCKLY_MEDIA + "no-existe.png")).toBeNull();
  });
});
