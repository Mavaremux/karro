import imageCompression from "browser-image-compression";

const FORMATOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 15;

export interface OpcionesSubida {
  signal?: AbortSignal;
  /** Peso máximo del archivo original. */
  maxMB?: number;
}

/** Devuelve el motivo del rechazo, o null si el archivo se puede subir. */
export function validarImagen(file: File, maxMB = MAX_MB): string | null {
  if (!FORMATOS_PERMITIDOS.includes(file.type)) {
    return "Formato no permitido. Solo se aceptan imágenes JPG, PNG o WebP.";
  }
  if (file.size > maxMB * 1024 * 1024) {
    return `La imagen supera el tamaño máximo permitido de ${maxMB} MB.`;
  }
  return null;
}

/**
 * Valida, comprime (eliminando datos EXIF/GPS) y sube directamente a Cloudinary.
 * Lanza errores descriptivos en español si falta configuración o falla el proceso.
 */
export async function subirImagen(
  file: File,
  opciones?: OpcionesSubida
): Promise<string> {
  // 1. Validar variables de entorno requeridas
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "El servicio de imágenes no está configurado. Por favor, verifica las variables de entorno."
    );
  }

  // 2. Validación de archivo antes de procesar
  const rechazo = validarImagen(file, opciones?.maxMB);
  if (rechazo) throw new Error(rechazo);

  // 3. Compresión en cliente + Eliminación de datos EXIF (GPS y metadatos sensibles)
  let archivoParaSubir: File | Blob;
  try {
    archivoParaSubir = await imageCompression(file, {
      maxSizeMB: 0.8,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
      preserveExif: false, // Regla de seguridad: sin metadatos GPS
      signal: opciones?.signal,
    });
  } catch {
    if (opciones?.signal?.aborted) {
      throw new Error("Subida cancelada.");
    }
    throw new Error("No se pudo optimizar la imagen antes de subirla.");
  }

  if (opciones?.signal?.aborted) {
    throw new Error("Subida cancelada.");
  }

  // 4. Subida directa a Cloudinary con FormData
  const formData = new FormData();
  formData.append("file", archivoParaSubir);
  formData.append("upload_preset", uploadPreset);

  let response: Response;
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
        signal: opciones?.signal,
      }
    );
  } catch {
    if (opciones?.signal?.aborted) {
      throw new Error("Subida cancelada.");
    }
    throw new Error("Error de conexión al subir la imagen. Revisa tu internet.");
  }

  if (!response.ok) {
    throw new Error("Error al procesar la imagen en el servidor de imágenes.");
  }

  const data = await response.json();

  if (
    typeof data.secure_url !== "string" ||
    !data.secure_url.startsWith("https://res.cloudinary.com/")
  ) {
    throw new Error("La imagen subida no generó una dirección segura válida.");
  }

  return data.secure_url;
}
