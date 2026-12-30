import test from "node:test";
import assert from "node:assert/strict";
import { ahorro, etiquetas, textoAnuncio } from "../src/lib/kit.ts";

test("texto del anuncio con datos reales y enlace", () => {
  assert.equal(
    textoAnuncio({ marca: "Toyota", modelo: "Corolla", anio: 2015, precio_usd: 9500, km: 120000, ciudad: "Maturín" }, "https://k.app/autos/1"),
    "Vendo Toyota Corolla 2015\n$9,500 · 120,000 km · Maturín\nFotos y contacto: https://k.app/autos/1"
  );
});
test("omite el kilometraje si no hay", () => {
  const t = textoAnuncio({ marca: "A", modelo: "B", anio: 2000, precio_usd: 1000, km: null, ciudad: "C" }, "u");
  assert.ok(t.includes("$1,000 · C\n"));
});
test("ahorro solo con una comisión válida", () => {
  assert.equal(ahorro(10000, "5"), 500);
  assert.equal(ahorro(9500, "3,5"), 333);
  for (const mal of ["", "0", "-2", "101", "abc"]) assert.equal(ahorro(10000, mal), null);
});
test("etiquetas salen de datos, no se inventan", () => {
  const ahora = new Date("2026-12-30T00:00:00Z");
  assert.deepEqual(etiquetas({ created_at: "2026-12-25T00:00:00Z", cantidad_duenos: "1" }, ahora), ["Nuevo", "Único dueño"]);
  assert.deepEqual(etiquetas({ created_at: "2026-12-20T00:00:00Z", cantidad_duenos: null }, ahora), []);
});
