const fs = require('fs');
const path = require('path');

const postersDir = path.join(__dirname, '../../frontend/public/media/posters');
const backdropsDir = path.join(__dirname, '../../frontend/public/media/backdrops');

fs.mkdirSync(postersDir, { recursive: true });
fs.mkdirSync(backdropsDir, { recursive: true });

const artworkConfigs = [
  {
    slug: 'quantum-horizon',
    title: 'QUANTUM HORIZON',
    tagline: 'BEYOND TIME LIES THE SIGNAL',
    genre: 'SCI-FI • ADVENTURE',
    c1: '#09071a',
    c2: '#3b1c71',
    accent: '#a855f7',
    accent2: '#ef4444',
    motif: 'orbital',
  },
  {
    slug: 'crimson-syndicate',
    title: 'CRIMSON SYNDICATE',
    tagline: 'EVERY CIPHER HAS A PRICE',
    genre: 'ACTION • CRIME',
    c1: '#12060a',
    c2: '#581124',
    accent: '#ef4444',
    accent2: '#a855f7',
    motif: 'grid',
  },
  {
    slug: 'echoes-of-solaris',
    title: 'ECHOES OF SOLARIS',
    tagline: 'THE OCEAN REMEMBERS',
    genre: 'SCI-FI • MYSTERY',
    c1: '#070b18',
    c2: '#1d2d58',
    accent: '#8b5cf6',
    accent2: '#ec4899',
    motif: 'waves',
  },
  {
    slug: 'the-last-symphony',
    title: 'THE LAST SYMPHONY',
    tagline: 'HEAR WHAT SILENCE HOLDS',
    genre: 'DRAMA • ROMANCE',
    c1: '#140c1c',
    c2: '#402153',
    accent: '#c084fc',
    accent2: '#f43f5e',
    motif: 'sound',
  },
  {
    slug: 'shadow-protocol',
    title: 'SHADOW PROTOCOL',
    tagline: 'TWELVE HOURS TO IMPACT',
    genre: 'ACTION • THRILLER',
    c1: '#09090f',
    c2: '#2d132c',
    accent: '#dc2626',
    accent2: '#9333ea',
    motif: 'radar',
  },
  {
    slug: 'velvet-alibi',
    title: 'VELVET ALIBI',
    tagline: 'LONDON 1958. ONE FATAL CHORD.',
    genre: 'CRIME • MYSTERY',
    c1: '#130b14',
    c2: '#3b1530',
    accent: '#e11d48',
    accent2: '#a855f7',
    motif: 'spotlight',
  },
  {
    slug: 'aether-and-ash',
    title: 'AETHER & ASH',
    tagline: 'CHART THE SEVENTH HORIZON',
    genre: 'FANTASY • ANIMATION',
    c1: '#0c0820',
    c2: '#432371',
    accent: '#a855f7',
    accent2: '#fb7185',
    motif: 'stars',
  },
  {
    slug: 'midnight-frequencies',
    title: 'MIDNIGHT FREQUENCIES',
    tagline: 'DO NOT ANSWER AFTER 12:00',
    genre: 'HORROR • MYSTERY',
    c1: '#07070c',
    c2: '#290d1b',
    accent: '#ef4444',
    accent2: '#7c3aed',
    motif: 'sound',
  },
  {
    slug: 'glass-empire',
    title: 'GLASS EMPIRE',
    tagline: 'CODE BECOMES LAW',
    genre: 'DRAMA • SCI-FI',
    c1: '#0a0b16',
    c2: '#231942',
    accent: '#9333ea',
    accent2: '#f43f5e',
    motif: 'grid',
  },
  {
    slug: 'grand-bazaar-heist',
    title: 'GRAND BAZAAR HEIST',
    tagline: 'ONE CLOCK. ZERO RULES.',
    genre: 'COMEDY • CRIME',
    c1: '#160b18',
    c2: '#4a154b',
    accent: '#f43f5e',
    accent2: '#c084fc',
    motif: 'orbital',
  },
  {
    slug: 'neon-samurai',
    title: 'NEON SAMURAI',
    tagline: 'HONOR IN A SYNTHETIC AGE',
    genre: 'ACTION • SCI-FI',
    c1: '#090414',
    c2: '#4a0e2e',
    accent: '#ef4444',
    accent2: '#a855f7',
    motif: 'radar',
  },
  {
    slug: 'letters-from-lisbon',
    title: 'LETTERS FROM LISBON',
    tagline: 'SEVEN SUMMERS BETWEEN PAGES',
    genre: 'ROMANCE • DRAMA',
    c1: '#150b1c',
    c2: '#4c1d4c',
    accent: '#fb7185',
    accent2: '#c084fc',
    motif: 'waves',
  },
];

