// Lee el mensaje de error que devuelve el backend.
// Si la respuesta no trae un mensaje claro, devuelve el codigo HTTP.
export async function mensajeDeError(respuesta) {
  try {
    const datos = await respuesta.json();
    if (datos && datos.error) {
      return datos.error;
    }
    if (Array.isArray(datos.detalles) && datos.detalles.length > 0) {
      return datos.detalles.map((detalle) => detalle.mensaje).join('. ');
    }
  } catch (error) {
    // La respuesta no era JSON.
  }
  return `Error HTTP ${respuesta.status}`;
}
