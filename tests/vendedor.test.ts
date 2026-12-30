import test from "node:test";
import assert from "node:assert/strict";
import { nombreVendedor, textoActivos } from "../src/lib/vendedor-logica.ts";

test("el nombre del negocio manda sobre el de la cuenta", () => {
  assert.equal(nombreVendedor({ tipo: "concesionario", nombre: "Ana" }, { nombre: "Autos Ana" }), "Autos Ana");
});
test("sin nombre público se dice qué tipo de cuenta es", () => {
  assert.equal(nombreVendedor({ tipo: "particular", nombre: null }, null), "Particular");
  assert.equal(nombreVendedor({ tipo: "concesionario", nombre: null }, null), "Concesionario");
});
test("un nombre en blanco cuenta como vacío", () => {
  assert.equal(nombreVendedor({ tipo: "particular", nombre: "  " }, null), "Particular");
});
test("sin fila pública no se inventa un vendedor", () => {
  assert.equal(nombreVendedor(null, null), null);
});
test("autos activos en singular y plural", () => {
  assert.equal(textoActivos(1), "1 auto activo");
  assert.equal(textoActivos(4), "4 autos activos");
});
