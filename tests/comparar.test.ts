import test from "node:test";
import assert from "node:assert/strict";
import { alternarSeleccion, leerIds, mejores, resumen } from "../src/lib/comparar-logica.ts";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const C = "33333333-3333-4333-8333-333333333333";
const D = "44444444-4444-4444-8444-444444444444";

test("leerIds descarta inválidos y repetidos y corta en 3", () => {
  assert.deepEqual(leerIds(`${A},x,${A},${B},${C},${D}`), [A, B, C]);
  assert.deepEqual(leerIds(undefined), []);
  assert.deepEqual(leerIds([A, B]), []);
});
test("el 4.º carro no reemplaza a ninguno", () => {
  assert.deepEqual(alternarSeleccion([A, B, C], D), { ids: [A, B, C], lleno: true });
  assert.deepEqual(alternarSeleccion([A, B, C], B), { ids: [A, C], lleno: false });
  assert.deepEqual(alternarSeleccion([A], B), { ids: [A, B], lleno: false });
});
test("marca el mejor; empate marca a ambos; 0 cuenta; vacío nunca gana", () => {
  assert.deepEqual(mejores([9, 4, 6], "menor"), [false, true, false]);
  assert.deepEqual(mejores([2015, 2011, 2015], "mayor"), [true, false, true]);
  assert.deepEqual(mejores([0, 5, null], "menor"), [true, false, false]);
});
test("sin ganador si todos son iguales o solo hay un dato", () => {
  assert.deepEqual(mejores([5, 5], "menor"), [false, false]);
  assert.deepEqual(mejores([5, null, null], "menor"), [false, false, false]);
});
test("resumen dice la diferencia de precio y qué preguntar", () => {
  const autos = [
    { nombre: "Corolla", precio_usd: 9500, anio: 2015, km: 120000 },
    { nombre: "Aveo", precio_usd: 4200, anio: 2011, km: 160000 },
    { nombre: "Fiesta", precio_usd: 6300, anio: 2015, km: null },
  ];
  assert.deepEqual(resumen(autos), [
    "Aveo es el más barato: $2,100 menos que Fiesta.",
    "Más nuevos: Corolla y Fiesta (2015).",
    "Pregunta el kilometraje de: Fiesta.",
  ]);
  assert.deepEqual(resumen(autos.slice(0, 1)), []);
});
test("resumen con precios iguales no inventa un más barato", () => {
  const a = { nombre: "A", precio_usd: 5000, anio: 2010, km: 1 };
  assert.deepEqual(resumen([a, { ...a, nombre: "B" }]), ["Cuestan lo mismo.", "Todos son del año 2010."]);
});
