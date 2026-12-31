import test from "node:test";
import assert from "node:assert/strict";
import { condicionesBusqueda } from "../src/lib/filtros.ts";

test("cada palabra se busca en la marca y el modelo", () => {
  assert.deepEqual(condicionesBusqueda("Ford Explorer"), [
    'marca.ilike."%Ford%",modelo.ilike."%Ford%"',
    'marca.ilike."%Explorer%",modelo.ilike."%Explorer%"',
  ]);
});
test("camionetas busca modelos y marcas de camioneta, no la palabra", () => {
  for (const q of ["Camionetas", "camioneta"]) {
    const [condicion, ...resto] = condicionesBusqueda(q);
    assert.equal(resto.length, 0);
    for (const parte of ['modelo.ilike."%Explorer%"', 'modelo.ilike."%Hilux%"', 'marca.ilike."Jeep"']) {
      assert.ok(condicion.split(",").includes(parte), parte);
    }
  }
});
test("camionetas se combina con otra palabra", () => {
  const condiciones = condicionesBusqueda("camionetas Toyota");
  assert.equal(condiciones.length, 2);
  assert.ok(condiciones[1].startsWith('marca.ilike."%Toyota%"'));
});
