import test from "node:test";
import assert from "node:assert/strict";

process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = "karro";
const { tarjetaEnlace } = await import("../src/lib/kit.ts");

const FOTO = "https://res.cloudinary.com/karro/image/upload/v1/carro.webp";
const AUTO = { marca: "Toyota", modelo: "Corolla", anio: 2015, precio_usd: 9500, estado: "activo" as const };
const url = (cambio: object = {}, foto: string | undefined = FOTO) => tarjetaEnlace({ ...AUTO, ...cambio }, foto)!;

test("la tarjeta es un JPG de 1200x630 con precio, nombre y KARRO", () => {
  const u = url();
  assert.ok(u.startsWith("https://res.cloudinary.com/karro/image/upload/c_fill,"));
  assert.ok(u.endsWith("/f_jpg,q_auto/v1/carro.webp"));
  assert.ok(u.includes("w_1200,h_630"));
  assert.ok(u.includes(":%249%252C500,")); // $9,500 con la coma doblemente escapada
  assert.ok(u.includes(":Toyota%20Corolla%202015,"));
  assert.ok(u.includes(":KARRO,"));
});
test("dice Vendido solo si está vendido", () => {
  assert.ok(url({ estado: "vendido" }).includes("Vendido"));
  assert.ok(!url().includes("Vendido"));
});
test("un nombre largo se recorta y conserva el año", () => {
  const u = url({ marca: "Jeep", modelo: "Grand Cherokee Limited Edition 4x4 Overland Summit Reserve" });
  assert.ok(u.includes("%E2%80%A6%202015,"));
  assert.ok(!u.includes("Summit"));
});
test("acentos, comas, barras y porcentajes no rompen la URL", () => {
  const u = url({ marca: "Citroën", modelo: "Piña 1,6 a/b 100%" });
  assert.ok(u.includes(":Citro%C3%ABn%20Pi%C3%B1a%201%252C6%20a%252Fb%20100%2525%202015,"));
});
test("quita lo que Cloudinary rechaza: emojis, saltos de línea y variables $()", () => {
  const u = url({ modelo: "Corolla 🚗\n$(x) cuidado" });
  assert.ok(u.includes(":Toyota%20Corolla%20(x)%20cuidado%202015,"));
});
test("sin foto, o con foto ajena, no hay tarjeta", () => {
  assert.equal(tarjetaEnlace(AUTO, undefined), null);
  assert.equal(tarjetaEnlace(AUTO, "https://res.cloudinary.com/otra/image/upload/v1/x.jpg"), null);
  assert.equal(tarjetaEnlace(AUTO, "https://malo.com/x.jpg"), null);
});
test("no lleva datos privados aunque lleguen en el objeto", () => {
  const u = url({ whatsapp: "584141234567", user_id: "secreto", descripcion: "llámame" });
  assert.ok(!/584141234567|secreto|ll%C3%A1mame/.test(u));
});
