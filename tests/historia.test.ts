import test from "node:test";
import assert from "node:assert/strict";
import { anchoEm, columnasHistoria, nombreCorto, tamanoPrecio } from "../src/lib/kit.ts";

const DATOS = { km: 250000, transmision: "manual" as const, ciudad: "Porlamar" };

test("las columnas van en orden y con su etiqueta", () => {
  assert.deepEqual(columnasHistoria(DATOS), [
    { etiqueta: "Kilómetros", valor: "250,000" },
    { etiqueta: "Caja", valor: "Manual" },
    { etiqueta: "Ciudad", valor: "Porlamar" },
  ]);
});
test("un dato que falta quita su columna sin dejar hueco", () => {
  assert.deepEqual(columnasHistoria({ ...DATOS, km: null }).map((c) => c.etiqueta), ["Caja", "Ciudad"]);
  assert.deepEqual(columnasHistoria({ ...DATOS, transmision: null }).map((c) => c.etiqueta), ["Kilómetros", "Ciudad"]);
  assert.deepEqual(columnasHistoria({ km: null, transmision: null, ciudad: " " }), []);
});
test("cero kilómetros es un dato", () => {
  assert.equal(columnasHistoria({ ...DATOS, km: 0 })[0].valor, "0");
});
test("un nombre normal queda completo", () => {
  assert.equal(nombreCorto({ marca: "Chevrolet", modelo: "Optra", anio: 2009 }, 21), "Chevrolet Optra 2009");
});
test("un nombre largo cabe en una línea, con puntos suspensivos y el año", () => {
  for (const modelo of ["Grand Cherokee Limited Edition 4x4 Overland", "GRAND CHEROKEE LIMITED EDITION", "W".repeat(60)]) {
    const nombre = nombreCorto({ marca: "Jeep", modelo, anio: 2008 }, 21);
    assert.match(nombre, /^Jeep .*… 2008$/);
    assert.ok(anchoEm(nombre) <= 21);
  }
});
test("el precio usa su tamaño completo mientras cabe", () => {
  assert.equal(tamanoPrecio(10000, 132, 936), 132);
  assert.equal(tamanoPrecio(1250000, 132, 936), 132);
});
test("un precio grande se reduce hasta caber", () => {
  const grande = tamanoPrecio(2_000_000_000, 132, 936);
  assert.ok(grande < 132 && grande > 60);
  assert.ok(tamanoPrecio(2_000_000_000, 132, 500) < grande);
});
