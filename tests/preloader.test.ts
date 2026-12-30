import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

/** Cuerpo de un @keyframes, contando llaves. */
function keyframes(nombre: string): string {
  const inicio = css.indexOf(`@keyframes ${nombre} {`);
  assert.ok(inicio >= 0, `falta @keyframes ${nombre}`);
  const abre = css.indexOf("{", inicio);
  let nivel = 0;
  for (let i = abre; i < css.length; i++) {
    if (css[i] === "{") nivel++;
    else if (css[i] === "}" && --nivel === 0) return css.slice(abre + 1, i);
  }
  throw new Error(`@keyframes ${nombre} sin cerrar`);
}

// Cualquier otra propiedad (p. ej. visibility) saca la animación del compositor y se traba al hidratar.
test("el preloader solo anima transform y opacity", () => {
  for (const nombre of ["karro-preloader-sale", "karro-preloader-letras", "karro-preloader-rueda"]) {
    const propiedades = [...keyframes(nombre).matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
    assert.ok(propiedades.length > 0, nombre);
    for (const p of propiedades) assert.match(p, /^(transform|opacity)$/, `${nombre} anima ${p}`);
  }
});

test("las entradas de la página esperan a que la cortina se vaya", () => {
  for (const clase of ["karro-focus-in", "karro-char-in", "karro-subir", "karro-expandir", "karro-finale-logo", "karro-finale-tagline", "karro-finale-glow"]) {
    const regla = css.match(new RegExp(`(^|\\n)\\.${clase} \\{[^}]*\\}`))?.[0] ?? "";
    assert.ok(regla.includes("var(--tras-cortina, 0ms)"), `${clase} no espera a la cortina`);
  }
});
