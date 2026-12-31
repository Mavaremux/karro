// Descarga Satoshi (Regular y Medium) desde Fontshare antes de compilar. No va en git: la licencia
// (ITF Free Font License 2.0, §02) permite usarla en la web propia, pero no distribuirla en repositorios
// ni convertirla de formato. Por eso se guarda el OTF oficial tal cual, fuera de public/.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { inflateRawSync } from "node:zlib";

const ORIGEN = "https://api.fontshare.com/v2/fonts/download/satoshi";
const CARPETA = new URL("../fuentes/", import.meta.url);
const ARCHIVOS = ["Satoshi-Regular.otf", "Satoshi-Medium.otf"];

const esOtf = (datos) => datos.length > 10_000 && datos.toString("latin1", 0, 4) === "OTTO";

async function yaEstan() {
  try {
    const datos = await Promise.all(ARCHIVOS.map((a) => readFile(new URL(a, CARPETA))));
    return datos.every(esOtf);
  } catch {
    return false;
  }
}

/** Saca un archivo del zip por el final de su ruta, leyendo el directorio central. */
function extraer(zip, nombre) {
  const fin = zip.lastIndexOf(Buffer.from("PK\x05\x06", "latin1"));
  if (fin < 0) throw new Error("la descarga no es un zip");
  let p = zip.readUInt32LE(fin + 16);
  for (let i = zip.readUInt16LE(fin + 10); i > 0; i--) {
    const [largo, extra, comentario] = [28, 30, 32].map((o) => zip.readUInt16LE(p + o));
    if (zip.toString("utf8", p + 46, p + 46 + largo).endsWith(`/OTF/${nombre}`)) {
      const local = zip.readUInt32LE(p + 42);
      const inicio = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const datos = zip.subarray(inicio, inicio + zip.readUInt32LE(p + 20));
      const salida = zip.readUInt16LE(p + 10) === 0 ? datos : inflateRawSync(datos);
      if (!esOtf(salida)) throw new Error(`${nombre} no es un OTF válido`);
      return salida;
    }
    p += 46 + largo + extra + comentario;
  }
  throw new Error(`el zip no trae ${nombre}`);
}

async function descargar() {
  const respuesta = await fetch(ORIGEN, { signal: AbortSignal.timeout(30_000) });
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
  const zip = Buffer.from(await respuesta.arrayBuffer());
  const datos = ARCHIVOS.map((a) => extraer(zip, a));
  await mkdir(CARPETA, { recursive: true });
  await Promise.all(ARCHIVOS.map((a, i) => writeFile(new URL(a, CARPETA), datos[i])));
}

if (!(await yaEstan())) {
  try {
    await descargar().catch(descargar); // un segundo intento por si fue un corte de red
    console.log("Satoshi descargada en fuentes/");
  } catch (error) {
    console.error(
      `\nNo se pudo descargar Satoshi (${error.message}). La imagen de la historia la necesita.\n` +
        `Reintenta, o baja ${ORIGEN} a mano y copia ${ARCHIVOS.join(" y ")} en fuentes/.\n`
    );
    process.exit(1);
  }
}