const renderMotif = (motif, accent, accent2, w, h) => {
  const cx = w / 2;
  const cy = h * 0.42;
  switch (motif) {
    case 'orbital':
      return `
        <circle cx="${cx}" cy="${cy}" r="${Math.min(w, h) * 0.25}" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="2" />
        <ellipse cx="${cx}" cy="${cy}" rx="${Math.min(w, h) * 0.36}" ry="${Math.min(w, h) * 0.12}" transform="rotate(-22 ${cx} ${cy})" fill="none" stroke="${accent2}" stroke-opacity="0.55" stroke-width="2" />
        <circle cx="${cx}" cy="${cy}" r="${Math.min(w, h) * 0.09}" fill="url(#orb)" />
      `;
    case 'grid':
      return `
        <g stroke="${accent}" stroke-opacity="0.18" stroke-width="1">
          <line x1="0" y1="${h * 0.65}" x2="${w}" y2="${h * 0.65}" />
          <line x1="0" y1="${h * 0.72}" x2="${w}" y2="${h * 0.72}" />
          <line x1="0" y1="${h * 0.80}" x2="${w}" y2="${h * 0.80}" />
          <line x1="${w * 0.2}" y1="${h * 0.5}" x2="0" y2="${h}" />
          <line x1="${w * 0.4}" y1="${h * 0.5}" x2="${w * 0.25}" y2="${h}" />
          <line x1="${w * 0.6}" y1="${h * 0.5}" x2="${w * 0.75}" y2="${h}" />
          <line x1="${w * 0.8}" y1="${h * 0.5}" x2="${w}" y2="${h}" />
        </g>
        <polygon points="${cx},${cy - 90} ${cx + 85},${cy + 55} ${cx - 85},${cy + 55}" fill="none" stroke="${accent2}" stroke-opacity="0.55" stroke-width="2.5" />
      `;
    case 'waves':
      return `
        <path d="M0 ${cy + 20} Q ${w * 0.25} ${cy - 45}, ${w * 0.5} ${cy + 15} T ${w} ${cy - 10}" fill="none" stroke="${accent}" stroke-opacity="0.5" stroke-width="2.5" />
        <path d="M0 ${cy + 55} Q ${w * 0.25} ${cy - 10}, ${w * 0.5} ${cy + 45} T ${w} ${cy + 20}" fill="none" stroke="${accent2}" stroke-opacity="0.4" stroke-width="2" />
        <circle cx="${cx}" cy="${cy - 45}" r="${Math.min(w, h) * 0.11}" fill="url(#orb)" />
      `;
    case 'sound':
      return `
        <g stroke="${accent}" stroke-linecap="round" stroke-width="4" stroke-opacity="0.6">
          <line x1="${cx - 90}" y1="${cy - 20}" x2="${cx - 90}" y2="${cy + 20}" />
          <line x1="${cx - 60}" y1="${cy - 55}" x2="${cx - 60}" y2="${cy + 55}" stroke="${accent2}" />
          <line x1="${cx - 30}" y1="${cy - 90}" x2="${cx - 30}" y2="${cy + 90}" />
          <line x1="${cx}" y1="${cy - 120}" x2="${cx}" y2="${cy + 120}" stroke="${accent2}" />
          <line x1="${cx + 30}" y1="${cy - 85}" x2="${cx + 30}" y2="${cy + 85}" />
          <line x1="${cx + 60}" y1="${cy - 50}" x2="${cx + 60}" y2="${cy + 50}" stroke="${accent2}" />
          <line x1="${cx + 90}" y1="${cy - 25}" x2="${cx + 90}" y2="${cy + 25}" />
        </g>
      `;
    case 'radar':
      return `
        <circle cx="${cx}" cy="${cy}" r="${Math.min(w, h) * 0.26}" fill="none" stroke="${accent}" stroke-opacity="0.3" stroke-width="1.5" stroke-dasharray="8 6" />
        <circle cx="${cx}" cy="${cy}" r="${Math.min(w, h) * 0.16}" fill="none" stroke="${accent2}" stroke-opacity="0.5" stroke-width="2" />
        <line x1="${cx - 120}" y1="${cy}" x2="${cx + 120}" y2="${cy}" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.5" />
        <line x1="${cx}" y1="${cy - 120}" x2="${cx}" y2="${cy + 120}" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.5" />
      `;
    default:
      return `
        <polygon points="${cx},60 ${w * 0.85},${h * 0.78} ${w * 0.15},${h * 0.78}" fill="url(#beam)" opacity="0.28" />
        <circle cx="${cx}" cy="${cy}" r="${Math.min(w, h) * 0.15}" fill="url(#orb)" />
      `;
  }
};

