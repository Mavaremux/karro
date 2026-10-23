import imageCompression from "browser-image-compression";

interface SubirImagenResultado {
  url: string;
  isMock?: boolean;
}

/**
 * Comprime una imagen en el cliente y la sube directo a Cloudinary.
 * Si Cloudinary no está configurado en .env.local, devuelve una imagen mock
 * para permitir el testeo local del flujo de publicación sin bloqueos.
 */
export async function subirImagen(
  file: File,
  onProgress?: (progreso: number) => void
): Promise<SubirImagenResultado> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  // 1. Compresión en cliente (según sección 4 de contexto.md)
  const opciones = {
    maxSizeMB: 1,
    maxWidthOrHeight: 1600,
    useWebWorker: true,
  };

  let archivoComprimido: File | Blob = file;
  try {
    archivoComprimido = await imageCompression(file, opciones);
  } catch (err) {
    console.warn("No se pudo comprimir la imagen, usando original:", err);
  }

  // 2. Modo fallback si no hay Cloudinary configurado
  if (!cloudName || !uploadPreset) {
    console.warn(
      "⚠️ Cloudinary no configurado en variables de entorno. Usando imagen mock de prueba."
    );
    if (onProgress) onProgress(100);
    // Placeholder temático vehicular para desarrollo
    return {
      url: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
      isMock: true,
    };
  }

  // 3. Subida directa a Cloudinary con FormData (sección 8)
  const formData = new FormData();
  formData.append("file", archivoComprimido);
  formData.append("upload_preset", uploadPreset);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`
    );

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const porcentaje = Math.round((event.loaded / event.total) * 100);
          onProgress(porcentaje);
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const data = JSON.parse(xhr.responseText);
        resolve({ url: data.secure_url });
      } else {
        reject(new Error(`Error al subir imagen a Cloudinary: ${xhr.statusText}`));
      }
    };

    xhr.onerror = () => reject(new Error("Error de red al conectar con Cloudinary"));
    xhr.send(formData);
  });
}
