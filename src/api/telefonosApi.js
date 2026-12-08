import { mensajeDeError } from './errores';

const baseUrl = 'https://srv-gestion-0esn.onrender.com/api/telefonos';

export async function obtenerTelefonos(token) {
  const respuesta = await fetch(baseUrl, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta));
  }

  return await respuesta.json();
}

export async function crearTelefono(datos, token) {
  const respuesta = await fetch(baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(datos)
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta));
  }

  return await respuesta.json();
}

export async function editarTelefono(datos, id, token) {
  const respuesta = await fetch(`${baseUrl}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(datos)
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta));
  }

  return await respuesta.json();
}

export async function eliminarTelefono(id, token) {
  const respuesta = await fetch(`${baseUrl}/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta));
  }

  return true;
}
