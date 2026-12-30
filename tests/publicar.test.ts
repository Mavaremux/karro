import test from "node:test";
import assert from "node:assert/strict";
import { FALLO_PUBLICAR, resultadoPublicar, SESION_VENCIDA } from "../src/lib/publicar.ts";

const error = (code: string, hint: string | null = null, message = "interno") => ({ code, hint, message });

test("publicado: devuelve el id para armar el enlace", () => {
  assert.deepEqual(resultadoPublicar({ id: "abc" }, null), { ok: true, id: "abc" });
});
test("sesión vencida", () => {
  assert.deepEqual(resultadoPublicar(null, error("PGRST301")), { ok: false, error: SESION_VENCIDA });
});
test("un límite de la cuenta se explica con el mensaje de la base", () => {
  assert.deepEqual(resultadoPublicar(null, error("P0001", "limite_diario", "Llegaste a 5 publicaciones.")), {
    ok: false,
    error: "Llegaste a 5 publicaciones.",
  });
});
test("cualquier otro error no muestra detalles internos", () => {
  assert.deepEqual(resultadoPublicar(null, error("23514")), { ok: false, error: FALLO_PUBLICAR });
  assert.deepEqual(resultadoPublicar(null, null), { ok: false, error: FALLO_PUBLICAR });
});
