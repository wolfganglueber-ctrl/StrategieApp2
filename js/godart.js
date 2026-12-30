// Porträt des Schutzgotts „Lichtritter“ als SVG (Knopf und Wunder-Menü). Entwürfe: archive/schutzgott-entwuerfe.mjs
const GOD_INK = '#1a1020';
const godGrad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

function godRays() {
  return Array.from({ length: 24 }, (_, i) => `<path d="M-6 -54 L0 ${i % 2 ? -91 : -106} L6 -54Z" transform="translate(120 104) rotate(${i * 15})" fill="#fff6cf" opacity=".7"/>`).join('');
}
function godWings(id) {
  return [-1,1].map(q=>`<g transform="translate(120 0) scale(${q} 1)"><path d="M36 84Q46 60 88 28Q90 44 82 54Q92 52 94 56Q90 70 78 76Q86 76 86 81Q76 94 60 96Q48 100 38 98Z" fill="url(#${id}w)" stroke="${GOD_INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M44 84Q58 66 82 52M46 90Q62 80 79 75" stroke="#8d9bb0" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="40" cy="91" r="7" fill="url(#${id}g)" stroke="${GOD_INK}" stroke-width="2"/></g>`).join('');
}
function godPlate(id) {
  return `
 <path d="M58 240Q58 188 92 168H148Q182 188 182 240Z" fill="url(#${id}m)" stroke="${GOD_INK}" stroke-width="2.4"/>
 <path d="M120 172V240" stroke="#5c6b80" stroke-width="2"/><path d="M112 186H128V200H142V214H128V240H112V214H98V200H112Z" fill="url(#${id}g)" stroke="${GOD_INK}" stroke-width="2"/>
 ${[-1,1].map(q=>`<g transform="translate(120 0) scale(${q} 1)"><path d="M42 172Q74 158 98 186Q108 206 106 236L62 240Q66 204 42 172Z" fill="url(#${id}m)" stroke="${GOD_INK}" stroke-width="2.4"/><path d="M42 172Q74 158 98 186L92 194Q70 172 48 180Z" fill="url(#${id}g)" stroke="${GOD_INK}" stroke-width="1.8"/><path d="M62 204Q84 196 104 212M65 220Q86 212 106 226" stroke="#5c6b80" stroke-width="2" fill="none"/><path d="M62 186Q80 184 90 200" stroke="#fff" stroke-width="3" opacity=".7" fill="none" stroke-linecap="round"/></g>`).join('')}
 <path d="M86 160Q120 178 154 160L158 174Q120 194 82 174Z" fill="url(#${id}g)" stroke="${GOD_INK}" stroke-width="2.2"/>`;
}

// id muss je Bild auf der Seite eindeutig sein (Farbverläufe)
export function godPortrait(id) {
  return `<svg viewBox="0 0 240 240" aria-hidden="true"><defs>
 <radialGradient id="${id}b" cy=".42"><stop stop-color="#fff0b0"/><stop offset=".55" stop-color="#d99a34"/><stop offset="1" stop-color="#4d3218"/></radialGradient>
 ${godGrad(id + 'g', '#fff0a8', '#b8791c')}${godGrad(id + 'm', '#f6f9fd', '#7f8fa6')}${godGrad(id + 'w', '#ffffff', '#c3cede')}
 <filter id="${id}f" x="-1" y="-2" width="3" height="5"><feGaussianBlur stdDeviation="4"/></filter><clipPath id="${id}c"><circle cx="120" cy="120" r="106"/></clipPath></defs>
<g clip-path="url(#${id}c)"><rect width="240" height="240" fill="url(#${id}b)"/>${godRays()}<g transform="translate(120 121) scale(1.3) translate(-120 -106)"><circle cx="120" cy="100" r="64" fill="#fffbe6" opacity=".55"/>${godPlate(id)}${godWings(id)}
 <path d="M80 92Q80 42 120 38Q160 42 160 92L156 146Q142 166 120 174Q98 166 84 146Z" fill="url(#${id}m)" stroke="${GOD_INK}" stroke-width="2.6"/>
 <path d="M140 44Q160 56 160 92L156 146Q142 166 120 174Q142 140 146 96Q148 62 140 44Z" fill="#33415a" opacity=".28"/>
 <path d="M90 74Q94 54 110 48" stroke="#fff" stroke-width="5" opacity=".85" fill="none" stroke-linecap="round"/>
 <g filter="url(#${id}f)"><path d="M86 90L114 97V107L88 102ZM154 90L126 97V107L152 102Z" fill="#ffdf6a"/></g>
 <path d="M85 88L115 96V108L87 103ZM155 88L125 96V108L153 103Z" fill="#2a1a08" stroke="${GOD_INK}" stroke-width="2"/><path d="M89 93L113 99V104L90 100ZM151 93L127 99V104L150 100Z" fill="#fff3b8"/>
 <path d="M114 38Q120 34 126 38V82L156 78L157 88L126 97V172L120 175L114 172V97L83 88L84 78L114 82Z" fill="url(#${id}g)" stroke="${GOD_INK}" stroke-width="2.2" stroke-linejoin="round"/>
 ${[[98,120],[98,130],[98,140],[106,125],[106,135],[106,145]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#1d2636"/><circle cx="${240-x}" cy="${y}" r="2" fill="#1d2636"/>`).join('')}</g></g>
<circle cx="120" cy="120" r="109" fill="none" stroke="${GOD_INK}" stroke-width="16"/><circle cx="120" cy="120" r="109" fill="none" stroke="url(#${id}g)" stroke-width="11"/></svg>`;
}
