import test from "node:test";
import assert from "node:assert/strict";
import { estadoCuenta, vuelveARevision } from "../src/lib/concesionario-estado.ts";
import { concesionarioSchema, declaracionSchema, erroresPorCampo } from "../src/lib/validators.ts";

const VALIDO = {
  nombre_comercial: "Autos Oriente",
  ciudad: "Maturín",
  experiencia: "1_3",
  modalidad: "local",
  direccion: "Av. Bolívar, local 4",
  mapa_url: "",
  zona: "",
  responsable_nombre: "Ana Pérez",
  responsable_cargo: "Dueña",
  whatsapp: "0414 1234567",
  rif: "j123456789",
  enlace: "@autosoriente",
};

test("una solicitud pendiente nunca se muestra como desactivada", () => {
  assert.equal(estadoCuenta("particular", "pendiente"), "en_revision");
  assert.equal(estadoCuenta("concesionario", "pendiente"), "en_revision");
});
test("cada estado de la solicitud tiene el suyo", () => {
  assert.equal(estadoCuenta("particular", null), "sin_solicitud");
  assert.equal(estadoCuenta("particular", "rechazada"), "rechazada");
  assert.equal(estadoCuenta("particular", "sin_solicitar"), "incompleta");
  assert.equal(estadoCuenta("concesionario", "aprobada"), "aprobada");
});
test("aprobada pero devuelta a particular a mano es la única desactivada", () => {
  assert.equal(estadoCuenta("particular", "aprobada"), "desactivada");
});
test("concesionario anterior a los datos del negocio", () => {
  assert.equal(estadoCuenta("concesionario", null), "sin_datos");
});
test("solo una cuenta aprobada que cambia nombre o RIF vuelve a revisión", () => {
  const antes = { verificacion: "aprobada" as const, nombre_comercial: "Autos Oriente", rif: "J-12345678-9" };
  assert.equal(vuelveARevision(antes, { nombre_comercial: "Autos Oriente", rif: "j123456789" }), false);
  assert.equal(vuelveARevision(antes, { nombre_comercial: " Autos Oriente ", rif: "J-12345678-9" }), false);
  assert.equal(vuelveARevision(antes, { nombre_comercial: "Autos Sur", rif: "J-12345678-9" }), true);
  assert.equal(vuelveARevision(antes, { nombre_comercial: "Autos Oriente", rif: "J-12345678-0" }), true);
  assert.equal(vuelveARevision({ ...antes, verificacion: "pendiente" }, { nombre_comercial: "Otro", rif: "" }), false);
});
test("la solicitud exige RIF y enlace, y los normaliza", () => {
  const datos = concesionarioSchema.parse(VALIDO);
  assert.equal(datos.rif, "J-12345678-9");
  assert.equal(datos.enlace, "https://instagram.com/autosoriente");
  assert.ok(erroresPorCampo(concesionarioSchema.safeParse({ ...VALIDO, rif: "" }).error).rif);
  assert.ok(erroresPorCampo(concesionarioSchema.safeParse({ ...VALIDO, enlace: " " }).error).enlace);
});
test("sin declarar que los datos son ciertos no se envía", () => {
  assert.equal(declaracionSchema.safeParse({ declaracion: false }).success, false);
  assert.equal(declaracionSchema.safeParse({}).success, false);
  assert.equal(declaracionSchema.safeParse({ declaracion: true }).success, true);
});
test("nadie envía verificacion ni tipo: el esquema los descarta", () => {
  const datos = concesionarioSchema.parse({ ...VALIDO, verificacion: "aprobada", tipo: "concesionario" });
  assert.equal("verificacion" in datos || "tipo" in datos, false);
});
