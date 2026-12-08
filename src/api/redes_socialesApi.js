import { mensajeDeError } from './errores';

const baseRedes = 'https://srv-gestion-0esn.onrender.com/api/redes-sociales';
const basePerfiles = 'https://srv-gestion-0esn.onrender.com/api/perfiles-sociales';

export async function obtenerRedes(token) {
  const respuesta = await fetch(baseRedes, {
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

export async function crearRed(datos, token) {
  const respuesta = await fetch(baseRedes, {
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

export async function editarRedSocial(id, datos, token) {
  const respuesta = await fetch(`${baseRedes}/${id}`, {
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

export async function eliminarRedSocial(id, token) {
  const respuesta = await fetch(`${baseRedes}/${id}`, {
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

export async function crearPerfilSocial(datos, token) {
  const respuesta = await fetch(basePerfiles, {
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

export async function obtenerPerfilesSociales(token) {
  const respuesta = await fetch(basePerfiles, {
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

export async function editarPerfilSocial(redSocialId, usuarioId, urlPerfil, token) {
  const respuesta = await fetch(`${basePerfiles}/${redSocialId}/${usuarioId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ urlPerfil: urlPerfil })
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta));
  }

  return await respuesta.json();
}

export async function eliminarPerfilSocial(redSocialId, usuarioId, token) {
  const respuesta = await fetch(`${basePerfiles}/${redSocialId}/${usuarioId}`, {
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
