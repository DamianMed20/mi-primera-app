import * as FileSystem from 'expo-file-system/legacy';

const REMOVEBG_API_KEY = process.env.EXPO_PUBLIC_REMOVEBG_API_KEY;
const REMOVEBG_ENDPOINT = 'https://api.remove.bg/v1.0/removebg';

/**
 * Envía una imagen a remove.bg y devuelve la URI local del archivo
 * ya procesado (fondo transparente).
 */
export async function removeBackground(imageUri) {
  if (!REMOVEBG_API_KEY) {
    throw new Error(
      'Falta configurar EXPO_PUBLIC_REMOVEBG_API_KEY en tu archivo .env'
    );
  }

  const formData = new FormData();
  formData.append('image_file', {
    uri: imageUri,
    name: 'prenda.jpg',
    type: 'image/jpeg',
  });
  formData.append('size', 'auto');

  const response = await fetch(REMOVEBG_ENDPOINT, {
    method: 'POST',
    headers: {
      'X-Api-Key': REMOVEBG_API_KEY,
    },
    body: formData,
  });

  if (!response.ok) {
    let mensaje = `Error ${response.status} al quitar el fondo`;
    try {
      const errorJson = await response.json();
      mensaje = errorJson?.errors?.[0]?.title || mensaje;
    } catch (_) {
      // si no viene JSON, usamos el mensaje genérico
    }
    throw new Error(mensaje);
  }

  const blob = await response.blob();
  const base64 = await blobToBase64(blob);

  const fileUri = `${FileSystem.cacheDirectory}closet_${Date.now()}.png`;
  await FileSystem.writeAsStringAsync(fileUri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  return fileUri;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen procesada'));
    reader.onload = () => {
      const dataUrl = reader.result;
      const base64 = dataUrl.split(',')[1];
      resolve(base64);
    };
    reader.readAsDataURL(blob);
  });
}