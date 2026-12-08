import { Platform } from 'react-native';
import { fetch } from 'expo/fetch';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { mensajeDeError } from './errores';

const url = 'https://srv-reportes-bjwk.onrender.com/api/reportes/personas';

function nombreDelReporte() {
  const fecha = new Date().toISOString().slice(0, 10);
  return `reporte_personas_${fecha}.pdf`;
}

export async function descargarReporte(token) {
  const respuesta = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/pdf'
    }
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta));
  }

  const nombre = nombreDelReporte();

  if (Platform.OS === 'web') {
    const blob = await respuesta.blob();
    const urlDescarga = globalThis.URL.createObjectURL(blob);
    const enlace = globalThis.document.createElement('a');
    enlace.href = urlDescarga;
    enlace.download = nombre;
    enlace.click();
    setTimeout(() => globalThis.URL.revokeObjectURL(urlDescarga), 1000);
    return;
  }

  const archivo = new File(Paths.cache, nombre);
  await archivo.write(await respuesta.bytes());

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(archivo.uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Compartir reporte'
    });
    return;
  }

  await archivo.preview({ title: 'Reporte de personas' });
}
