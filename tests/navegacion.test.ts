import test from "node:test";
import assert from "node:assert/strict";
import { ENLACES, enlaceActivo } from "../src/components/layout/enlaces.ts";

const activos = (ruta: string) => ENLACES.filter((e) => enlaceActivo(e, ruta)).map((e) => e.label);

test("la barra lleva los cuatro destinos, en orden", () => {
  assert.deepEqual(ENLACES.map((e) => e.href), ["/", "/comparar", "/publicar", "/mis-autos"]);
});
test("Explorar solo está activa en la portada", () => {
  assert.deepEqual(activos("/"), ["Explorar"]);
  assert.deepEqual(activos("/autos/123"), []);
});
test("editar un auto sigue siendo Mis autos", () => {
  assert.deepEqual(activos("/mis-autos/123/editar"), ["Mis autos"]);
  assert.deepEqual(activos("/mis-autos-viejos"), []);
});
test("nunca hay dos activas", () => {
  for (const { href, label } of ENLACES) assert.deepEqual(activos(href), [label]);
});