const createPosterSvg = (item) => {
  const words = item.title.split(' ');
  const mid = Math.ceil(words.length / 2);
  const line1 = words.slice(0, mid).join(' ');
  const line2 = words.slice(mid).join(' ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${item.c1}" />
      <stop offset="55%" stop-color="${item.c2}" />
      <stop offset="100%" stop-color="#07070b" />
    </linearGradient>
    <radialGradient id="orb" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9" />
      <stop offset="40%" stop-color="${item.accent}" stop-opacity="0.7" />
      <stop offset="100%" stop-color="${item.accent2}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="beam" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="${item.accent}" />
      <stop offset="100%" stop-color="transparent" />
    </linearGradient>
    <linearGradient id="vignette" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.1" />
      <stop offset="65%" stop-color="#000000" stop-opacity="0.25" />
      <stop offset="100%" stop-color="#050508" stop-opacity="0.96" />
    </linearGradient>
  </defs>
  <rect width="600" height="900" fill="url(#bg)" />
  <circle cx="480" cy="140" r="220" fill="${item.accent}" fill-opacity="0.14" />
  <circle cx="110" cy="700" r="210" fill="${item.accent2}" fill-opacity="0.12" />
  ${renderMotif(item.motif, item.accent, item.accent2, 600, 900)}
  <rect width="600" height="900" fill="url(#vignette)" />
  <rect x="24" y="24" width="552" height="852" rx="18" fill="none" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1.5" />
  <text x="300" y="72" text-anchor="middle" fill="#e2e8f0" fill-opacity="0.7" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="5">CINEVERSE ORIGINAL</text>
  <text x="300" y="${line2 ? 680 : 715}" text-anchor="middle" fill="#ffffff" font-family="Outfit, Arial, sans-serif" font-size="44" font-weight="800" letter-spacing="2">${line1}</text>
  ${line2 ? `<text x="300" y="732" text-anchor="middle" fill="#ffffff" font-family="Outfit, Arial, sans-serif" font-size="44" font-weight="800" letter-spacing="2">${line2}</text>` : ''}
  <line x1="210" y1="762" x2="390" y2="762" stroke="${item.accent}" stroke-width="2" stroke-opacity="0.8" />
  <text x="300" y="795" text-anchor="middle" fill="#cbd5e1" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="600" letter-spacing="3">${item.tagline}</text>
  <text x="300" y="838" text-anchor="middle" fill="${item.accent}" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="4">${item.genre}</text>
</svg>`;
};

const createBackdropSvg = (item) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#06060b" />
      <stop offset="48%" stop-color="${item.c2}" />
      <stop offset="100%" stop-color="${item.c1}" />
    </linearGradient>
    <radialGradient id="orb" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.85" />
      <stop offset="40%" stop-color="${item.accent}" stop-opacity="0.65" />
      <stop offset="100%" stop-color="${item.accent2}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="beam" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="${item.accent}" />
      <stop offset="100%" stop-color="transparent" />
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#bg)" />
  <circle cx="1180" cy="300" r="420" fill="${item.accent}" fill-opacity="0.16" />
  <circle cx="960" cy="650" r="360" fill="${item.accent2}" fill-opacity="0.14" />
  <g transform="translate(320, 0)">
    ${renderMotif(item.motif, item.accent, item.accent2, 1280, 900)}
  </g>
</svg>`;

artworkConfigs.forEach((item) => {
  fs.writeFileSync(
    path.join(postersDir, `${item.slug}.svg`),
    createPosterSvg(item),
    'utf8'
  );
  fs.writeFileSync(
    path.join(backdropsDir, `${item.slug}.svg`),
    createBackdropSvg(item),
    'utf8'
  );
});

const fallbackPoster = createPosterSvg({
  slug: 'fallback',
  title: 'CINEVERSE FEATURE',
  tagline: 'CINEMA WITHOUT BOUNDARIES',
  genre: 'FEATURE FILM',
  c1: '#090910',
  c2: '#2e1065',
  accent: '#a855f7',
  accent2: '#ef4444',
  motif: 'orbital',
});
fs.writeFileSync(
  path.join(postersDir, 'fallback-poster.svg'),
  fallbackPoster,
  'utf8'
);

console.log(`Generated ${artworkConfigs.length} posters & backdrops in frontend/public/media/`);
