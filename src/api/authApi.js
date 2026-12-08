import { mensajeDeError } from './errores';

const baseUrl = 'https://srv-autenticacion-ep8y.onrender.com/api/auth';

export async function login(correo, contraseña) {
  const cuerpo = {
    correo: correo,
    password: contraseña
  };

  const respuesta = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cuerpo)
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta));
  }

  return await respuesta.json();
}

export async function registrar(correo, contraseña, nombre) {
  const cuerpo = {
    correo: correo,
    password: contraseña,
    nombre: nombre
  };

  const respuesta = await fetch(`${baseUrl}/registro`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cuerpo)
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta));
  }

  return await respuesta.json();
}

export async function obtenerPerfil(token) {
  const respuesta = await fetch(`${baseUrl}/perfil`, {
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

export async function verificarCodigo(correo, codigo) {
  const cuerpo = {
    correo: correo,
    codigo: codigo
  };

  const respuesta = await fetch(`${baseUrl}/verificar`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cuerpo)
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta));
  }

  return await respuesta.json();
}

export async function reenviarVerificacion(correo) {
  const cuerpo = {
    correo: correo
  };

  const respuesta = await fetch(`${baseUrl}/reenviar-verificacion`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cuerpo)
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta));
  }

  return await respuesta.json();
}

export function urlOAuth(proveedor) {
  return `${baseUrl}/${proveedor}`;
}

export async function canjearCodigoOAuth(codigo) {
  const cuerpo = {
    codigo: codigo
  };

  const respuesta = await fetch(`${baseUrl}/oauth/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cuerpo)
  });

  if (!respuesta.ok) {
    throw new Error(await mensajeDeError(respuesta));
  }

  return await respuesta.json();
}
