import { mensajeDeError } from './errores';

const baseUrl = 'https://srv-gestion-0esn.onrender.com/api/usuarios';

export async function obtenerPersonas(token) {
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

export async function crearPersona(datos, token) {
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

export async function editarPersona(datos, id, token) {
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

export async function eliminarPersona(id, token) {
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
