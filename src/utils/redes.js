const PREFIJOS = {
  facebook: 'https://www.facebook.com/',
  instagram: 'https://www.instagram.com/',
  x: 'https://x.com/',
  twitter: 'https://twitter.com/',
  tiktok: 'https://www.tiktok.com/@',
  linkedin: 'https://www.linkedin.com/in/',
  youtube: 'https://www.youtube.com/@',
  github: 'https://github.com/',
  snapchat: 'https://www.snapchat.com/add/',
  pinterest: 'https://www.pinterest.com/',
  telegram: 'https://t.me/',
  whatsapp: 'https://wa.me/',
  threads: 'https://www.threads.net/@',
  twitch: 'https://www.twitch.tv/',
  discord: 'https://discord.com/users/',
  reddit: 'https://www.reddit.com/user/',
  behance: 'https://www.behance.net/',
  dribbble: 'https://dribbble.com/'
};

function claveRed(nombre) {
  return String(nombre || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function pareceDominio(valor) {
  if (/^www\./i.test(valor)) return true;
  return valor.includes('/') && valor.split('/')[0].includes('.');
}

export function prefijoRedSocial(nombre) {
  return PREFIJOS[claveRed(nombre)] || 'https://';
}

export function completarUrlPerfil(nombreRed, valor) {
  const texto = String(valor || '').trim();
  if (!texto) return '';
  if (/^https?:\/\//i.test(texto)) return texto;
  if (texto.startsWith('//')) return `https:${texto}`;
  if (pareceDominio(texto)) return `https://${texto}`;

  const prefijo = prefijoRedSocial(nombreRed);
  let resto = texto.startsWith('@') ? texto.slice(1) : texto;
  if (prefijo.endsWith('/') && resto.startsWith('/')) {
    resto = resto.slice(1);
  }
  return `${prefijo}${resto}`;
}
