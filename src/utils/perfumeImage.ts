/**
 * Genera una imagen SVG de frasco de perfume de lujo única por perfume
 * para garantizar que cada fragancia siempre tenga una visual nítida
 * sin depender de URLs externas que puedan fallar.
 */
const PALETTES: Record<string, [string, string, string]> = {
  hombre: ['#0f172a', '#334155', '#38bdf8'],
  mujer: ['#881337', '#be123c', '#fda4af'],
  unisex: ['#1e1b4b', '#4338ca', '#34d399'],
};

export function getPerfumeImageSrc(perfume: {
  id?: number;
  name: string;
  brand: string;
  category?: string;
  imageUrl?: string;
}): string {
  if (perfume.imageUrl && perfume.imageUrl.trim().length > 0) {
    return perfume.imageUrl.trim();
  }
  const [dark, mid, accent] = PALETTES[perfume.category || 'unisex'] || PALETTES.unisex;
  const safeBrand = perfume.brand.slice(0, 18).replace(/[<>&"']/g, '');
  const safeName = perfume.name.slice(0, 18).replace(/[<>&"']/g, '');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 360" width="320" height="360">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="100%" stop-color="#e2e8f0"/>
      </linearGradient>
      <linearGradient id="bottle" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${dark}"/>
        <stop offset="65%" stop-color="${mid}"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0.75"/>
      </linearGradient>
    </defs>
    <rect width="320" height="360" rx="28" fill="url(#bg)"/>
    <circle cx="250" cy="70" r="65" fill="${accent}" fill-opacity="0.16"/>
    <circle cx="70" cy="290" r="75" fill="${mid}" fill-opacity="0.12"/>
    <rect x="132" y="48" width="56" height="34" rx="6" fill="#0f172a"/>
    <rect x="142" y="82" width="36" height="14" rx="3" fill="#94a3b8"/>
    <rect x="82" y="96" width="156" height="208" rx="26" fill="url(#bottle)" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2"/>
    <rect x="102" y="138" width="116" height="106" rx="12" fill="#ffffff" fill-opacity="0.92"/>
    <text x="160" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" letter-spacing="2" fill="#475569">${safeBrand.toUpperCase()}</text>
    <text x="160" y="202" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="700" fill="#0f172a">${safeName}</text>
    <text x="160" y="226" text-anchor="middle" font-family="sans-serif" font-size="9" letter-spacing="1.5" fill="#64748b">SILLAGE IA · EDP</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
