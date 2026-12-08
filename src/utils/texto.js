export function normalizarTexto(valor) {
  return String(valor || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function coincideTexto(valor, busqueda) {
  const texto = normalizarTexto(busqueda);
  if (!texto) return true;
  return normalizarTexto(valor).includes(texto);
}

export function coincideAlguno(valores, busqueda) {
  const texto = normalizarTexto(busqueda);
  if (!texto) return true;
  return valores.some((valor) => normalizarTexto(valor).includes(texto));
}
