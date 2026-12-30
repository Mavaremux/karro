import test from "node:test";
import assert from "node:assert/strict";
import { redactarMensaje } from "../src/lib/contacto.ts";
import { compraSchema } from "../src/lib/validators.ts";

const VACIO = { nombre: "Ana", pagos: [], ciudad: "", disponibilidad: null };

test("solo el nombre es obligatorio", () => {
  assert.equal(compraSchema.safeParse(VACIO).success, true);
  assert.equal(compraSchema.safeParse({ ...VACIO, nombre: "   " }).success, false);
  assert.equal(compraSchema.safeParse({ ...VACIO, nombre: "A" }).success, false);
});
test("el nombre no puede meter otras líneas en el mensaje", () => {
  assert.equal(compraSchema.parse({ ...VACIO, nombre: "  Ana\n\nPérez " }).nombre, "Ana Pérez");
});
test("rechaza opciones que no existen", () => {
  assert.equal(compraSchema.safeParse({ ...VACIO, pagos: ["cripto"] }).success, false);
  assert.equal(compraSchema.safeParse({ ...VACIO, ciudad: "Miami" }).success, false);
  assert.equal(compraSchema.safeParse({ ...VACIO, disponibilidad: "nunca" }).success, false);
});
test("el mensaje mínimo presenta al comprador y pregunta por el carro", () => {
  assert.equal(
    redactarMensaje("Toyota Corolla 2015", compraSchema.parse(VACIO)),
    "Hola, soy Ana. Vi tu Toyota Corolla 2015 en KARRO y me interesa comprarlo. ¿Sigue disponible?"
  );
});
test("el mensaje completo lleva las formas de pago en el orden del catálogo", () => {
  const compra = compraSchema.parse({
    nombre: "Ana",
    pagos: ["usdt", "efectivo"],
    ciudad: "Caracas",
    disponibilidad: "fin_de_semana",
  });
  assert.deepEqual(redactarMensaje("Kia Rio 2012", compra).split("\n").slice(1), [
    "Forma de pago: Contado efectivo, USDT.",
    "Estoy en Caracas.",
    "Puedo ir a revisarlo con un mecánico el fin de semana.",
  ]);
});
